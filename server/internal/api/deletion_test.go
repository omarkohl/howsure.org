package api

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"strings"
	"testing"
	"time"
)

// Friends know people by their usernames: whoever took one over could deceive them.
func TestNobodyTakesTheNameOfADeletedAccount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	devi.deleteAccount("devi")
	if strings.Contains(s.content(), "devi") {
		t.Error("the name is still there")
	}

	other, again := s.browser(), s.browser()
	other.logIn("other@example.org")
	again.logIn("devi@example.org")
	for _, b := range []*browser{other, again} { // the server cannot know that it is the same person
		b.send("PATCH", "/api/me", `{"username":"devi"}`).wantError(t, 409, "username_taken")
	}
	other.send("PATCH", "/api/me", `{"username":"devi-2"}`)
	again.send("PATCH", "/api/me", `{"username":"devi-3"}`)

	// Whoever still has the name in mind, or in a form that is open, reaches nobody else
	invited := omar.offer(omar.create(rain), roundWith("", byName("devi"), byLink("Eve")))
	if i := invited.Waiting.Invitations; len(i) != 2 || i[0].Label != "devi" {
		t.Errorf("invitations %+v", i)
	}
	s.wantPosted()
	if n := len(other.tasks().Invitations) + len(again.tasks().Invitations); n != 0 {
		t.Errorf("%d invitations", n)
	}
	omar.send("PUT", "/api/blocks/devi", "").wantError(t, 404, "not_found")
	if p := omar.get(c).Participants[1]; p.Kind != "deleted" || p.Username != nil {
		t.Errorf("%+v", p)
	}

	// Somebody without a name leaves none
	nameless := s.browser()
	nameless.logIn("nameless@example.org")
	nameless.deleteAccount("nameless")
	if n := s.query(`SELECT count(*) FROM deleted_usernames`)[0]; n != "1" {
		t.Errorf("%s names", n)
	}
}

func TestDeletingTheAccountGivesNoNewLoginMails(t *testing.T) {
	s := newSite(t)
	const login = "/api/login"
	omar := s.user("omar")
	omar.askForAddress("new@example.org")
	omar.deleteAccount("omar") // the second mail
	again := s.browser()
	again.logIn("omar@example.org")
	again.send("POST", login, `{"email":"omar@example.org"}`).wantError(t, 429, "too_many_mails")
	again.send("POST", "/api/me/deletion", "").wantError(t, 429, "too_many_mails")
	again.ask("new@example.org")
	again.ask("new@example.org")
	again.send("POST", login, `{"email":"new@example.org"}`).wantError(t, 429, "too_many_mails")

	// Nobody can read or guess the address from what is left
	if content := s.content(); strings.Contains(strings.ReplaceAll(content, "omar@example.org", ""), "omar") {
		t.Errorf("still something of omar:\n%s", content)
	}
	plain := sha256.Sum256([]byte("omar@example.org"))
	hashes := s.query(`SELECT hex(address_hash) FROM forgotten_mails`)
	if len(hashes) != 3 || strings.EqualFold(hashes[0], hex.EncodeToString(plain[:])) {
		t.Errorf("hashes: %q", hashes)
	}

	s.wait(time.Hour)
	again.ask("omar@example.org")
	s.wait(23 * time.Hour)
	if err := s.auth.CleanUp(t.Context(), s.time(), s.time()); err != nil {
		t.Fatal(err)
	}
	if rows := s.query(`SELECT * FROM forgotten_mails`); len(rows) != 0 {
		t.Errorf("after a day: %q", rows)
	}
}

// Mails that a deleted account has got were still sent.
func TestMailsOfDeletedAccountsCountForTheDay(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	omar.expect("A secret plan", "2027-01-16")
	s.wait(28 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	omar.deleteAccount("omar") // a reminder and a code
	fill := func(n int) {
		s.query(fmt.Sprintf(`INSERT INTO confirmations (id, purpose, email, code_hash, created_at)
			WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < %d)
			SELECT 'c' || i, 'login', i || '@example.org', x'00', %d FROM n RETURNING 1`, n, s.time().Unix()))
	}
	fill(497)
	s.browser().ask("last@example.org")
	res := s.browser().send("POST", "/api/login", `{"email":"more@example.org"}`)
	res.wantError(t, 429, "too_many_mails")
	if !strings.Contains(res.body, "today") {
		t.Errorf("message %s", res.body)
	}
}

// The role passes on, so nothing stays open that nobody could mark.
func TestTheNextOwnerMarksPaymentsToGuests(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	// Baani wins against all
	c := omar.offer(omar.create(rain), `{"stakes":"eur","own":{"probabilities":[0,10000],"maxBet":600},`+
		`"guests":[{"name":"Baani","probabilities":[10000,0],"maxBet":600}],"invitations":[`+byLink("Devi")+`,`+byLink("Chau")+`]}`)
	devi.join(token(c, 0), `"probabilities":[0,10000],"maxBet":600`).claim(t)
	chau.join(token(c, 1), `"probabilities":[0,10000],"maxBet":600`).claim(t)
	c = s.agree(omar.get(c), 0, omar, devi, chau)
	omar.deleteAccount("omar")
	if got, want := between(devi.openPayments().ForOthers), "? Baani 200, chau Baani 200"; got != want {
		t.Errorf("payments of others %q, want %q", got, want)
	}
	for i := range c.Settlements {
		chau.received(c, i).wantError(t, 403, "not_allowed")
		c = devi.received(c, i).claim(t)
	}
	if got := devi.openPayments(); len(got.Payments)+len(got.ForOthers) != 0 {
		t.Errorf("still open: %+v", got)
	}
}

// Whoever has said nothing during the dispute has two days from a new reminder on.
func TestADisputeThatEndsWithTheAccountLeavesTimeToAnswer(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	s.pass(5*day + time.Hour) // all are reminded
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	s.pass(24 * day)
	devi.deleteAccount("devi")
	s.wantOpen(t, chau.get(c))
	s.mails = nil
	s.hourly()
	if len(s.mails) != 1 || s.mails[0].To != "chau@example.org" {
		t.Errorf("mails %v, want a new reminder to chau", s.mails)
	}
	s.wait(2*day - time.Hour)
	s.hourly()
	s.wantOpen(t, chau.get(c))
	s.wait(time.Hour)
	s.hourly()
	wantDecided(t, chau.get(c), 0)
}

// Whoever has left can still be the only one who is there.
func TestTheOwnerDeletesTheAccountAfterAllOthersHaveLeft(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerWithBaani(omar, devi)
	devi.leave(c).claim(t)
	omar.deleteAccount("omar")
	c = devi.get(c)
	if !c.May.Edit || !c.May.SetResult || len(c.Participants) != 3 {
		t.Errorf("%+v", c)
	}
	devi.setResult(c, 0)
	if askAgain := devi.get(c).AskAgain; len(askAgain) != 1 || askAgain[0] != s.idOf(c, "Baani") {
		t.Errorf("ask again %v", askAgain)
	}
}

// Only the limit of one mail a day about a wager needs these times.
func TestTheTimesOfMailsAboutAWagerStayForADay(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	want := func(when, times string) {
		t.Helper()
		if got := s.query(`SELECT count(round_mail_at), count(result_mail_at) FROM participants`)[0]; got != times {
			t.Errorf("%s: %s times, want %s", when, got, times)
		}
	}
	cleanUp := func() {
		t.Helper()
		if err := s.invitationMails.CleanUp(t.Context(), s.time().Add(-time.Second), s.time()); err != nil {
			t.Fatal(err)
		}
	}
	mails := func() {
		t.Helper()
		c = omar.nextRound(omar.get(c), secondBet, "").claim(t)
		s.wantPosted("devi")
		c = omar.propose(c, s.happened(c, 0)).claim(t)
		s.hourly()
		want("mails sent", "1 1")
	}
	mails()
	s.wait(day - time.Minute)
	cleanUp()
	want("within the day", "1 1")
	s.wait(2 * time.Minute)
	cleanUp()
	want("after a day", "0 0")

	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/rounds/2?version=%d", c.ID, omar.get(c).Version), "").claim(t)
	mails()
	s.wait(-3 * day) // a wrong clock has sent them
	cleanUp()
	want("from the future", "0 0")

	s.wait(5 * day)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, omar.get(c).Proposals[0].ID), "").claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/rounds/2?version=%d", c.ID, omar.get(c).Version), "").claim(t)
	mails()
	devi.deleteAccount("devi")
	want("without the account", "0 0")
}
