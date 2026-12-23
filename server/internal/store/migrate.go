package store

import (
	"context"
	"database/sql"
	"embed"
	"errors"
	"fmt"
	"io/fs"
)

//go:embed migrations/*.sql
var embedded embed.FS

// migrations are numbered from 0001 without gaps. A released one never changes.
func migrations() fs.FS {
	files, err := fs.Sub(embedded, "migrations")
	if err != nil {
		panic(err)
	}
	return files
}

// migrate applies the files that the database does not have yet. PRAGMA user_version holds the
// number of the last one.
//
// It has a connection of its own, without foreign keys: to change a CHECK, a migration has to replace
// the table, and dropping the old one would delete all rows that refer to it. Inside a transaction,
// SQLite ignores a change of this setting.
func migrate(ctx context.Context, path string, files fs.FS) (err error) {
	names, err := fs.Glob(files, "*.sql")
	if err != nil {
		return err
	}
	db, err := connect(path, "off")
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, db.Close()) }()
	for {
		done, err := migrateNext(ctx, db, files, names)
		if done || err != nil {
			return err
		}
	}
}

// migrateNext reads the version inside the transaction, as another process may be starting too.
func migrateNext(ctx context.Context, db *sql.DB, files fs.FS, names []string) (done bool, err error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return false, err
	}
	defer func() { _ = tx.Rollback() }()

	var version int
	if err := tx.QueryRowContext(ctx, `PRAGMA user_version`).Scan(&version); err != nil {
		return false, err
	}
	if version > len(names) {
		return false, fmt.Errorf("it was written by a newer version of this program (%d, known: %d)",
			version, len(names))
	}
	if version == len(names) {
		return true, nil
	}

	name := names[version]
	statements, err := fs.ReadFile(files, name)
	if err != nil {
		return false, err
	}
	if _, err := tx.ExecContext(ctx, string(statements)); err != nil {
		return false, fmt.Errorf("migration %s: %w", name, err)
	}
	if err := checkReferences(ctx, tx); err != nil {
		return false, fmt.Errorf("migration %s: %w", name, err)
	}
	if _, err := tx.ExecContext(ctx, fmt.Sprintf(`PRAGMA user_version = %d`, version+1)); err != nil {
		return false, fmt.Errorf("migration %s: %w", name, err)
	}
	return false, tx.Commit()
}

// checkReferences does what the foreign keys would have done.
func checkReferences(ctx context.Context, tx *sql.Tx) error {
	var child, parent string
	err := tx.QueryRowContext(ctx, `SELECT "table", parent FROM pragma_foreign_key_check LIMIT 1`).
		Scan(&child, &parent)
	if errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	return fmt.Errorf("%s has a row that refers to a missing row in %s", child, parent)
}
