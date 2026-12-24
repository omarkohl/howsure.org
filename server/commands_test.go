package main

import (
	"maps"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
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
	delete(env, "HOWSURE_SMTP_URL")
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
	env["HOWSURE_SMTP_URL"] = "smtps://user:p%40ss@127.0.0.1:1"
	_, err = runCommand(t, env, "test-mail", "test@example.org")
	if err == nil || !strings.Contains(err.Error(), "127.0.0.1:1") || strings.Contains(err.Error(), "p@ss") {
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
	} {
		if _, err := runCommand(t, validEnv, args...); err == nil || !strings.Contains(err.Error(), "test-mail <address>") {
			t.Errorf("%q: %v, want how to use the commands", args, err)
		}
	}
}
