package reminders

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

func (s *site) invitations() *Queue { return NewInvitations(s.store, s, baseURL, s.time) }

func (s *site) post() error { return s.invitations().SendDue(s.t.Context()) }

func (s *site) wantPosted(to ...string) {
	s.t.Helper()
	if err := s.post(); err != nil {
		s.t.Errorf("run: %v", err)
	}
	if got := s.sent(); !slices.Equal(got, to) {
		s.t.Errorf("mails to %q, want %q", got, to)
	}
}

func (s *site) member(name string) store.User {
	s.t.Helper()
	user, err := auth.New(s.store, s, baseURL, s.time).SetNames(s.t.Context(), s.user(name), &name, nil)
	if err != nil {
		s.t.Fatal(err)
	}
	return user
}

// invite starts a wager of a user with others.
func (s *site) invite(user store.User, others ...string) claims.View {
	s.t.Helper()
	bet := claims.Bet{Numbers: claims.Numbers{Probabilities: []int64{7000, 3000}}, MaxBet: 100}
	round := claims.NewRound{Stakes: "eur", Own: bet}
	for _, name := range others {
		round.Invitations = append(round.Invitations, claims.NewInvitation{Kind: "username", Text: name})
	}
	c, err := s.claims.AddRound(s.t.Context(), user.ID, s.expect(user, "2099-01-01").ID, round)
	if err != nil {
		s.t.Fatal(err)
	}
	return c
}

func (s *site) write(fn func(*store.Tx) error) {
	s.t.Helper()
	if err := s.store.Write(s.t.Context(), fn); err != nil {
		s.t.Fatal(err)
	}
}

func TestInvitationsAreSentOnce(t *testing.T) {
	broken := errors.New("no connection")
	for _, tt := range []struct {
		name string
		err  error
		// what the next run sends, after the mail server works again
		next []string
	}{
		{"broken", broken, []string{"anna", "bobo", "cleo", "dora"}},
		{"no mailbox", mail.ErrNoMailbox, []string{}},
		{"no answer", mail.ErrMaybeSent, []string{"one of them"}}, // three failures end a run
	} {
		t.Run(tt.name, func(t *testing.T) {
			s := newSite(t, "2027-03-01 08:00:00")
			omar := s.member("omar")
			for _, name := range []string{"anna", "bobo", "cleo", "dora"} {
				s.member(name)
			}
			s.invite(omar, "anna", "bobo", "cleo", "dora")
			s.send = func(context.Context, mail.Message) error { return tt.err }
			if err := s.post(); (err == nil) != errors.Is(tt.err, mail.ErrNoMailbox) {
				t.Errorf("run: %v", err)
			}
			s.send = nil
			if err := s.post(); err != nil {
				t.Error(err)
			}
			if got := s.sent(); len(got) != len(tt.next) {
				t.Errorf("mails to %q, want %q", got, tt.next)
			}
			s.wantPosted()
		})
	}
}

// After a crash between the note and the mail, there is none. That is better than a second one.
func TestACrashCausesNoSecondMail(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.member("omar")
	s.member("devi")
	s.invite(omar, "devi")
	if _, err := s.invitations().takeInvitation(t.Context(), nil); err != nil {
		t.Fatal(err)
	}
	s.wantPosted()
}

func TestAStopFinishesTheMailAndLeavesTheOthersForTheNextStart(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.member("omar")
	s.member("devi")
	s.member("chau")
	sending, finish := make(chan struct{}), make(chan struct{})
	s.send = func(ctx context.Context, _ mail.Message) error {
		close(sending)
		<-finish
		return ctx.Err()
	}
	ctx, stop := context.WithCancel(t.Context())
	defer stop()
	mails := s.invitations()
	done := make(chan struct{})
	go func() {
		defer close(done)
		mails.Run(ctx)
	}()
	s.invite(omar, "devi", "chau") // does not wait for the mail server
	for range 3 {
		mails.Wake()
	}
	<-sending
	stop()
	select {
	case <-done:
		t.Error("cut off")
	case <-time.After(50 * time.Millisecond):
	}
	close(finish)
	<-done
	first := s.sent()
	s.send = nil
	if err := s.post(); err != nil {
		t.Error(err)
	}
	if got := append(first, s.sent()...); len(first) != 1 || len(got) != 2 || got[0] == got[1] {
		t.Errorf("mails to %q", got)
	}
}

// If the oldest went first, they would end each run until they are too old.
func TestMailboxesThatFailDoNotHoldUpTheOthers(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.member("omar")
	for _, name := range []string{"full1", "full2", "full3", "devi"} {
		s.member(name)
	}
	s.invite(omar, "full1", "full2", "full3", "devi")
	s.send = func(_ context.Context, m mail.Message) error {
		if strings.HasPrefix(m.To, "full") {
			return errors.New("refused with 450")
		}
		return nil
	}
	for range 100 {
		_ = s.post()
	}
	if got := s.sent(); !slices.Equal(got, []string{"devi"}) {
		t.Errorf("mails to %q", got)
	}
}

// The new link has a mail of its own, which can go out before the old one has failed.
func TestAMailThatFailsAfterItsInvitationWasRenewed(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.member("omar")
	s.member("devi")
	c := s.invite(omar, "devi")
	s.send = func(context.Context, mail.Message) error {
		s.mu.Lock()
		s.send = nil
		s.mu.Unlock()
		if _, err := s.claims.Renew(t.Context(), omar.ID, c.ID, c.Waiting.Invitations[0].ID, claims.Stamp{}); err != nil {
			t.Error(err)
		}
		s.wantPosted("devi")
		return errors.New("no connection")
	}
	if err := s.post(); err == nil {
		t.Error("no error")
	}
	s.wantPosted()
}

func TestTenMailsADayToOnePerson(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	s.member("devi")
	for i := range 12 {
		s.invite(s.member(fmt.Sprintf("user%d", i)), "devi")
	}
	if err := s.post(); err != nil || len(s.sent()) != 10 {
		t.Errorf("not 10 mails, %v", err)
	}
	s.wait(24 * time.Hour)
	s.wantPosted()
	s.invite(s.member("omar"), "devi")
	s.wantPosted("devi")
}

func TestTwoRunsSendEachMailOnce(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.member("omar")
	var names []string
	for i := range 6 {
		names = append(names, fmt.Sprintf("user%d", i))
		s.member(names[i])
	}
	s.invite(omar, names...)
	results := make(chan error)
	for range 3 {
		go func() { results <- s.post() }()
	}
	for range 3 {
		if err := <-results; err != nil {
			t.Error(err)
		}
	}
	if got := s.sent(); !slices.Equal(got, names) {
		t.Errorf("mails to %q", got)
	}
}

// The others are only on the start page, also on the next day.
func TestFiftyMailsADayFromOnePersonToOthers(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar, chau := s.member("omar"), s.member("chau")
	s.member("devi")
	s.write(func(tx *store.Tx) error {
		for i := range 49 {
			if err := tx.AddSentMail(store.InvitationMails, omar.ID, omar.ID, fmt.Appendf(nil, "%d", i), s.time()); err != nil {
				return err
			}
		}
		return nil
	})
	s.invite(omar, "devi")
	s.wantPosted("devi")
	s.invite(omar, "devi", "chau")
	s.wantPosted()
	s.invite(chau, "devi")
	s.wantPosted("devi")
	s.wait(24 * time.Hour)
	s.wantPosted()
	s.invite(omar, "chau")
	s.wantPosted("chau")
}

// Both kinds together leave 200 of the 500 mails of a day to people who want to log in.
func TestInvitationsLeaveMailsForLogins(t *testing.T) {
	s := newSite(t, "2027-03-05 11:00:00")
	omar, devi := s.member("omar"), s.member("devi")
	s.write(func(tx *store.Tx) error {
		for i := range 298 {
			if err := tx.AddSentMail(store.InvitationMails, devi.ID, devi.ID, fmt.Appendf(nil, "%d", i), s.time()); err != nil {
				return err
			}
		}
		return tx.DeleteUser(devi) // they count also after that
	})
	s.member("chau")
	s.member("eve")
	s.expect(omar, "2027-03-05")
	s.expect(omar, "2027-03-05")
	s.invite(omar, "chau")
	s.wantPosted("chau")
	s.at("2027-03-05 12:00:00")
	s.wantMails("omar")
	s.invite(omar, "eve")
	s.wantPosted()
}

func TestCleaningUpInvitations(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar, devi := s.member("omar"), s.member("devi")
	const day = 24 * time.Hour
	s.write(func(tx *store.Tx) error {
		for name, age := range map[string]time.Duration{
			"new": day - time.Minute, "day": day + time.Minute, "old": 90*day + time.Minute, "future": -day - 2*time.Minute,
		} {
			if err := errors.Join(
				tx.AddSentMail(store.InvitationMails, omar.ID, devi.ID, hash(name), s.time().Add(-age)),
				tx.CountInvitation(omar.ID, s.time().Add(-age)),
			); err != nil {
				return err
			}
		}
		return nil
	})
	if err := s.invitations().CleanUp(t.Context(), s.time().Add(-time.Second), s.time()); err != nil {
		t.Fatal(err)
	}
	s.write(func(tx *store.Tx) error {
		always := s.time().AddDate(9, 0, 0)
		caused, err := tx.MailsCausedBy(omar.ID, time.Time{}, always)
		given, err2 := tx.InvitationsGivenBy(omar.ID, time.Time{}, always)
		if caused != 1 || given != 1 {
			t.Errorf("%d mails and %d invitations count, want the new ones", caused, given)
		}
		return errors.Join(err, err2)
	})
	// The link in a mail works for longer
	for name, works := range map[string]bool{"new": true, "day": true, "old": false, "future": false} {
		if err := s.invitations().TurnOff(t.Context(), name); (err == nil) != works {
			t.Errorf("%s: %v", name, err)
		}
	}
}

// Whoever reads an old mailbox must not change anything.
func TestANewAddressEndsTheLinkThatTurnsInvitationsOff(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar, devi := s.member("omar"), s.member("devi")
	s.invite(omar, "devi")
	if err := s.post(); err != nil {
		t.Fatal(err)
	}
	_, link, _ := strings.Cut(s.mails[0].Body, baseURL+"/invitations#")
	logins := auth.New(s.store, s, baseURL, s.time)
	id, err := logins.StartEmailChange(t.Context(), devi, "new@example.org", "browser", "en")
	if err != nil {
		t.Fatal(err)
	}
	id, err = logins.AskNewAddress(t.Context(), devi, "new@example.org", id, s.mails[1].Subject[:6], "browser", "en")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := logins.ConfirmEmailChange(t.Context(), devi, "", id, s.mails[2].Subject[:6], "en"); err != nil {
		t.Fatal(err)
	}
	if err := s.invitations().TurnOff(t.Context(), strings.TrimSpace(link)); !errors.Is(err, ErrOver) {
		t.Errorf("got %v", err)
	}
}
