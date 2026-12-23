// Package api answers everything under /api/, in JSON.
package api

import (
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

type API struct {
	mux   *http.ServeMux
	store *store.Store
}

func New(s *store.Store) *API {
	a := &API{mux: http.NewServeMux(), store: s}
	a.mux.HandleFunc("GET /api/health", a.health)
	return a
}

func (a *API) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if _, pattern := a.mux.Handler(r); pattern == "" {
		a.noRoute(w, r)
		return
	}
	a.mux.ServeHTTP(w, r)
}

// noRoute lets the mux decide between 404 and 405, but answers in JSON.
func (a *API) noRoute(w http.ResponseWriter, r *http.Request) {
	decision := &discardBody{header: w.Header()}
	a.mux.ServeHTTP(decision, r)
	if decision.status == http.StatusMethodNotAllowed {
		writeError(w, decision.status, "method_not_allowed",
			fmt.Sprintf("This address does not support %s.", r.Method))
		return
	}
	writeError(w, http.StatusNotFound, "not_found", "There is nothing at this address.")
}

type discardBody struct {
	header http.Header
	status int
}

func (d *discardBody) Header() http.Header         { return d.header }
func (d *discardBody) WriteHeader(status int)      { d.status = status }
func (d *discardBody) Write(b []byte) (int, error) { return len(b), nil }

func (a *API) health(w http.ResponseWriter, r *http.Request) {
	if err := a.store.Ping(r.Context()); err != nil {
		slog.Error("health check", "error", err)
		writeError(w, http.StatusServiceUnavailable, "unavailable", "The database does not answer.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

type errorBody struct {
	Error errorDetail `json:"error"`
}

type errorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// writeError tells the client a code to act on and a message in plain English. Internal errors
// belong into the log, not into the message.
func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, errorBody{errorDetail{code, message}})
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		slog.Warn("answer not sent", "error", err)
	}
}
