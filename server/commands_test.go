package main

import (
	"errors"
	"maps"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

func runCommand(t *testing.T, env map[string]string, args ...string) (output string, err error) {
	t.Helper()
	var out strings.Builder
	err = command(t.Context(), args, lookupIn(env), &out)
	return out.String(), err
}

func TestHealthCommand(t *testing.T) {
	url, stop := serve(t, testConfig(t))
	address := strings.TrimPrefix(url, "http://")
	_, port, err := net.SplitHostPort(address)
	if err != nil {
		t.Fatal(err)
	}
	// Nothing else needs to be configured. The last ones are how a server listens everywhere.
	addresses := []string{address, ":" + port, "0.0.0.0:" + port, "[::]:" + port}
	for _, addr := range addresses {
		if _, err := runCommand(t, map[string]string{"HOWSURE_ADDR": addr}, "health"); err != nil {
			t.Errorf("%s: %v", addr, err)
		}
	}
	if err := stop(); err != nil {
		t.Fatal(err)
	}
	if _, err := runCommand(t, map[string]string{"HOWSURE_ADDR": address}, "health"); err == nil {
		t.Error("healthy after the stop")
	}

	broken := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer broken.Close()
	env := map[string]string{"HOWSURE_ADDR": strings.TrimPrefix(broken.URL, "http://")}
	if _, err := runCommand(t, env, "health"); err == nil || !strings.Contains(err.Error(), "503") {
		t.Errorf("got %v for a server without its database", err)
	}
}

func TestVersionCommand(t *testing.T) {
	// Without any configuration, as somebody asks who is in trouble
	if output, err := runCommand(t, nil, "version"); err != nil || output != version+"\n" {
		t.Errorf("%q %v", output, err)
	}
}

func TestTestMailCommand(t *testing.T) {
	folder := t.TempDir()
	env := maps.Clone(validEnv)
	delete(env, "HOWSURE_SMTP_HOST")
	env["HOWSURE_MAIL_DIR"] = folder
	output, err := runCommand(t, env, "test-mail", "test@example.org")
	if err != nil || !strings.Contains(output, folder) {
		t.Errorf("%q %v", output, err)
	}
	files, err := filepath.Glob(filepath.Join(folder, "*-test@example.org.eml"))
	if err != nil || len(files) != 1 {
		t.Fatalf("mails %v %v", files, err)
	}
	mail, err := os.ReadFile(files[0])
	if err != nil || !strings.Contains(string(mail), "https://howsure.example") {
		t.Errorf("%s %v", mail, err)
	}

	// Nobody listens there: the operator has to see which server it was
	env = maps.Clone(validEnv)
	env["HOWSURE_SMTP_HOST"], env["HOWSURE_SMTP_PORT"] = "127.0.0.1", "1"
	_, err = runCommand(t, env, "test-mail", "test@example.org")
	if err == nil || !strings.Contains(err.Error(), "127.0.0.1:1") || strings.Contains(err.Error(), "secret") {
		t.Errorf("got %v", err)
	}
	if _, err := runCommand(t, map[string]string{}, "test-mail", "test@example.org"); err == nil ||
		!strings.Contains(err.Error(), "HOWSURE_BASE_URL") {
		t.Errorf("got %v without a configuration", err)
	}
}

func TestWrongCommands(t *testing.T) {
	for _, args := range [][]string{
		{"help"}, {"health", "now"}, {"test-mail"}, {"test-mail", "omar"}, {"test-mail", "Omar <test@example.org>"},
		{"test-mail", "test@example.org", "bo@example.org"},
		{"group-admin", "id"}, {"change-address", "omar"}, {"change-address", "omar", "a@example.org", "b@example.org"},
	} {
		if _, err := runCommand(t, validEnv, args...); err == nil || !strings.Contains(err.Error(), "test-mail <address>") {
			t.Errorf("%q: %v, want how to use the commands", args, err)
		}
	}
}

func TestGroupAdminCommand(t *testing.T) {
	cfg := testConfig(t)
	env := map[string]string{"HOWSURE_DB": cfg.db} // nothing else is needed
	if _, err := runCommand(t, env, "group-admin", "g", "devi"); err == nil {
		t.Error("no error without a database")
	}
	if _, err := os.Stat(cfg.db); err == nil {
		t.Error("the command has made a database")
	}

	url, stop := serve(t, cfg) // it works beside the server
	if res, _ := get(t, url+"/api/health"); res.StatusCode != http.StatusOK {
		t.Fatal("the server has not started")
	}
	data, err := store.Open(t.Context(), cfg.db)
	if err != nil {
		t.Fatal(err)
	}
	all := groups.New(data, time.Now)
	var omar, devi store.User
	var group groups.View
	add := func(tx *store.Tx, name string) (u store.User, err error) {
		if u, err = tx.EnsureUser(name+"@example.org", time.Now()); err == nil {
			err = tx.ChangeUsername(u, name)
		}
		return u, err
	}
	if err := data.Write(t.Context(), func(tx *store.Tx) (err error) {
		if omar, err = add(tx, "omar"); err != nil {
			return err
		}
		if _, err = add(tx, "eve"); err != nil {
			return err
		}
		devi, err = add(tx, "devi")
		return err
	}); err != nil {
		t.Fatal(err)
	}
	if group, err = all.Create(t.Context(), omar.ID, "Friends"); err != nil {
		t.Fatal(err)
	}
	if group, err = all.NewLink(t.Context(), omar.ID, group.ID); err != nil {
		t.Fatal(err)
	}
	if _, err := all.Join(t.Context(), devi.ID, claims.Invited{Token: &group.Link.Token}); err != nil {
		t.Fatal(err)
	}

	for want, args := range map[string][]string{
		"no such group": {"group-admin", "nothing", "devi"}, "not a member": {"group-admin", group.ID, "eve"},
	} {
		if _, err := runCommand(t, env, args...); err == nil || !strings.Contains(err.Error(), want) {
			t.Errorf("%q: %v", args, err)
		}
	}
	if output, err := runCommand(t, env, "group-admin", group.ID, "devi"); err != nil || !strings.Contains(output, "devi is an admin") {
		t.Errorf("%q %v", output, err)
	}
	if after, err := all.Get(t.Context(), devi.ID, group.ID); err != nil || !after.Admin {
		t.Errorf("%+v %v", after, err)
	}
	if err := errors.Join(data.Close(), stop()); err != nil {
		t.Error(err)
	}
}

func TestChangeAddressCommand(t *testing.T) {
	cfg := testConfig(t)
	env := map[string]string{
		"HOWSURE_DB": cfg.db, "HOWSURE_BASE_URL": "https://howsure.example", "HOWSURE_MAIL_DIR": cfg.mailDir,
		"HOWSURE_MAIL_FROM": "hello@howsure.example",
	}
	url, stop := serve(t, cfg) // it works beside the server
	if res, _ := get(t, url+"/api/health"); res.StatusCode != http.StatusOK {
		t.Fatal("the server has not started")
	}
	data, err := store.Open(t.Context(), cfg.db)
	if err != nil {
		t.Fatal(err)
	}
	session := []byte("session of omar")
	if err := data.Write(t.Context(), func(tx *store.Tx) error {
		for _, name := range []string{"omar", "devi"} {
			u, err := tx.EnsureUser(name+"@example.org", time.Now())
			if err := errors.Join(err, tx.ChangeUsername(u, name), tx.AddSession(append(session, name...), u.ID, time.Now())); err != nil {
				return err
			}
		}
		return nil
	}); err != nil {
		t.Fatal(err)
	}
	mails := func() []string {
		files, err := filepath.Glob(filepath.Join(cfg.mailDir, "*.eml"))
		if err != nil {
			t.Fatal(err)
		}
		return files
	}

	for want, args := range map[string][]string{
		"no such user":         {"change-address", "nobody", "new@example.org"},
		"not an email address": {"change-address", "omar", "new"},
		"has an account":       {"change-address", "omar", "devi@example.org"},
		"present address":      {"change-address", "omar", "Omar@example.org"},
	} {
		if _, err := runCommand(t, env, args...); err == nil || !strings.Contains(err.Error(), want) {
			t.Errorf("%q: %v", args, err)
		}
	}
	if files := mails(); len(files) != 0 {
		t.Errorf("mails without a change: %q", files)
	}

	output, err := runCommand(t, env, "change-address", "omar", " New@Example.org")
	if err != nil || !strings.Contains(output, "omar logs in with new@example.org now") {
		t.Errorf("%q %v", output, err)
	}
	if err := data.Read(t.Context(), func(tx *store.Tx) error {
		id, err := tx.FindUser("omar", "")
		if err != nil {
			return err
		}
		if u, err := tx.User(id); err != nil || u.Email != "new@example.org" {
			t.Errorf("%+v %v", u, err)
		}
		// Whoever has taken over the account is out; nobody else is
		if _, _, err := tx.SessionUser(append(session, "omar"...), time.Unix(0, 0)); !errors.Is(err, store.ErrNotFound) {
			t.Errorf("the session of omar: %v", err)
		}
		_, _, err = tx.SessionUser(append(session, "devi"...), time.Unix(0, 0))
		return err
	}); err != nil {
		t.Error(err)
	}
	files := mails()
	if len(files) != 1 || !strings.HasSuffix(files[0], "-omar@example.org.eml") {
		t.Fatalf("mails: %q", files)
	}
	if notice, err := os.ReadFile(files[0]); err != nil || strings.Contains(string(notice), "new@") ||
		!strings.Contains(string(notice), "/contact") {
		t.Errorf("%s %v", notice, err)
	}

	// The old mailbox is often gone
	env["HOWSURE_SMTP_HOST"], env["HOWSURE_SMTP_PORT"] = "127.0.0.1", "1"
	delete(env, "HOWSURE_MAIL_DIR")
	output, err = runCommand(t, env, "change-address", "omar", "third@example.org")
	if err != nil || !strings.Contains(output, "third@example.org now") || !strings.Contains(output, "no notice") {
		t.Errorf("%q %v", output, err)
	}
	if err := errors.Join(data.Close(), stop()); err != nil {
		t.Error(err)
	}
}
