package api

import (
	"bytes"
	"context"
	"crypto/ecdh"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	netmail "net/mail"
	"regexp"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/push"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
	"github.com/omarkohl/howsure.org/server/internal/store"
	"github.com/omarkohl/howsure.org/server/internal/store/storetest"
)

// site is a running server with a clock and a mailbox that the test controls.
type site struct {
	push *push.Service
	// slow holds up each mail until it is closed
	slow chan struct{}
	// pushed are the messages to browsers, as "endpoint: body"
	pushed    []string
	pushError error
	t         *testing.T
	url       string
	db        string
	store     *store.Store
	auth      *auth.Auth
	// These send only when a test says so
	invitationMails, groupInvitationMails, resultMails *reminders.Queue

	mu    sync.Mutex
	now   time.Time
	mails []mail.Message
	// mailError makes sending fail
	mailError error
	// maybeSent does so after the mail has gone out
	maybeSent bool
}

func newSite(t *testing.T, change ...func(*Config)) *site {
	t.Helper()
	s := &site{t: t, db: storetest.Create(t), now: time.Unix(1_800_000_000, 0)}
	var err error
	if s.store, err = store.Open(t.Context(), s.db); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.store.Close() })
	server := httptest.NewUnstartedServer(nil)
	cfg := Config{Store: s.store, BaseURL: "http://" + server.Listener.Addr().String(), Now: s.time}
	for _, f := range change {
		f(&cfg)
	}
	s.auth = auth.New(s.store, s, cfg.BaseURL, s.time)
	cfg.Auth = s.auth
	cfg.Claims = claims.New(s.store, s.time)
	cfg.Groups = groups.New(s.store, s.time)
	cfg.Reminders = reminders.New(s.store, s, cfg.BaseURL, s.time)
	s.invitationMails = reminders.NewInvitations(s.store, s, cfg.BaseURL, s.time)
	cfg.InvitationMails = s.invitationMails
	s.groupInvitationMails = reminders.NewGroupInvitations(s.store, s, cfg.BaseURL, s.time)
	cfg.GroupInvitationMails = s.groupInvitationMails
	s.resultMails = reminders.NewResults(s.store, s, cfg.BaseURL, s.time)
	cfg.ResultMails = s.resultMails
	s.push = push.New(s.store, cfg.BaseURL, s.time, s.deliver)
	cfg.Push = s.push
	server.Config.Handler = New(cfg)
	server.Start()
	t.Cleanup(server.Close)
	s.url = server.URL
	return s
}

func (s *site) time() time.Time {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.now
}

func (s *site) wait(d time.Duration) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.now = s.now.Add(d)
}

// deliver takes the place of the push services.
func (s *site) deliver(_ context.Context, to push.Subscription, message []byte, _ *ecdh.PrivateKey, _ string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.pushed = append(s.pushed, to.Endpoint+": "+string(message))
	return s.pushError
}

// Send makes the site a mail.Sender.
func (s *site) Send(_ context.Context, m mail.Message) error {
	if s.slow != nil {
		<-s.slow
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.mailError != nil {
		return s.mailError
	}
	s.mails = append(s.mails, m)
	if s.maybeSent {
		return mail.ErrMaybeSent
	}
	return nil
}

var (
	codeInMail = regexp.MustCompile(`\b\d{6}\b`)
	linkInMail = regexp.MustCompile(`(http\S+)/login#(\S+)`)
)

// lastMail returns the code and the token of the last mail to an address. Only a login has a token.
func (s *site) lastMail(to string) (code, token string) {
	s.t.Helper()
	s.mu.Lock()
	defer s.mu.Unlock()
	for i := len(s.mails) - 1; i >= 0; i-- {
		if s.mails[i].To == to {
			if link := linkInMail.FindStringSubmatch(s.mails[i].Body); link != nil {
				token = link[2]
			}
			return codeInMail.FindString(s.mails[i].Body), token
		}
	}
	s.t.Fatalf("no mail to %s", to)
	return "", ""
}

// browser keeps cookies.
type browser struct {
	*site
	client *http.Client
}

func (s *site) browser() *browser {
	jar, err := cookiejar.New(nil)
	if err != nil {
		s.t.Fatal(err)
	}
	return &browser{s, &http.Client{Jar: jar}}
}

type response struct {
	status int
	header http.Header
	body   string
}

// code returns the error code of an answer.
func (r response) code() string {
	var e errorBody
	_ = json.Unmarshal([]byte(r.body), &e)
	return e.Error.Code
}

func (b *browser) send(method, path, body string, header ...string) response {
	b.t.Helper()
	req, err := http.NewRequestWithContext(b.t.Context(), method, b.url+path, strings.NewReader(body))
	if err != nil {
		b.t.Fatal(err)
	}
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	for i := 0; i < len(header); i += 2 {
		req.Header.Set(header[i], header[i+1])
	}
	res, err := b.client.Do(req)
	if err != nil {
		b.t.Fatal(err)
	}
	defer func() { _ = res.Body.Close() }()
	content, err := io.ReadAll(res.Body)
	if err != nil {
		b.t.Fatal(err)
	}
	return response{res.StatusCode, res.Header, strings.TrimSpace(string(content))}
}

func (r response) want(t *testing.T, status int, body string) {
	t.Helper()
	if r.status != status || r.body != body {
		t.Errorf("got %d %s\nwant %d %s", r.status, r.body, status, body)
	}
}

func (r response) ok(t *testing.T) {
	t.Helper()
	if r.status != http.StatusOK {
		t.Errorf("got %d %s", r.status, r.body)
	}
}

func (r response) wantError(t *testing.T, status int, code string) {
	t.Helper()
	if r.status != status || r.code() != code {
		t.Errorf("got %d %s\nwant %d %s", r.status, r.body, status, code)
	}
}

func TestAnswers(t *testing.T) {
	working := newSite(t)
	closed := newSite(t)
	contact := newSite(t, func(cfg *Config) {
		cfg.Contact = &netmail.Address{Name: "Ada Lovelace", Address: "ada@howsure.example"}
	})
	if err := closed.store.Close(); err != nil {
		t.Fatal(err)
	}
	tests := []struct {
		name   string
		site   *site
		method string
		path   string
		status int
		allow  string
		body   string
	}{
		{"health", working, "GET", "/api/health", 200, "", `{"status":"ok"}`},
		{"nobody to contact", working, "GET", "/api/contact", 200, "", `{"contact":null}`},
		{"contact", contact, "GET", "/api/contact", 200, "",
			`{"contact":{"name":"Ada Lovelace","email":"ada@howsure.example"}}`},
		{"health without the database", closed, "GET", "/api/health", 503, "",
			`{"error":{"code":"unavailable","message":"The database does not answer."}}`},
		{"internal error", closed, "GET", "/api/me", 500, "",
			`{"error":{"code":"internal","message":"Something went wrong on the server."}}`},
		{"unknown path", working, "GET", "/api/nothing", 404, "",
			`{"error":{"code":"not_found","message":"There is nothing at this address."}}`},
		{"root", working, "GET", "/api/", 404, "",
			`{"error":{"code":"not_found","message":"There is nothing at this address."}}`},
		{"wrong method", working, "POST", "/api/health", 405, "GET, HEAD",
			`{"error":{"code":"method_not_allowed","message":"This address does not support POST."}}`},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			res := tt.site.browser().send(tt.method, tt.path, "")
			res.want(t, tt.status, tt.body)
			if got := res.header.Get("Content-Type"); got != "application/json" {
				t.Errorf("Content-Type %q", got)
			}
			if got := res.header.Get("Cache-Control"); got != "no-store" {
				t.Errorf("Cache-Control %q", got)
			}
			if got := res.header.Get("Allow"); got != tt.allow {
				t.Errorf("Allow %q, want %q", got, tt.allow)
			}
		})
	}
}

func TestBodies(t *testing.T) {
	b := newSite(t).browser()
	tests := []struct {
		name   string
		body   string
		kind   string
		status int
		code   string
	}{
		{"form", `email=a@example.org`, "application/x-www-form-urlencoded", 415, "invalid_request"},
		{"text, as a form of another site could send it", `{"email":"a@example.org"}`, "text/plain", 415, "invalid_request"},
		{"no JSON", `{`, "application/json", 400, "invalid_request"},
		{"empty", ``, "application/json", 400, "invalid_request"},
		{"wrong type", `{"email":1}`, "application/json", 400, "invalid_request"},
		{"unknown field", `{"email":"a@example.org","admin":true}`, "application/json", 400, "invalid_request"},
		{"two values", `{"email":"a@example.org"}{}`, "application/json", 400, "invalid_request"},
		{"too large", `{"email":"` + strings.Repeat("a", maxBody) + `"}`, "application/json", 413, "too_large"},
		{"with a charset", `{"email":"a@example.org"}`, "application/json; charset=utf-8", 200, ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			b.send("POST", "/api/login", tt.body, "Content-Type", tt.kind).wantError(t, tt.status, tt.code)
		})
	}
}

func TestOtherSitesCannotAct(t *testing.T) {
	s := newSite(t, func(c *Config) { c.BaseURL = "https://howsure.example" })
	b := s.browser()
	const body = `{"email":"a@example.org"}`
	for _, header := range [][]string{
		{"Sec-Fetch-Site", "cross-site"},
		{"Sec-Fetch-Site", "same-site"},
		{"Origin", "https://evil.example"},
		{"Origin", "null"},
	} {
		b.send("POST", "/api/login", body, header...).wantError(t, 403, "cross_origin")
	}
	for i, header := range [][]string{
		{"Sec-Fetch-Site", "same-origin"},
		{"Origin", s.url},
		{"Origin", "https://howsure.example"}, // behind a proxy that does not pass on the host
	} {
		if res := b.send("POST", "/api/login", body, header...); res.status != 200 {
			t.Errorf("%d: %d %s", i, res.status, res.body)
		}
	}
}

func TestPageOfAnotherVersion(t *testing.T) {
	b := newSite(t).browser()
	const body = `{"email":"a@example.org"}`
	b.send("GET", "/api/me", "", "X-Api-Version", "0").wantError(t, 409, "outdated_page")
	b.send("POST", "/api/login", body, "X-Api-Version", "0").wantError(t, 409, "outdated_page")
	if len(b.mails) != 0 {
		t.Error("a request of an old page did something")
	}
	b.send("GET", "/api/me", "", "X-Api-Version", Version).wantError(t, 401, "not_logged_in")
	b.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
}

var errNoServer = errors.New("connection refused")

func TestOnlyRealErrorsAreInTheLog(t *testing.T) {
	var log bytes.Buffer
	before := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&log, nil)))
	t.Cleanup(func() { slog.SetDefault(before) })
	s := newSite(t)
	ask := func(ctx context.Context) {
		r := httptest.NewRequest("POST", "/api/login/lookup", strings.NewReader(`{"token":"x"}`)).WithContext(ctx)
		r.Header.Set("Content-Type", "application/json")
		New(Config{Store: s.store, Auth: auth.New(s.store, s, s.url, s.time), BaseURL: s.url}).ServeHTTP(httptest.NewRecorder(), r)
	}
	closed, closePage := context.WithCancel(t.Context())
	closePage()
	ask(closed)
	if log.Len() > 0 {
		t.Errorf("the page was closed: %s", &log)
	}
	if err := s.store.Close(); err != nil {
		t.Fatal(err)
	}
	ask(t.Context())
	if !strings.Contains(log.String(), "level=ERROR") {
		t.Errorf("the database is gone: %q", &log)
	}
}
