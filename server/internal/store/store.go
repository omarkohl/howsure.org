// Package store keeps everything in one SQLite file.
package store

import (
	"context"
	"database/sql"
	"fmt"
	"net/url"
	"path/filepath"

	_ "modernc.org/sqlite"
)

type Store struct {
	db *sql.DB
}

// Open opens the database file, creates it if it is missing, and brings its tables up to date.
func Open(ctx context.Context, path string) (*Store, error) {
	if err := migrate(ctx, path, migrations()); err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	db, err := connect(path, "on")
	if err != nil {
		return nil, fmt.Errorf("database %s: %w", path, err)
	}
	return &Store{db: db}, nil
}

// connect puts the settings into the DSN: SQLite forgets most of them with the connection, and the
// pool opens new ones at any time.
func connect(path, foreignKeys string) (*sql.DB, error) {
	path, err := filepath.Abs(path)
	if err != nil {
		return nil, err
	}
	dsn := url.URL{Scheme: "file", Path: path, RawQuery: url.Values{
		"_foreign_keys": {foreignKeys},
		"_busy_timeout": {"5000"},
		"_journal_mode": {"WAL"},
		"_synchronous":  {"NORMAL"},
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

// Ping reports whether the database answers.
func (s *Store) Ping(ctx context.Context) error {
	return s.db.PingContext(ctx)
}
