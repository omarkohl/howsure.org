package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

func (b *browser) copyWith(c claims.View, key string) response {
	b.t.Helper()
	return b.send("POST", "/api/claims/"+c.ID+"/copy", fmt.Sprintf(`{"key":%q}`, key))
}

// copy returns the new claim.
func (b *browser) copy(c claims.View) claims.View {
	b.t.Helper()
	return b.copyAgain(c, "copy of "+c.ID)
}

// copyAgain is for after the first copy is deleted.
func (b *browser) copyAgain(c claims.View, key string) claims.View {
	b.t.Helper()
	var made copied
	res := b.copyWith(c, key)
	if err := json.Unmarshal([]byte(res.body), &made); err != nil || res.status != 200 || made.ID == c.ID {
		b.t.Fatalf("no copy: %d %s", res.status, res.body)
	}
	return b.get(claims.View{ID: made.ID})
}

func (b *browser) say(c claims.View, yes int) response {
	b.t.Helper()
	return b.send("POST", "/api/claims/"+c.ID+"/entries", fmt.Sprintf(`{"probabilities":[%d,%d]}`, yes, 10_000-yes))
}

// said has the first number and the round of each entry of the user, the oldest first.
func (b *browser) said(c claims.View) string {
	b.t.Helper()
	c = b.get(c)
	var all []string
	for _, e := range c.Entries {
		for _, p := range c.Participants {
			if p.ID != e.Participant || p.Kind != "you" {
				continue
			}
			text := fmt.Sprint(e.Probabilities[0])
			if e.Round != nil {
				text += fmt.Sprintf(" in %d", *e.Round)
			}
			all = append(all, text)
		}
	}
	return strings.Join(all, ", ")
}

func (b *browser) wantSaid(t *testing.T, c claims.View, want string) {
	t.Helper()
	if got := b.said(c); got != want {
		t.Errorf("the log has %q, want %q", got, want)
	}
}

func TestACopyTakesTheLogAlong(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.send("POST", "/api/claims",
		`{"text":"It rains","details":"In Berlin","expectedOn":"2027-02-28","outcomes":["Yes","No"],"probabilities":[7000,3000],"note":"Clouds"}`).claim(t)
	s.wait(time.Hour)
	c = omar.offer(c, roundWith("", byLink("Devi")))
	s.wait(time.Hour)
	devi.join(token(c, 0), devisBet).claim(t)
	s.wait(time.Hour)
	omar.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[6000,4000],"waited":600,"note":"Sun"}`).claim(t)
	devi.say(c, 5500).claim(t)
	c = omar.get(c)
	before, others := c, devi.send("GET", "/api/claims/"+c.ID, "").body
	if !c.May.Copy || c.LogMovedTo != nil || c.CopyOf != nil {
		t.Errorf("may %+v, %v, %v", c.May, c.LogMovedTo, c.CopyOf)
	}
	eve.copyWith(c, "k").wantError(t, 404, "not_found")
	s.wait(time.Hour)

	made := omar.copy(c)
	if made.Text != "It rains" || made.Details != "In Berlin" || *made.ExpectedOn != "2027-02-28" || made.Stakes != nil ||
		len(made.Participants) != 1 || len(made.Rounds) != 0 || *made.CopyOf != c.ID || made.LogMovedTo != nil ||
		!made.May.Delete || !made.May.SetResult || made.May.Copy || *made.CreatedAt != s.now.Unix() {
		t.Errorf("copy %+v", made)
	}
	// With notes and both times
	var got, want []string
	for _, e := range made.Entries {
		got = append(got, fmt.Sprint(e.Probabilities, e.Note, e.CreatedAt, e.MadeAt == nil))
	}
	for _, e := range before.Entries {
		if e.Participant == before.Participants[0].ID {
			want = append(want, fmt.Sprint(e.Probabilities, e.Note, e.CreatedAt, e.MadeAt == nil))
		}
	}
	if len(want) != 3 || strings.Join(got, "\n") != strings.Join(want, "\n") {
		t.Errorf("entries %v\nwant %v", got, want)
	}
	devi.send("GET", "/api/claims/"+made.ID, "").wantError(t, 404, "not_found")

	// The original has the bet only, and nobody else notices anything
	omar.wantSaid(t, c, "8123 in 1")
	c = omar.get(c)
	if *c.LogMovedTo != made.ID || c.May.AddEntry || c.May.Copy || !c.May.ProposeRound || !c.May.ProposeResult {
		t.Errorf("original %+v", c)
	}
	if devi.send("GET", "/api/claims/"+c.ID, "").body != others {
		t.Error("devi sees a difference")
	}
	omar.say(c, 1000).wantError(t, 409, "log_moved")
	devi.say(c, 5000).claim(t)

	// Once only, also if the answer was lost
	if again := omar.copy(c); again.ID != made.ID {
		t.Error("two copies")
	}
	omar.copyWith(c, "another").wantError(t, 409, "log_moved")
	if n := len(omar.list("predictions", "open")); n != 1 {
		t.Errorf("%d predictions", n)
	}
	// Devi has a copy of her own
	devis := devi.copy(c)
	devi.wantSaid(t, devis, "3456, 5500, 5000")
	if *omar.get(c).LogMovedTo != made.ID {
		t.Error("the copy of omar is gone")
	}
}

func TestNothingToCopy(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	alone := omar.create(rain)
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau")))
	devi.join(token(c, 0), devisBet).claim(t)
	for _, res := range []response{omar.copyWith(alone, "a"), omar.copyWith(c, "b"), devi.copyWith(c, "c")} {
		res.wantError(t, 403, "not_allowed")
	}
	finished := omar.setResult(omar.offer(omar.create(rain), roundWith(baani)), 0)
	omar.copyWith(finished, "e").wantError(t, 409, "has_result")
	// Somebody who only waits for a later round
	wager := s.wagerOf(omar, devi)
	wager = omar.nextRound(wager, secondBet, "", byLink("Chau")).claim(t)
	chau.join(token(wager, 0), chausBet).claim(t)
	chau.copyWith(wager, "d").wantError(t, 403, "not_allowed")
}

func TestOnlyTheCopyCounts(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	s.wait(time.Hour)
	omar.say(c, 9000).claim(t)
	made := omar.copy(c)
	s.wait(time.Hour)
	c = s.agree(c, 0, omar, devi)
	if c.Score != nil || len(c.Settlements) != 1 || c.Rounds[0].Participants[0].Brier == nil || devi.get(c).Score == nil {
		t.Errorf("original %+v", c)
	}
	// What omar has won is there, but no number
	stats := omar.stats()
	if len(stats.Claims) != 1 || *stats.Claims[0].Payout <= 0 || stats.Claims[0].Score != nil || len(stats.Claims[0].Numbers) != 0 {
		t.Errorf("stats %+v", stats)
	}
	if w := omar.list("wagers", "finished")[0]; w.Score != nil || *w.Payout <= 0 {
		t.Errorf("in the list %+v", w)
	}

	made = omar.setResult(made, 1) // another one than all together have agreed on
	stats = omar.stats()
	if len(stats.Claims) != 2 || made.Score == nil {
		t.Fatalf("stats %+v", stats)
	}
	for _, f := range stats.Claims {
		if f.ID == made.ID && (len(f.Numbers) != 3 || f.Payout != nil || *f.Score != *made.Score) ||
			f.ID == c.ID && (len(f.Numbers) != 0 || f.Payout == nil) {
			t.Errorf("finished %+v", f)
		}
	}
	if len(devi.stats().Claims[0].Numbers) == 0 {
		t.Error("devi has no numbers")
	}
}

// What omar enters for a round is hidden until it starts, but it is part of what he thinks.
func TestLaterRoundsReachTheCopy(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	s.wait(time.Hour)
	omar.nextRound(c, secondBet, "").claim(t)
	made := omar.copy(c)
	omar.wantSaid(t, made, "7000, 8123")
	omar.wantSaid(t, c, "8123 in 1, 2222 in 2")
	devis := devi.copy(c) // who has not answered
	s.wait(time.Hour)
	devi.answer(c, own(devisSecond)).claim(t)
	omar.wantSaid(t, made, "7000, 8123")
	chau.decline(c).claim(t)
	omar.wantSaid(t, made, "7000, 8123, 2222")
	devi.wantSaid(t, devis, "3456, 4141")
	omar.wantSaid(t, c, "8123 in 1, 2222 in 2")
	version := omar.get(made).Version

	// One that never starts: the numbers become private, so they belong into the copy
	s.wait(time.Hour)
	c = omar.nextRound(c, `"probabilities":[1111,8889],"maxBet":100`, "").claim(t)
	omar.withdraw(c).claim(t)
	omar.wantSaid(t, made, "7000, 8123, 2222, 1111")
	omar.wantSaid(t, c, "8123 in 1, 2222 in 2")
	if omar.get(made).Version == version {
		t.Error("an open form does not notice it")
	}

	// Whoever declines after an answer keeps the numbers too
	s.wait(time.Hour)
	c = omar.nextRound(omar.get(c), secondBet, "").claim(t)
	devi.answer(c, `{"own":{"probabilities":[4444,5556],"maxBet":100}}`).claim(t)
	devi.decline(c).claim(t)
	devi.wantSaid(t, devis, "3456, 4141, 4444")
	chau.answer(c, own(chausBet)).claim(t)
	omar.wantSaid(t, made, "7000, 8123, 2222, 1111, 2222")

	// Not under other names, and not after the result
	s.wait(time.Hour)
	labels := func(yes, no string) string {
		return fmt.Sprintf(`{"outcomes":[{"id":%d,"label":%q},{"id":%d,"label":%q}]}`, made.Outcomes[0].ID, yes, made.Outcomes[1].ID, no)
	}
	omar.send("PATCH", "/api/claims/"+made.ID, labels("No", "Yes")).claim(t)
	devi.setResult(devis, 0)
	c = omar.nextRound(omar.get(c), secondBet, "").claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	chau.decline(c).claim(t)
	omar.wantSaid(t, made, "7000, 8123, 2222, 1111, 2222")
	devi.wantSaid(t, devis, "3456, 4141, 4444")
}

func TestACopyOfACopy(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	first := s.wagerOf(omar, devi)
	second := omar.copy(first)
	omar.copyWith(second, "too early").wantError(t, 403, "not_allowed") // it would be empty then
	s.wait(time.Hour)
	second = omar.offer(second, bet) // with a guest
	third := omar.copy(second)
	omar.wantSaid(t, third, "7000, 8123, 8000")
	if *omar.get(first).LogMovedTo != second.ID || *omar.get(second).LogMovedTo != third.ID || *third.CopyOf != second.ID {
		t.Error("the ways between them")
	}
	s.wait(time.Hour)
	c := omar.nextRound(first, secondBet, "").claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	omar.wantSaid(t, third, "7000, 8123, 8000, 2222")
	omar.wantSaid(t, second, "8000 in 1")

	// Without the one between them, nothing counts twice
	omar.send("DELETE", "/api/claims/"+second.ID, "").want(t, 204, "")
	if got := omar.get(first); *got.LogMovedTo != third.ID || *omar.get(third).CopyOf != first.ID {
		t.Errorf("first %+v", got)
	}
}

func TestDeletingACopyGivesTheLogBack(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.create(rain)
	s.wait(time.Hour)
	c = omar.offer(c, roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	s.wait(time.Hour)
	omar.say(c, 6000).claim(t)
	s.wait(time.Hour)
	made := omar.copy(c)
	s.wait(time.Hour)
	omar.say(made, 5000).claim(t)
	c = s.agree(c, 0, omar, devi)
	if c.Score != nil {
		t.Error("a score without a log")
	}
	version := c.Version
	omar.send("DELETE", "/api/claims/"+made.ID, "").want(t, 204, "")
	omar.wantSaid(t, c, "7000, 8123 in 1, 6000")
	if c = omar.get(c); c.LogMovedTo != nil || c.Score == nil || c.Version == version {
		t.Errorf("after that %+v", c)
	}
}

// What omar has entered in the original while there was a copy was not entered in the copy.
func TestDeletingACopyLosesOnlyWhatWasEnteredThere(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	remove := func(c claims.View) {
		t.Helper()
		omar.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	}
	first := s.wagerOf(omar, devi)
	s.wait(time.Hour)
	second := omar.copy(first)
	s.wait(time.Hour)
	omar.withdraw(omar.nextRound(first, secondBet, "").claim(t)).claim(t)
	omar.say(second, 5000).claim(t)
	omar.wantSaid(t, second, "7000, 8123, 2222, 5000")
	remove(second)
	omar.wantSaid(t, first, "7000, 8123 in 1, 2222")

	// Through two copies and back, one after the other
	s.wait(time.Hour)
	second = omar.copyAgain(first, "2")
	s.wait(time.Hour)
	second = omar.offer(second, bet)
	s.wait(time.Hour)
	third := omar.copy(second)
	s.wait(time.Hour)
	omar.withdraw(omar.nextRound(omar.get(first), `"probabilities":[1111,8889],"maxBet":100`, "").claim(t)).claim(t)
	s.wait(time.Hour)
	c := omar.nextRound(omar.get(first), `"probabilities":[3333,6667],"maxBet":100`, "").claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	omar.say(third, 4000).claim(t)
	omar.wantSaid(t, third, "7000, 8123, 2222, 8000, 1111, 3333, 4000")
	remove(third)
	omar.wantSaid(t, second, "7000, 8123, 2222, 8000 in 1, 1111, 3333")
	remove(second)
	omar.wantSaid(t, first, "7000, 8123 in 1, 2222, 1111, 3333 in 2")
}

// The last of several numbers of one second counts, so they must not change places.
func TestTheOrderWithinASecondStays(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	omar.say(c, 6000).claim(t)
	made := omar.copy(c)
	omar.wantSaid(t, made, "7000, 8123, 6000")
	omar.send("DELETE", "/api/claims/"+made.ID, "").want(t, 204, "")
	omar.wantSaid(t, c, "7000, 8123 in 1, 6000")
}

// The log belongs to omar, also in the copy that has become a wager.
func TestTheOthersInACopyDoNotSeeWhereItComesFrom(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.wagerOf(omar, devi)
	made := omar.copy(c)
	made = omar.offer(made, roundWith("", byLink("Eve")))
	eve.join(token(made, 0), evesBet).claim(t)
	for name, b := range map[string]*browser{"devi": devi, "eve": eve} {
		for _, id := range []string{c.ID, made.ID} {
			if res := b.send("GET", "/api/claims/"+id, ""); res.status == 200 &&
				strings.Contains(res.body, map[string]string{c.ID: made.ID, made.ID: c.ID}[id]) {
				t.Errorf("%s sees both: %s", name, res.body)
			}
		}
	}
	if omar.get(made).CopyOf == nil {
		t.Error("omar does not see it")
	}

	omar.deleteAccount("omar")
	if rows := s.query(`SELECT id FROM participants WHERE log_moved_to IS NOT NULL`); len(rows) != 0 {
		t.Errorf("still linked: %v", rows)
	}
	if devi.get(c).LogMovedTo != nil || eve.get(made).CopyOf != nil {
		t.Error("somebody else sees it")
	}
}
