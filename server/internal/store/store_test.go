package store

import (
	"bytes"
	"context"
	"database/sql"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"testing"
	"testing/fstest"
	"time"
)

func open(t *testing.T, path string) *Store {
	t.Helper()
	s, err := Open(t.Context(), path)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.Close() })
	return s
}

func queryString(t *testing.T, db interface {
	QueryRowContext(context.Context, string, ...any) *sql.Row
}, query string) string {
	t.Helper()
	var value string
	if err := db.QueryRowContext(t.Context(), query).Scan(&value); err != nil {
		t.Fatalf("%s: %v", query, err)
	}
	return value
}

func TestPragmasHoldOnEveryConnection(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	want := map[string]string{
		"foreign_keys": "1",
		"busy_timeout": "5000",
		"journal_mode": "wal",
		"synchronous":  "1", // NORMAL
		"temp_store":   "2", // MEMORY
	}
	// Held at the same time, so the pool has to open a new connection for each
	for range 3 {
		conn, err := s.db.Conn(t.Context())
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = conn.Close() }()
		for pragma, value := range want {
			if got := queryString(t, conn, "PRAGMA "+pragma); got != value {
				t.Errorf("PRAGMA %s = %q, want %q", pragma, got, value)
			}
		}
	}
}

func TestForeignKeysAreEnforced(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	_, err := s.db.ExecContext(t.Context(),
		`INSERT INTO sessions (token_hash, user_id, last_seen_at) VALUES (x'00', 99, 0)`)
	if err == nil || !strings.Contains(err.Error(), "FOREIGN KEY") {
		t.Fatalf("session of a missing user: got %v, want a foreign key error", err)
	}
}

// With a deferred transaction, both would read 0 and one of them would fail to write.
func TestWriteTransactionsWaitForEachOther(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	if _, err := s.db.ExecContext(t.Context(),
		`INSERT INTO users (id, key, email, created_at) VALUES (1, 'k', 'a@example.org', 0)`); err != nil {
		t.Fatal(err)
	}
	increment := func() error {
		tx, err := s.db.BeginTx(t.Context(), nil)
		if err != nil {
			return err
		}
		defer func() { _ = tx.Rollback() }()
		var n int
		if err := tx.QueryRow(`SELECT created_at FROM users`).Scan(&n); err != nil {
			return err
		}
		if _, err := tx.Exec(`UPDATE users SET created_at = ?`, n+1); err != nil {
			return err
		}
		return tx.Commit()
	}
	const writers = 20
	var wg sync.WaitGroup
	for range writers {
		wg.Go(func() {
			if err := increment(); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if got := queryString(t, s.db, `SELECT created_at FROM users`); got != fmt.Sprint(writers) {
		t.Errorf("counter = %s, want %d", got, writers)
	}
}

func TestDataSurvivesReopening(t *testing.T) {
	// Characters with a meaning in a URI must reach the file system unchanged
	path := filepath.Join(t.TempDir(), "my wagers? 100%#1.db")
	s := open(t, path)
	if _, err := s.db.ExecContext(t.Context(),
		`INSERT INTO users (key, email, created_at) VALUES ('k', 'a@example.org', 0)`); err != nil {
		t.Fatal(err)
	}
	if err := s.Close(); err != nil {
		t.Fatal(err)
	}
	files, err := filepath.Glob(filepath.Join(filepath.Dir(path), "*"))
	if err != nil {
		t.Fatal(err)
	}
	// One file, so that a backup is a copy of one file once the server has stopped
	if len(files) != 1 || files[0] != path {
		t.Errorf("files after closing: %q, want only %q", files, path)
	}
	if got := queryString(t, open(t, path).db, `SELECT count(*) FROM users`); got != "1" {
		t.Errorf("users after reopening = %s, want 1", got)
	}
}

// The folder can be open to others on the machine.
func TestOnlyTheOwnerCanReadTheFiles(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	if err := s.Write(t.Context(), func(tx *Tx) error { return tx.exec(`CREATE TABLE t (x)`) }); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{path, path + "-wal", path + "-shm"} {
		info, err := os.Stat(name)
		if err != nil {
			t.Fatal(err)
		}
		if mode := info.Mode().Perm(); mode != 0o600 {
			t.Errorf("%s has the mode %o", filepath.Base(name), mode)
		}
	}
}

func TestOpenReportsThePath(t *testing.T) {
	path := filepath.Join(t.TempDir(), "missing", "db")
	if _, err := Open(t.Context(), path); err == nil || !strings.Contains(err.Error(), path) {
		t.Fatalf("got %v, want an error that names %s", err, path)
	}
}

func TestOpenRefusesNewerDatabase(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	if _, err := s.db.ExecContext(t.Context(), `PRAGMA user_version = 1000`); err != nil {
		t.Fatal(err)
	}
	if err := s.Close(); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), path); err == nil || !strings.Contains(err.Error(), "newer") {
		t.Fatalf("got %v, want a refusal of the newer database", err)
	}
}

// newDB returns the path of a database that does not exist yet, and a connection to it.
func newDB(t *testing.T) (string, *sql.DB) {
	t.Helper()
	path := filepath.Join(t.TempDir(), "db")
	db, err := connect(path, "on")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db.Close() })
	return path, db
}

func sqlFile(content string) *fstest.MapFile {
	return &fstest.MapFile{Data: []byte(content)}
}

func TestMigrationsRunOnceAndInOrder(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{
		"0001_first.sql":  sqlFile(`CREATE TABLE log (n INTEGER); INSERT INTO log VALUES (1);`),
		"0002_second.sql": sqlFile(`INSERT INTO log VALUES (2);`),
	}
	for range 2 {
		if err := migrate(t.Context(), path, files); err != nil {
			t.Fatal(err)
		}
	}
	files["0003_third.sql"] = sqlFile(`INSERT INTO log VALUES (3);`)
	if err := migrate(t.Context(), path, files); err != nil {
		t.Fatal(err)
	}
	if got := queryString(t, db, `SELECT group_concat(n) FROM (SELECT n FROM log ORDER BY rowid)`); got != "1,2,3" {
		t.Errorf("applied migrations: %s, want 1,2,3", got)
	}
	if got := queryString(t, db, `PRAGMA user_version`); got != "3" {
		t.Errorf("user_version = %s, want 3", got)
	}
}

func TestFailedMigrationLeavesNothingBehind(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{
		"0001_good.sql":   sqlFile(`CREATE TABLE good (n INTEGER);`),
		"0002_broken.sql": sqlFile(`CREATE TABLE half (n INTEGER); INSERT INTO missing VALUES (1);`),
	}
	err := migrate(t.Context(), path, files)
	if err == nil || !strings.Contains(err.Error(), "0002_broken.sql") {
		t.Fatalf("got %v, want an error that names the broken migration", err)
	}
	if got := queryString(t, db, `SELECT group_concat(name) FROM sqlite_schema`); got != "good" {
		t.Errorf("tables: %s, want only the one of the first migration", got)
	}
	if got := queryString(t, db, `PRAGMA user_version`); got != "1" {
		t.Errorf("user_version = %s, want 1", got)
	}
}

// Changing a CHECK means to replace the table. With foreign keys, dropping the old one would delete
// everything that refers to it.
func TestMigrationCanReplaceATable(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{
		"0001_first.sql": sqlFile(`
			CREATE TABLE parents (id INTEGER PRIMARY KEY, kind TEXT CHECK (kind IN ('a')));
			CREATE TABLE children (parent_id INTEGER NOT NULL REFERENCES parents ON DELETE CASCADE);
			INSERT INTO parents VALUES (1, 'a');
			INSERT INTO children VALUES (1);`),
		"0002_second.sql": sqlFile(`
			CREATE TABLE new_parents (id INTEGER PRIMARY KEY, kind TEXT CHECK (kind IN ('a', 'b')));
			INSERT INTO new_parents SELECT * FROM parents;
			DROP TABLE parents;
			ALTER TABLE new_parents RENAME TO parents;`),
	}
	if err := migrate(t.Context(), path, files); err != nil {
		t.Fatal(err)
	}
	if got := queryString(t, db, `SELECT count(*) FROM children JOIN parents ON id = parent_id`); got != "1" {
		t.Errorf("%s children left, want 1", got)
	}
}

func TestMigrationMustNotBreakReferences(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{
		"0001_first.sql": sqlFile(`
			CREATE TABLE parents (id INTEGER PRIMARY KEY);
			CREATE TABLE children (parent_id INTEGER NOT NULL REFERENCES parents);
			INSERT INTO parents VALUES (1);
			INSERT INTO children VALUES (1);`),
		"0002_second.sql": sqlFile(`DELETE FROM parents;`),
	}
	err := migrate(t.Context(), path, files)
	if err == nil || !strings.Contains(err.Error(), "0002_second.sql") || !strings.Contains(err.Error(), "children") {
		t.Fatalf("got %v, want an error that names the migration and the table", err)
	}
	if got := queryString(t, db, `SELECT count(*) FROM parents`); got != "1" {
		t.Errorf("%s parents left, want 1", got)
	}
}

func TestMigrationsRunOnceWithTwoProcesses(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	files := fstest.MapFS{"0001_first.sql": sqlFile(`CREATE TABLE log (n INTEGER);`)}
	s := open(t, path) // an existing file: SQLite does not wait while it changes a new one to WAL
	if _, err := s.db.ExecContext(t.Context(), `PRAGMA user_version = 0`); err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	for range 5 {
		wg.Go(func() {
			if err := migrate(t.Context(), path, files); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
}

// A command of a newer version must not change the database under a server that runs.
func TestOpeningForACommandChangesNothing(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	if _, err := OpenExisting(t.Context(), path); err == nil {
		t.Error("no error without a database")
	}
	if _, err := os.Stat(path); err == nil {
		t.Error("it has made a database")
	}
	s := open(t, path)
	existing, err := OpenExisting(t.Context(), path)
	if err != nil {
		t.Fatal(err)
	}
	if err := errors.Join(existing.Ping(t.Context()), existing.Close()); err != nil {
		t.Error(err)
	}
	present := queryString(t, s.db, `PRAGMA user_version`)
	for _, version := range []string{"1", "1000"} {
		if _, err := s.db.ExecContext(t.Context(), `PRAGMA user_version = `+version); err != nil {
			t.Fatal(err)
		}
		if _, err := OpenExisting(t.Context(), path); err == nil || !strings.Contains(err.Error(), "another version") {
			t.Errorf("version %s, not %s: %v", version, present, err)
		}
		if got := queryString(t, s.db, `PRAGMA user_version`); got != version {
			t.Errorf("version %s has become %s", version, got)
		}
	}
}

// user_version counts the migrations, so a gap or a duplicate would skip one.
func TestMigrationsAreNumberedWithoutGaps(t *testing.T) {
	names, err := fs.Glob(migrations(), "*")
	if err != nil {
		t.Fatal(err)
	}
	if len(names) == 0 {
		t.Fatal("no migrations in the program")
	}
	for i, name := range names {
		number, _, _ := strings.Cut(name, "_")
		if n, err := strconv.Atoi(number); err != nil || n != i+1 || len(number) != 4 {
			t.Errorf("migration %d is called %s", i+1, name)
		}
	}
}

func TestDeletingAClaimDeletesEverythingInIt(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	if _, err := s.db.ExecContext(t.Context(), `
		INSERT INTO users (id, key, email, created_at) VALUES (1, 'k', 'a@example.org', 0);
		INSERT INTO claims (id, owner_id, text, created_at) VALUES ('c', 1, 'It rains', 0);
		INSERT INTO outcomes (id, claim_id, position, label) VALUES (1, 'c', 0, 'Yes'), (2, 'c', 1, 'No');
		INSERT INTO participants (id, claim_id, user_id, guest_name) VALUES (1, 'c', 1, NULL), (2, 'c', NULL, 'Bo');
		INSERT INTO rounds (id, claim_id, number, created_at) VALUES (1, 'c', 1, 0);
		INSERT INTO round_participants (round_id, participant_id, max_bet) VALUES (1, 1, 500), (1, 2, 500);
		INSERT INTO entries (id, participant_id, round_id, created_at) VALUES (1, 1, 1, 0), (2, 2, 1, 0), (3, 1, NULL, 0);
		INSERT INTO entry_values (entry_id, outcome_id, probability) VALUES (1, 1, 7000), (1, 2, 3000);
		INSERT INTO settlements (claim_id, from_participant_id, to_participant_id, amount) VALUES ('c', 2, 1, 100);
		INSERT INTO proposals (id, claim_id, kind, proposer_id, payload, explicit, created_at) VALUES (1, 'c', 'result', 1, '{}', 0, 0);
		INSERT INTO votes VALUES (1, 1, 1);
		INSERT INTO notifications (user_id, proposal_id, participant_id, created_at) VALUES (1, 1, 2, 0);
		UPDATE claims SET result = 'outcome', result_outcome_id = 1, known_on = '2026-12-23', known_at = 1, resolved_at = 1;
		DELETE FROM claims`); err != nil {
		t.Fatal(err)
	}
	for _, table := range []string{
		"outcomes", "participants", "rounds", "round_participants", "entries", "entry_values", "settlements",
		"proposals", "votes", "notifications",
	} {
		if got := queryString(t, s.db, `SELECT count(*) FROM `+table); got != "0" {
			t.Errorf("%s: %s rows left", table, got)
		}
	}
}

// Without an index, deleting one row reads the whole table that refers to it.
func TestForeignKeysHaveAnIndex(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	missing := queryString(t, s.db, `
		SELECT ifnull(group_concat(child.name || '.' || key."from", ', '), '')
		FROM sqlite_schema child, pragma_foreign_key_list(child.name) key
		WHERE child.type = 'table' AND NOT EXISTS (
			SELECT 1 FROM pragma_index_list(child.name) list, pragma_index_info(list.name) col
			WHERE col.seqno = 0 AND col.name = key."from")`)
	if missing != "" {
		t.Errorf("no index on %s", missing)
	}
}

// A rollback that goes on in the background would hold a connection for longer than Close waits, and the
// log would stay beside the database.
func TestCloseAfterACancelledTransaction(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	for i := range 80 {
		s := open(t, path)
		ctx, cancel := context.WithCancel(t.Context())
		time.AfterFunc(time.Duration(i)*5*time.Microsecond, cancel)
		_ = s.Write(ctx, func(tx *Tx) error {
			for range 5 {
				if err := tx.exec(`INSERT INTO users (key, email, created_at) VALUES ('k', 'a@example.org', 0)`); err != nil {
					return err
				}
				if err := tx.exec(`DELETE FROM users`); err != nil {
					return err
				}
			}
			return nil
		})
		if err := s.Close(); err != nil {
			t.Fatal(err)
		}
		if files, err := filepath.Glob(path + "*"); err != nil || len(files) != 1 {
			t.Fatalf("run %d: files after closing: %q %v", i, files, err)
		}
	}
}

// Until SQLite writes over it, the log still has the pages from before a deletion.
func TestEmptyLogForgetsWhatWasDeleted(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	for _, statement := range []string{
		`INSERT INTO users (key, email, created_at) VALUES ('k', 'secret@example.org', 0)`, `DELETE FROM users`,
	} {
		if _, err := s.db.ExecContext(t.Context(), statement); err != nil {
			t.Fatal(err)
		}
	}
	holds := func() bool {
		t.Helper()
		files, err := filepath.Glob(path + "*")
		if err != nil {
			t.Fatal(err)
		}
		for _, file := range files {
			content, err := os.ReadFile(file)
			if err != nil {
				t.Fatal(err)
			}
			if bytes.Contains(content, []byte("secret@example.org")) {
				return true
			}
		}
		return false
	}
	if !holds() {
		t.Error("the files do not hold it before: this test checks nothing")
	}
	if err := s.EmptyLog(t.Context()); err != nil {
		t.Fatal(err)
	}
	if holds() {
		t.Error("the files still hold it")
	}
	if wait := queryString(t, s.db, `PRAGMA busy_timeout`); wait != lockWait {
		t.Errorf("the connection waits %s ms after that", wait)
	}
}

// A late vote must not count for another proposal, also after the table was replaced.
func TestTheIdsOfProposalsStayUsed(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{}
	for _, name := range must(fs.Glob(migrations(), "*.sql")) {
		if name < "0028" {
			files[name] = sqlFile(string(must(fs.ReadFile(migrations(), name))))
		}
	}
	if err := migrate(t.Context(), path, files); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`
		INSERT INTO users (id, email, key, created_at) VALUES (1, 'a@example.org', 'k', 0);
		INSERT INTO claims (id, owner_id, text, details, created_at) VALUES ('c', 1, 't', '', 0);
		INSERT INTO participants (id, claim_id, user_id) VALUES (1, 'c', 1);
		INSERT INTO proposals (id, claim_id, kind, payload, explicit, created_at) VALUES (4, 'c', 'cancel', '{}', 1, 0), (7, 'c', 'share', '{}', 0, 0);
		INSERT INTO votes VALUES (4, 1, 1);
		DELETE FROM proposals WHERE id = 7`); err != nil {
		t.Fatal(err)
	}
	if err := migrate(t.Context(), path, migrations()); err != nil {
		t.Fatal(err)
	}
	if got := queryString(t, db, `INSERT INTO proposals (claim_id, kind, payload, explicit, created_at) VALUES ('c', 'link', '{}', 1, 0) RETURNING id`); got != "8" {
		t.Errorf("id %s, want 8", got)
	}
	if got := queryString(t, db, `SELECT count(*) FROM votes JOIN proposals ON proposals.id = proposal_id`); got != "1" {
		t.Errorf("%s votes left, want 1", got)
	}
}

// Mails that waited for the upgrade go out after it, and no others.
func TestMailsThatWaitSurviveTheChangeToNotifications(t *testing.T) {
	path, db := newDB(t)
	files := fstest.MapFS{}
	for _, name := range must(fs.Glob(migrations(), "*.sql")) {
		if name < "0029" {
			files[name] = sqlFile(string(must(fs.ReadFile(migrations(), name))))
		}
	}
	if err := migrate(t.Context(), path, files); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`
		INSERT INTO users (id, email, key, created_at) VALUES (1, 'a@example.org', 'k', 0), (2, 'b@example.org', 'l', 0);
		INSERT INTO claims (id, owner_id, text, details, created_at) VALUES ('c', 1, 't', '', 0);
		INSERT INTO participants (id, claim_id, user_id, guest_name) VALUES (1, 'c', 1, NULL), (2, 'c', 2, NULL), (3, 'c', NULL, 'Bo');
		INSERT INTO rounds (id, claim_id, number, created_at) VALUES (1, 'c', 1, 0);
		INSERT INTO invitations (id, round_id, label, token, user_id, created_at, expires_at, mail_waits)
			VALUES (1, 1, 'b', 'T1', 2, 0, 9, 1), (2, 1, 'c', 'T2', NULL, 0, 9, 1);
		INSERT INTO groups (id, name, created_at) VALUES ('g', 'G', 0);
		INSERT INTO group_invitations (id, group_id, user_id, inviter_id, created_at, expires_at, mail_waits)
			VALUES (5, 'g', 2, 1, 0, 9, 0);
		INSERT INTO proposals (id, claim_id, kind, payload, explicit, created_at) VALUES (1, 'c', 'result', '{}', 0, 3);
		INSERT INTO proposal_mails (id, proposal_id, participant_id, is_reminder, done_at, tries)
			VALUES (7, 1, 2, 0, 4, 0), (8, 1, 2, 1, NULL, 2), (9, 1, 3, 0, NULL, 0)`); err != nil {
		t.Fatal(err)
	}
	if err := migrate(t.Context(), path, migrations()); err != nil {
		t.Fatal(err)
	}
	got := queryString(t, db, `SELECT group_concat(line, ' ') FROM (SELECT concat_ws(',', user_id, ifnull(proposal_id, '-'),
		ifnull(invitation_id, '-'), ifnull(group_invitation_id, '-'), is_reminder, ifnull(mail_done_at, 'waits'), mail_tries) AS line
		FROM notifications ORDER BY proposal_id IS NULL, is_reminder, invitation_id IS NULL)`)
	want := "2,1,-,-,0,4,0 2,1,-,-,1,waits,2 2,-,1,-,0,waits,0 2,-,-,5,0,0,0"
	if got != want {
		t.Errorf("got  %s\nwant %s", got, want)
	}
}

func must[T any](value T, err error) T {
	if err != nil {
		panic(err)
	}
	return value
}
