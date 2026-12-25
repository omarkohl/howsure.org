// Package storetest opens databases for tests.
package storetest

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"sync"
	"testing"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// migrated is an empty database with all tables. With the race detector, all migrations for each test took longer
// than most of the tests.
var migrated = sync.OnceValues(func() (file []byte, err error) {
	dir, err := os.MkdirTemp("", "howsure-storetest")
	if err != nil {
		return nil, err
	}
	defer func() { err = errors.Join(err, os.RemoveAll(dir)) }()
	path := filepath.Join(dir, "db")
	s, err := store.Open(context.Background(), path)
	if err != nil {
		return nil, err
	}
	if err := s.Close(); err != nil { // after that, it is one file
		return nil, err
	}
	return os.ReadFile(path)
})

// Create writes a new database, which the test can open itself.
func Create(t *testing.T) (path string) {
	t.Helper()
	file, err := migrated()
	if err != nil {
		t.Fatal(err)
	}
	path = filepath.Join(t.TempDir(), "db")
	if err := os.WriteFile(path, file, 0o600); err != nil {
		t.Fatal(err)
	}
	return path
}

// Open is for a test that does not need the file.
func Open(t *testing.T) *store.Store {
	t.Helper()
	s, err := store.Open(t.Context(), Create(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.Close() })
	return s
}
