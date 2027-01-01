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
	"sync"
	"syscall"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/api"
	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/push"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
	"github.com/omarkohl/howsure.org/server/internal/store"
	"github.com/omarkohl/howsure.org/server/internal/web"
)

func main() {
	var err error
	if args := os.Args[1:]; len(args) > 0 {
		err = command(context.Background(), args, os.Getenv, os.Stdout)
	} else {
		err = start()
	}
	if err != nil {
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
var stopTimeout = 8 * time.Second // a test does not wait that long

// Set when the image of a release is built
var version = "dev"

// run serves until ctx ends, then finishes the running requests.
func run(ctx context.Context, cfg config, listener net.Listener) error {
	data, err := store.Open(ctx, cfg.db)
	if err != nil {
		return err
	}
	handler, jobs, queues, logins, err := connect(cfg, data)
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
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	var background sync.WaitGroup
	background.Go(func() { everyHour(ctx, jobs) })
	for _, q := range queues {
		background.Go(func() { q.Run(ctx) })
	}
	for _, warning := range cfg.warnings() {
		slog.Warn(warning)
	}
	slog.Info("ready", "version", version, "address", listener.Addr().String(), "public", cfg.baseURL)

	select {
	case err = <-failed:
	case <-ctx.Done():
		slog.Info("stopping")
	}
	cancel()
	deadline, cancelDeadline := context.WithTimeout(context.Background(), stopTimeout)
	defer cancelDeadline()
	if e := server.Shutdown(deadline); e != nil {
		err = errors.Join(err, fmt.Errorf("requests cut off by the stop: %w", e))
	}
	mailsDone := make(chan struct{})
	go func() { // now that no request can start another one
		defer close(mailsDone)
		background.Wait()
		logins.Wait()
	}()
	select {
	case <-mailsDone:
	case <-deadline.Done():
		err = errors.Join(err, errors.New("a mail was cut off by the stop"))
	}
	return errors.Join(err, data.Close())
}

// runner sends beside the requests until the context ends.
type runner interface{ Run(context.Context) }

// connect puts the parts together: what answers requests, what is done every hour, and what sends mails
// at once.
func connect(cfg config, data *store.Store) (http.Handler, []job, []runner, *auth.Auth, error) {
	sender, err := newMailSender(cfg)
	if err != nil {
		return nil, nil, nil, nil, err
	}
	logins := auth.New(data, sender, cfg.baseURL, time.Now)
	mails := reminders.New(data, sender, cfg.baseURL, time.Now)
	invitations := reminders.NewInvitations(data, sender, cfg.baseURL, time.Now)
	groupInvitations := reminders.NewGroupInvitations(data, sender, cfg.baseURL, time.Now)
	results := reminders.NewResults(data, sender, cfg.baseURL, time.Now)
	wagers := claims.New(data, time.Now)
	pushes := push.New(data, cfg.baseURL, time.Now, nil)
	jobs := []job{
		{"reminders", mails.SendDue},
		{"invitations", invitations.SendDue}, // what is left from a stop or a failure
		{"invitations to groups", groupInvitations.SendDue},
		{"proposals", withTwoReadings(time.Now, wagers.CheckProposals)},
		{"result mails", results.SendDue}, // also the reminders that the job before has found
		{"old reminders", withTwoReadings(time.Now, mails.CleanUp)},
		{"old mails between users", withTwoReadings(time.Now, invitations.CleanUp)},
		{"old sessions and confirmations", withTwoReadings(time.Now, logins.CleanUp)},
		{"rounds without an answer", withTwoReadings(time.Now, wagers.ConcludeRounds)},
		{"read notifications", withTwoReadings(time.Now, wagers.ForgetReadNotifications)},
		{"database log", data.EmptyLog},
	}
	mux := http.NewServeMux()
	mux.Handle("/api/", api.New(api.Config{
		Store:                data,
		Auth:                 logins,
		Claims:               wagers,
		Groups:               groups.New(data, time.Now),
		Reminders:            mails,
		InvitationMails:      invitations,
		GroupInvitationMails: groupInvitations,
		ResultMails:          results,
		Push:                 pushes,
		BaseURL:              cfg.baseURL,
		ProxyHeader:          cfg.proxyHeader,
		Contact:              cfg.contact,
		Admins:               cfg.admins,
		Now:                  time.Now,
	}))
	app, err := web.Load(os.DirFS(cfg.appDir), cfg.baseURL, cfg.goatcounter)
	switch {
	case err == nil:
		app.Preview = previewOf(wagers)
		mux.Handle("/", app)
	case errors.Is(err, fs.ErrNotExist):
		// Normal during development, where Vite serves the app
		slog.Warn("no built app, only /api/ is served", "folder", cfg.appDir)
	default:
		return nil, nil, nil, nil, fmt.Errorf("built app: %w", err)
	}
	return withSecurityHeaders(mux), jobs, []runner{logins, invitations, groupInvitations, results, pushes}, logins, nil
}

// previewOf never fails: the page itself says what is wrong.
func previewOf(wagers *claims.Claims) func(context.Context, string) (title, text string, ok bool) {
	return func(ctx context.Context, token string) (string, string, bool) {
		title, text, err := wagers.Preview(ctx, token)
		if err != nil && !errors.Is(err, claims.ErrPublicLinkOver) && ctx.Err() == nil {
			slog.Error("preview of a public link", "error", err)
		}
		return title, text, err == nil
	}
}

// from is who the mails come from. Whoever answers reaches the person who runs the site.
func (c config) from() mail.From { return mail.From{Address: c.mailFrom, ReplyTo: c.contact} }

func newMailSender(cfg config) (mail.Sender, error) {
	if cfg.mailDir != "" {
		slog.Warn("mails are not sent, but written to a folder", "folder", cfg.mailDir)
		return mail.NewFolder(cfg.mailDir, cfg.from())
	}
	return mail.NewSMTP(*cfg.smtp, cfg.from()), nil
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
