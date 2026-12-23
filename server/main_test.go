package main

import (
	"context"
	"errors"
	"io"
	"net"
	"net/http"
	"net/mail"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// serve runs the server until stop is called, which returns the result of run.
func serve(t *testing.T, cfg config) (url string, stop func() error) {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	result := make(chan error, 1)
	go func() { result <- run(ctx, cfg, listener) }()
	return "http://" + listener.Addr().String(), func() error {
		cancel()
		select {
		case err := <-result:
			return err
		case <-time.After(5 * time.Second):
			return errors.New("the server does not stop")
		}
	}
}

func get(t *testing.T, url string) (*http.Response, string) {
	t.Helper()
	client := http.Client{CheckRedirect: func(*http.Request, []*http.Request) error {
		return http.ErrUseLastResponse
	}}
	res, err := client.Get(url)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	return res, string(body)
}

// testConfig has everything in temporary folders.
func testConfig(t *testing.T) config {
	t.Helper()
	return config{
		appDir:   appDir(t),
		baseURL:  "http://localhost",
		db:       filepath.Join(t.TempDir(), "db"),
		mailDir:  t.TempDir(),
		mailFrom: &mail.Address{Address: "hello@howsure.example"},
	}
}

func appDir(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "index.html"), []byte("the app"), 0o600); err != nil {
		t.Fatal(err)
	}
	return dir
}

func TestServesAppAndAPI(t *testing.T) {
	cfg := testConfig(t)
	url, stop := serve(t, cfg)

	for _, tt := range []struct {
		path        string
		status      int
		contentType string
		body        string
	}{
		{"/", 200, "text/html; charset=utf-8", "the app"},
		{"/claims/abc", 200, "text/html; charset=utf-8", "the app"},
		{"/api/health", 200, "application/json", `{"status":"ok"}` + "\n"},
		{"/api/nothing/abc", 404, "application/json", `{"error":{"code":"not_found",`},
	} {
		res, body := get(t, url+tt.path)
		if res.StatusCode != tt.status || res.Header.Get("Content-Type") != tt.contentType ||
			!strings.HasPrefix(body, tt.body) {
			t.Errorf("%s: %d %s %q", tt.path, res.StatusCode, res.Header.Get("Content-Type"), body)
		}
		for name, value := range map[string]string{
			"X-Content-Type-Options":     "nosniff",
			"Referrer-Policy":            "no-referrer",
			"Cross-Origin-Opener-Policy": "same-origin",
		} {
			if got := res.Header.Get(name); got != value {
				t.Errorf("%s: %s %q, want %q", tt.path, name, got, value)
			}
		}
	}
	if res, body := get(t, url+"/api"); strings.Contains(body, "the app") {
		t.Errorf("/api shows the app (%d)", res.StatusCode)
	}

	if err := stop(); err != nil {
		t.Errorf("stop: %v", err)
	}
	files, err := os.ReadDir(filepath.Dir(cfg.db))
	if err != nil || len(files) != 1 {
		t.Errorf("files after the stop: %v %v, want only the database", files, err)
	}
}

func TestFinishesARunningRequestBeforeItStops(t *testing.T) {
	const size = 32 << 20 // more than the buffers of a connection hold
	cfg := testConfig(t)
	if err := os.WriteFile(filepath.Join(cfg.appDir, "large.bin"), make([]byte, size), 0o600); err != nil {
		t.Fatal(err)
	}
	url, stop := serve(t, cfg)
	res, err := http.Get(url + "/large.bin")
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()

	stopped := make(chan error, 1)
	go func() { stopped <- stop() }()
	select {
	case err := <-stopped:
		t.Fatalf("stopped during a request: %v", err)
	case <-time.After(100 * time.Millisecond):
	}
	if n, err := io.Copy(io.Discard, res.Body); n != size || err != nil {
		t.Errorf("got %d of %d bytes, %v", n, size, err)
	}
	if err := <-stopped; err != nil {
		t.Errorf("stop: %v", err)
	}
}

func TestServesTheAPIWithoutAnApp(t *testing.T) {
	cfg := testConfig(t)
	cfg.appDir = t.TempDir()
	url, stop := serve(t, cfg)
	defer func() { _ = stop() }()
	if res, _ := get(t, url+"/api/health"); res.StatusCode != 200 {
		t.Errorf("API: %d", res.StatusCode)
	}
	if res, _ := get(t, url+"/"); res.StatusCode != 404 {
		t.Errorf("app: %d, want 404", res.StatusCode)
	}
}

func TestDoesNotStartWithoutADatabase(t *testing.T) {
	cfg := testConfig(t)
	cfg.db = filepath.Join(t.TempDir(), "missing", "db")
	err := run(t.Context(), cfg, nil)
	if err == nil || !strings.Contains(err.Error(), cfg.db) {
		t.Errorf("got %v, want an error about %s", err, cfg.db)
	}
}

func TestLoginMailGoesToTheFolder(t *testing.T) {
	cfg := testConfig(t)
	url, stop := serve(t, cfg)
	defer func() { _ = stop() }()
	res, err := http.Post(url+"/api/login", "application/json", strings.NewReader(`{"email":"omar@example.org"}`))
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	files, err := filepath.Glob(filepath.Join(cfg.mailDir, "*-omar@example.org.eml"))
	if res.StatusCode != 200 || err != nil || len(files) != 1 {
		t.Errorf("%d, mails %v, %v", res.StatusCode, files, err)
	}
}
