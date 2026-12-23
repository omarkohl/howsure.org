// The HowSure server: the built app and its API from one origin, with the data in one SQLite file.
package main

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/api"
	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
	"github.com/omarkohl/howsure.org/server/internal/web"
)

func main() {
	if err := start(); err != nil {
		fmt.Fprintf(os.Stderr, "howsure: %v\n", err)
		os.Exit(1)
	}
}

func start() error {
	cfg, err := readConfig(os.Getenv)
	if err != nil {
		return err
	}
	listener, err := net.Listen("tcp", cfg.addr)
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	return run(ctx, cfg, listener)
}

// Docker kills the process 10 seconds after asking it to stop. The database must be closed before.
const stopTimeout = 8 * time.Second

// run serves until ctx ends, then finishes the running requests.
func run(ctx context.Context, cfg config, listener net.Listener) error {
	data, err := store.Open(ctx, cfg.db)
	if err != nil {
		return err
	}
	handler, err := newHandler(cfg, data)
	if err != nil {
		return errors.Join(err, data.Close())
	}
	server := &http.Server{
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      time.Minute,
		IdleTimeout:       2 * time.Minute,
	}
	failed := make(chan error, 1)
	go func() { failed <- server.Serve(listener) }()
	slog.Info("ready", "address", listener.Addr().String(), "public", cfg.baseURL)

	select {
	case err = <-failed:
	case <-ctx.Done():
		slog.Info("stopping")
		deadline, cancel := context.WithTimeout(context.Background(), stopTimeout)
		defer cancel()
		if err = server.Shutdown(deadline); err != nil {
			err = fmt.Errorf("requests cut off by the stop: %w", err)
		}
	}
	return errors.Join(err, data.Close())
}

func newHandler(cfg config, data *store.Store) (http.Handler, error) {
	sender, err := newMailSender(cfg)
	if err != nil {
		return nil, err
	}
	mux := http.NewServeMux()
	mux.Handle("/api/", api.New(api.Config{
		Store:       data,
		Auth:        auth.New(data, sender, cfg.baseURL, time.Now),
		Claims:      claims.New(data, time.Now),
		BaseURL:     cfg.baseURL,
		ProxyHeader: cfg.proxyHeader,
	}))
	app, err := web.Load(os.DirFS(cfg.appDir))
	switch {
	case err == nil:
		mux.Handle("/", app)
	case errors.Is(err, fs.ErrNotExist):
		// Normal during development, where Vite serves the app
		slog.Warn("no built app, only /api/ is served", "folder", cfg.appDir)
	default:
		return nil, fmt.Errorf("built app: %w", err)
	}
	return withSecurityHeaders(mux), nil
}

func newMailSender(cfg config) (mail.Sender, error) {
	if cfg.mailDir != "" {
		slog.Warn("mails are not sent, but written to a folder", "folder", cfg.mailDir)
		return mail.NewFolder(cfg.mailDir, cfg.mailFrom)
	}
	return mail.NewSMTP(cfg.smtpURL, cfg.mailFrom), nil
}

// withSecurityHeaders sets what holds for every answer; the app adds its Content-Security-Policy.
func withSecurityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Cross-Origin-Opener-Policy", "same-origin")
		// The analytics report the referrer, and an address can hold the id of a claim
		h.Set("Referrer-Policy", "no-referrer")
		next.ServeHTTP(w, r)
	})
}
