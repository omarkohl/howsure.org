package api

import (
	"errors"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
)

func (s *site) waiting() string {
	s.t.Helper()
	return s.query(`SELECT count(*) FROM outbox`)[0]
}

// flush does what the server does all the time.
func (s *site) flush() {
	s.t.Helper()
	if err := s.auth.Flush(s.t.Context()); err != nil {
		s.t.Fatal(err)
	}
	s.auth.Wait()
}

func TestASlowMailServerDoesNotHoldUpThePage(t *testing.T) {
	s := newSite(t)
	s.auth.Patience = 10 * time.Millisecond
	release := make(chan struct{})
	s.slow = release
	b := s.browser()
	id := b.ask("omar@example.org") // it answers although no mail has gone out
	if got := s.waiting(); got != "1" {
		t.Errorf("waiting: %s", got)
	}
	close(release)
	s.auth.Wait()
	code, _ := b.lastMail("omar@example.org")
	if res := b.enterCode(id, code); res.status != 200 {
		t.Errorf("login: %d %s", res.status, res.body)
	}
	if got := s.waiting(); got != "0" {
		t.Errorf("waiting after the send: %s", got)
	}
}

func TestACodeThatTheServerGaveUpOnLaterIsTriedAgain(t *testing.T) {
	s := newSite(t)
	s.auth.Patience = 10 * time.Millisecond
	release := make(chan struct{})
	s.slow, s.mailError = release, errors.New("down")
	s.browser().ask("omar@example.org")
	close(release)
	s.auth.Wait()
	s.mailError = nil
	s.flush()
	if len(s.mails) != 0 {
		t.Errorf("tried again at once: %v", s.mails)
	}
	s.wait(2 * time.Minute)
	s.flush()
	if len(s.mails) != 1 || s.waiting() != "0" {
		t.Errorf("mails %v, waiting %s", s.mails, s.waiting())
	}
}

func TestACodeIsNotSentWhenItHasExpired(t *testing.T) {
	s := newSite(t)
	s.auth.Patience = 10 * time.Millisecond
	release := make(chan struct{})
	s.slow, s.mailError = release, errors.New("down")
	s.browser().ask("omar@example.org")
	close(release)
	s.auth.Wait()
	s.mailError = nil
	s.wait(16 * time.Minute)
	s.flush()
	if len(s.mails) != 0 || s.waiting() != "0" {
		t.Errorf("mails %v, waiting %s", s.mails, s.waiting())
	}
}

func TestANoticeThatFailsIsTriedAgain(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	id := omar.askForAddress("new@example.org")
	code := s.codeFor("new@example.org")
	s.mailError = errors.New("down")
	if res := omar.confirm("email", id, code); res.status != 200 {
		t.Fatal(res.status, res.body)
	}
	s.auth.Wait()
	s.mailError = nil
	s.wait(2 * time.Minute)
	s.flush()
	if m := s.mails[len(s.mails)-1]; m.To != "omar@example.org" || s.waiting() != "0" {
		t.Errorf("last mail to %s, waiting %s", m.To, s.waiting())
	}
}

// Whoever wants no more of them does not get one either that has waited since before.
func TestNoInvitationIsSentLaterToWhoeverRefusesThem(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	omar.offer(omar.create(rain), roundWith(baani))
	link := omar.guestLink("Baani")
	omar.mail(link, "victor@example.org")
	first := s.mailsTo("victor@example.org")
	s.mailError = errors.New("down")
	omar.mail(link, "victor@example.org")
	s.auth.Wait()
	s.mailError = nil
	if got := s.waiting(); got != "1" {
		t.Fatalf("waiting: %s", got)
	}
	_, token, _ := strings.Cut(first[0], "/invitations#")
	s.browser().send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(token))).want(t, 204, "")
	s.wait(2 * time.Minute)
	s.flush()
	if got := s.mailsTo("victor@example.org"); len(got) != 1 || s.waiting() != "0" {
		t.Errorf("%d mails, waiting %s", len(got), s.waiting())
	}
}

func TestNothingWaitsAfterAFailureThatThePageHasSaid(t *testing.T) {
	s := newSite(t)
	for _, err := range []error{errors.New("down"), mail.ErrNoMailbox} {
		s.mailError = err
		s.browser().send("POST", "/api/login", `{"email":"omar@example.org"}`).wantError(t, 503, "mail_failed")
		if got := s.waiting(); got != "0" {
			t.Errorf("waiting after %v: %s", err, got)
		}
	}
}
