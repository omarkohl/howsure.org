package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

func openStore(t *testing.T) *store.Store {
	t.Helper()
	s, err := store.Open(t.Context(), filepath.Join(t.TempDir(), "db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.Close() })
	return s
}

func TestAnswers(t *testing.T) {
	working := New(openStore(t))
	closed := openStore(t)
	if err := closed.Close(); err != nil {
		t.Fatal(err)
	}
	broken := New(closed)
	tests := []struct {
		name   string
		api    http.Handler
		method string
		path   string
		status int
		allow  string
		body   string
	}{
		{"health", working, "GET", "/api/health", 200, "", `{"status":"ok"}`},
		{"health without the database", broken, "GET", "/api/health", 503, "",
			`{"error":{"code":"unavailable","message":"The database does not answer."}}`},
		{"unknown path", working, "GET", "/api/nothing", 404, "",
			`{"error":{"code":"not_found","message":"There is nothing at this address."}}`},
		{"root", working, "GET", "/api/", 404, "",
			`{"error":{"code":"not_found","message":"There is nothing at this address."}}`},
		{"wrong method", working, "POST", "/api/health", 405, "GET, HEAD",
			`{"error":{"code":"method_not_allowed","message":"This address does not support POST."}}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			w := httptest.NewRecorder()
			tt.api.ServeHTTP(w, httptest.NewRequest(tt.method, tt.path, nil))
			if w.Code != tt.status {
				t.Errorf("status %d, want %d", w.Code, tt.status)
			}
			if got := w.Header().Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type %q", got)
			}
			if got := w.Header().Get("Cache-Control"); got != "no-store" {
				t.Errorf("Cache-Control %q", got)
			}
			if got := w.Header().Get("Allow"); got != tt.allow {
				t.Errorf("Allow %q, want %q", got, tt.allow)
			}
			if !json.Valid(w.Body.Bytes()) || w.Body.String() != tt.body+"\n" {
				t.Errorf("body %s, want %s", w.Body, tt.body)
			}
		})
	}
}
