package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
)

func (b *browser) tasks() claims.Tasks {
	b.t.Helper()
	res := b.send("GET", "/api/tasks", "")
	var tasks claims.Tasks
	if err := json.Unmarshal([]byte(res.body), &tasks); err != nil || res.status != 200 {
		b.t.Fatalf("%d %s", res.status, res.body)
	}
	return tasks
}

// expect makes a prediction whose result is expected on a day.
func (b *browser) expect(text, day string) claims.View {
	b.t.Helper()
	return b.create(fmt.Sprintf(
		`{"text":%q,"expectedOn":%q,"outcomes":["Yes","No"],"probabilities":[7000,3000]}`, text, day))
}

func TestTasksAreTheResultsExpectedByNowAndAFewMore(t *testing.T) {
	s := newSite(t) // it is 2027-01-15, 08:00 UTC
	b := s.user("omar")
	b.send("GET", "/api/tasks", "").want(t, 200, `{"invitations":[],"groupInvitations":[],"notices":[],"rounds":[],"proposals":[],"results":[],"latest":[],"payments":{"toGet":0,"toPay":0,"forOthers":0},"hasClaims":false}`)
	b.create(rain)
	if tasks := b.tasks(); len(tasks.Results) != 0 || len(tasks.Latest) != 1 || !tasks.HasClaims {
		t.Errorf("%+v", tasks)
	}

	b.expect("in a year", "2028-01-15")
	b.expect("tomorrow", "2027-01-16")
	b.offer(b.expect("today", "2027-01-15"), bet)
	b.expect("in three days", "2027-01-18")
	b.expect("long ago", "2026-01-15")
	b.expect("in two days", "2027-01-17")
	b.setResult(b.expect("known", "2027-01-14"), 0)
	s.user("devi").expect("somebody else's", "2027-01-14")

	texts := func() (texts []string) {
		t.Helper()
		for _, r := range b.tasks().Results {
			texts = append(texts, r.Text)
		}
		return texts
	}
	want := []string{"long ago", "today", "tomorrow", "in two days", "in three days"}
	if got := texts(); !slices.Equal(got, want) {
		t.Errorf("got %q, want %q", got, want)
	}
	if wager := b.tasks().Results[1]; wager.Stakes == nil || len(wager.Others) == 0 {
		t.Errorf("not as in the list of wagers: %+v", wager)
	}
	s.wait(2 * time.Hour) // the next day has begun on the first islands
	if got := texts(); !slices.Equal(got, append(want, "in a year")) {
		t.Errorf("got %q", got)
	}
	s.browser().send("GET", "/api/tasks", "").wantError(t, 401, "not_logged_in")
}

func TestTheLatestClaimsAreTheOtherOpenOnes(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	made := map[string]claims.View{}
	for _, text := range []string{"1", "2", "3", "4", "5", "6", "7"} {
		made[text] = b.create(fmt.Sprintf(`{"text":%q,"outcomes":["Yes","No"],"probabilities":[7000,3000]}`, text))
		s.wait(time.Minute)
	}
	b.expect("is a result already", "2027-01-15")
	want := func(want ...string) {
		t.Helper()
		var got []string
		for _, c := range b.tasks().Latest {
			got = append(got, c.Text)
		}
		if !slices.Equal(got, want) {
			t.Errorf("got %q, want %q", got, want)
		}
	}
	want("7", "6", "5", "4", "3")
	b.offer(made["2"], bet) // new numbers, so it is on the mind of the user again
	b.setResult(made["6"], 0)
	want("2", "7", "5", "4", "3")
}

func (s *site) reminders() *reminders.Reminders {
	return reminders.New(s.store, s, s.url, s.time)
}

func TestTheLinkInAReminderNeedsNoLogin(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.expect("A secret plan", "2027-01-16")
	s.wait(28 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	_, token, found := strings.Cut(s.lastText("omar@example.org"), "/reminders#")
	if !found {
		t.Fatal("no link")
	}
	body := fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(token))
	stranger := s.browser()
	stranger.send("POST", "/api/reminders/off", `{"token":"unknown"}`).wantError(t, 410, "link_over")
	if !b.me().RemindResult {
		t.Error("off already")
	}
	stranger.send("POST", "/api/reminders/off", body).want(t, 204, "")
	if b.me().RemindResult {
		t.Error("still on")
	}

	// The export tells of the mail, without the secret in the link
	export := b.send("GET", "/api/me/export", "").body
	if !strings.Contains(export, `"reminders":[{"expectedOn":"2027-01-16","sentAt":"2027-01-16T12:00:00Z"}]`) ||
		strings.Contains(export, token) {
		t.Errorf("export: %s", export)
	}
}

func TestCleanUp(t *testing.T) {
	s := newSite(t)
	phone, tablet := s.user("omar"), s.browser()
	tablet.logIn("omar@example.org")
	s.wait(24*time.Hour - time.Second)
	cleanUp := func(confirmations, sessions string) {
		t.Helper()
		if err := s.auth.CleanUp(t.Context(), s.time(), s.time()); err != nil {
			t.Fatal(err)
		}
		got := s.query(`SELECT (SELECT count(*) FROM confirmations), (SELECT count(*) FROM sessions)`)[0]
		if want := confirmations + " " + sessions; got != want {
			t.Errorf("%s confirmations and sessions, want %s", got, want)
		}
	}
	cleanUp("2", "2") // the mails of a day count for the limits
	s.wait(time.Second)
	cleanUp("0", "2")
	s.wait(60 * 24 * time.Hour)
	phone.me()
	s.wait(29*24*time.Hour - time.Second)
	cleanUp("0", "2")
	s.wait(time.Second)
	cleanUp("0", "1")
	if phone.me().Email != "omar@example.org" {
		t.Error("logged out on the phone")
	}
	tablet.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
}

// The clock of a server can be wrong for a while: what it wrote then must not stay for years.
func TestCleanUpOfTheFuture(t *testing.T) {
	s := newSite(t)
	s.user("omar").expect("A secret plan", "2028-01-14")
	const year = 365 * 24 * time.Hour
	s.wait(year)
	s.browser().logIn("omar@example.org")
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	s.wait(-year)
	rows := func() string {
		return s.query(`SELECT (SELECT count(*) FROM confirmations), (SELECT count(*) FROM sessions),
			(SELECT count(*) FROM reminders)`)[0]
	}
	run := func(earlier, later time.Duration) {
		t.Helper()
		now := s.time()
		if err := errors.Join(
			s.auth.CleanUp(t.Context(), now.Add(earlier), now.Add(later)),
			s.reminders().CleanUp(t.Context(), now.Add(earlier), now.Add(later)),
		); err != nil {
			t.Fatal(err)
		}
	}
	before := rows()
	run(0, year)
	run(-year, year)
	if got := rows(); got != before || got != "2 2 1" {
		t.Errorf("confirmations, sessions and reminders: %s, before %s", got, before)
	}
	run(-year, 0)
	if got := rows(); got != "1 2 0" {
		t.Errorf("confirmations, sessions and reminders: %s, want those of today and all sessions", got)
	}
}

// Whoever used the site while its clock was wrong stays logged in, but not for longer than others.
func TestSessionsAndAWrongClock(t *testing.T) {
	for _, wrong := range []time.Duration{80 * 24 * time.Hour, -365 * 24 * time.Hour} {
		s := newSite(t)
		b := s.user("omar")
		cleanUp := func() {
			t.Helper()
			if err := s.auth.CleanUp(t.Context(), s.time().Add(-time.Hour), s.time()); err != nil {
				t.Fatal(err)
			}
		}
		s.wait(wrong)
		b.me()
		s.wait(-wrong)
		b.me()
		cleanUp()
		b.me()
		s.wait(90*24*time.Hour - time.Second)
		cleanUp()
		if got := s.query(`SELECT count(*) FROM sessions`)[0]; got != "1" {
			t.Errorf("%v: %s sessions before the end of the 90 days", wrong, got)
		}
		s.wait(time.Hour + time.Second)
		cleanUp()
		if got := s.query(`SELECT count(*) FROM sessions`)[0]; got != "0" {
			t.Errorf("%v: %s sessions after 90 days without a visit", wrong, got)
		}
	}
}

func TestTasksWithoutAUsername(t *testing.T) {
	b := newSite(t).browser()
	b.logIn("new@example.org")
	b.send("GET", "/api/tasks", "").wantError(t, 409, "username_missing")
}

// A deleted account takes its reminders along, a deleted claim leaves them for the limits.
func TestDeletedAccountsLeaveNoReminders(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.expect("A secret plan", "2027-01-16")
	b.expect("Another one", "2027-01-16")
	s.wait(28 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	b.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	if rows := s.query(`SELECT expected_on FROM reminders`); len(rows) != 2 {
		t.Errorf("reminders %q", rows)
	}
	b.confirm("deletion", b.askFor("/api/me/deletion", ""), s.codeFor("omar@example.org")).want(t, 204, "")
	if rows := s.query(`SELECT * FROM reminders`); len(rows) != 0 {
		t.Errorf("reminders %q", rows)
	}
}

func TestAFailedReminderIsNotInTheExport(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.expect("A secret plan", "2027-01-16")
	s.wait(28 * time.Hour)
	s.mailError = errors.New("down")
	if err := s.reminders().SendDue(t.Context()); err == nil {
		t.Error("no error")
	}
	if export := b.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"reminders":[]`) {
		t.Errorf("export: %s", export)
	}
}
