// Package store keeps everything in one SQLite file.
package store

import (
	"context"
	"crypto/rand"
	"database/sql"
	"errors"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"path/filepath"

	_ "modernc.org/sqlite"
)

type Store struct {
	db *sql.DB
	// addressKey is for hashes of addresses that outlast an account for a day. It is new at each start and never
	// written down: with it, somebody who has the file could try out addresses.
	addressKey []byte
}

// Open opens the database file, creates it if it is missing, and brings its tables up to date.
func Open(ctx context.Context, path string) (*Store, error) {
	if err := createPrivate(path); err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	if err := migrate(ctx, path, migrations()); err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	db, err := connect(path, "on")
	if err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	return &Store{db, []byte(rand.Text())}, nil
}

// createPrivate makes a new file that only its owner can read. SQLite would let everybody on the machine read it, and
// gives its other files the mode of this one. The mode of an existing file stays: it may be chosen.
func createPrivate(path string) error {
	f, err := os.OpenFile(path, os.O_RDWR|os.O_CREATE, 0o600)
	if err != nil {
		return err
	}
	return f.Close()
}

// OpenExisting is for a command beside the server, which may be of another version: it changes no tables.
func OpenExisting(ctx context.Context, path string) (*Store, error) {
	if _, err := os.Stat(path); err != nil {
		return nil, err // to connect would make a new file
	}
	db, err := connect(path, "on")
	if err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	names, err := fs.Glob(migrations(), "*.sql")
	var version int
	if err == nil {
		err = db.QueryRowContext(ctx, `PRAGMA user_version`).Scan(&version)
	}
	if err == nil && version != len(names) {
		err = fmt.Errorf("the server is of another version than this program (%d, not %d). Use the one that runs", version, len(names))
	}
	if err != nil {
		return nil, errors.Join(fmt.Errorf("database %s: %w", path, err), db.Close())
	}
	return &Store{db, []byte(rand.Text())}, nil
}

// lockWait is how long a connection waits for another one that writes, in ms.
const lockWait = "5000"

// connect puts the settings into the DSN: SQLite forgets most of them with the connection, and the
// pool opens new ones at any time.
func connect(path, foreignKeys string) (*sql.DB, error) {
	path, err := filepath.Abs(path)
	if err != nil {
		return nil, err
	}
	dsn := url.URL{Scheme: "file", Path: path, RawQuery: url.Values{
		"_foreign_keys": {foreignKeys},
		"_busy_timeout": {lockWait},
		"_journal_mode": {"WAL"},
		"_synchronous":  {"NORMAL"},
		"_pragma": {
			// What somebody has deleted must not stay readable in the free space of the file
			"secure_delete(on)",
			// The container has no folder for temporary files
			"temp_store(memory)",
		},
		// A transaction that reads first and writes later fails at once if another one wrote in
		// between, without waiting. So those that may write take the lock at their start.
		"_txlock": {"immediate"},
	}.Encode()}
	return sql.Open("sqlite", dsn.String())
}

// Close also moves the write-ahead log into the database file, so that this one file is complete.
func (s *Store) Close() error {
	return s.db.Close()
}

// EmptyLog moves the write-ahead log into the database file. What was deleted is only gone from the disk
// after that: the log still has the state from before. If somebody is reading or writing at the moment,
// nothing happens, as waiting for them would hold up all others who want to write.
func (s *Store) EmptyLog(ctx context.Context) error {
	conn, err := s.db.Conn(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = conn.Close() }()
	if _, err := conn.ExecContext(ctx, `PRAGMA busy_timeout = 0`); err != nil {
		return err
	}
	_, err = conn.ExecContext(ctx, `PRAGMA wal_checkpoint(TRUNCATE)`)
	// Others get this connection next
	_, reset := conn.ExecContext(context.WithoutCancel(ctx), `PRAGMA busy_timeout = `+lockWait)
	return errors.Join(err, reset)
}

// Ping reports whether the database answers.
func (s *Store) Ping(ctx context.Context) error {
	return s.db.PingContext(ctx)
}

// ErrNotFound says that a row does not exist, or no longer counts.
var ErrNotFound = errors.New("not found")

// Tx is a transaction. Its methods are single steps; the rules are up to the caller.
type Tx struct {
	ctx        context.Context
	tx         *sql.Tx
	addressKey []byte
}

// Write runs fn in a transaction that no other one can write beside. An error of fn undoes everything.
func (s *Store) Write(ctx context.Context, fn func(*Tx) error) error {
	return s.transact(ctx, nil, fn)
}

// Read runs fn in a transaction that sees one state of the data and does not hold up others.
func (s *Store) Read(ctx context.Context, fn func(*Tx) error) error {
	return s.transact(ctx, &sql.TxOptions{ReadOnly: true}, fn)
}

func (s *Store) transact(ctx context.Context, options *sql.TxOptions, fn func(*Tx) error) error {
	// With a context that can end, the rollback would go on in the background after this has returned, and
	// Close would leave the files of the log behind
	tx, err := s.db.BeginTx(context.WithoutCancel(ctx), options)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	if err := fn(&Tx{ctx, tx, s.addressKey}); err != nil {
		return err
	}
	return tx.Commit()
}

func (t *Tx) exec(statement string, args ...any) error {
	_, err := t.tx.ExecContext(t.ctx, statement, args...)
	return err
}

// one reads a single row, or returns ErrNotFound.
func (t *Tx) one(query string, args []any, into ...any) error {
	err := t.tx.QueryRowContext(t.ctx, query, args...).Scan(into...)
	if errors.Is(err, sql.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

// many reads all rows. The result is never nil, so that it is an empty list in JSON.
func many[T any](t *Tx, query string, args []any, read func(*sql.Rows) (T, error)) ([]T, error) {
	rows, err := t.tx.QueryContext(t.ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer func() { _ = rows.Close() }()
	list := []T{}
	for rows.Next() {
		item, err := read(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, item)
	}
	return list, rows.Err()
}
