package api

import (
	"fmt"
	"math"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// The clock of the tests starts on 2027-01-15 at 08:00 UTC.
const (
	testNow   = 1_800_000_000
	halfAYear = testNow - 180*24*60*60
	// endOfDecember is the end of 2026-12-31 in UTC.
	endOfDecember = 1_798_761_600
)

func dated(body string, at int64) string { return with(body, fmt.Sprintf(`"madeAt":%d`, at)) }

func TestAPredictionFromAPieceOfPaper(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(dated(rain, halfAYear)) // 70%
	if e := c.Entries[0]; *c.CreatedAt != testNow || e.CreatedAt != testNow || e.MadeAt == nil || *e.MadeAt != halfAYear {
		t.Errorf("created %d, entry %+v", *c.CreatedAt, e)
	}

	// Older and newer numbers can follow in any order
	path := "/api/claims/" + c.ID
	c = b.send("POST", path+"/entries", `{"probabilities":[9000,1000]}`).claim(t)
	c = b.send("POST", path+"/entries", dated(`{"probabilities":[6000,4000]}`, halfAYear+24*60*60)).claim(t)
	c = b.send("POST", path+"/entries", dated(`{"probabilities":[5000,5000]}`, halfAYear-24*60*60)).claim(t)
	var said []int64
	for _, e := range c.Entries {
		said = append(said, e.Probabilities[0])
	}
	if !slices.Equal(said, []int64{5000, 7000, 6000, 9000}) {
		t.Errorf("order %v", said)
	}

	body := fmt.Sprintf(`{"outcome":%d,"knownOn":"2026-12-31","knownAt":%d}`, c.Outcomes[0].ID, endOfDecember)
	c = b.send("PUT", path+"/result", body).claim(t)
	const day = 24 * 60 * 60
	whole := float64(endOfDecember - (halfAYear - day))
	want := (day*0.5 + day*0.18 + (whole-2*day)*0.32) / whole // the last number came after the result
	if c.Score == nil || math.Abs(*c.Score-want) > 1e-9 {
		t.Errorf("score %v, want %v", c.Score, want)
	}
	if c.Result.SetAt != testNow || c.Result.MadeAt != nil {
		t.Errorf("result %+v", c.Result)
	}
}

func TestWhatADateCannotBe(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	path := "/api/claims/" + b.create(rain).ID
	for _, r := range [][2]string{
		{"/api/claims", rain}, {"/api/wagers", calculated}, {path + "/entries", `{"probabilities":[6000,4000]}`},
		{path + "/rounds", roundWith(baani)},
	} {
		b.send("POST", r[0], dated(r[1], testNow+14*60*60+1)).wantInvalid(t, "in the future")
		b.send("POST", r[0], dated(r[1], -1)).wantInvalid(t, "before 1970")
	}
}

// It is only the way to the server, and nobody has to read about it.
func TestLessThanAMinuteIsNoWait(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	for body, isShown := range map[string]bool{
		// The clock of the device can be wrong
		dated(rain, testNow+1): false, dated(rain, testNow+14*60*60): false,
		dated(rain, testNow-59): false, dated(rain, testNow-60): true,
	} {
		if e := b.create(body).Entries[0]; (e.MadeAt != nil) != isShown {
			t.Errorf("%s: %+v", body, e)
		}
	}
}

// The own number can be old, but nobody has bet before all have answered.
func TestAnOldNumberInAWagerWithInvitations(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.create(rain)
	s.wait(time.Hour)
	c = omar.offer(c, dated(roundWith("", byLink("Devi")), halfAYear))
	devi.join(token(c, 0), devisBet).claim(t)
	c = omar.get(c)
	if at := c.Rounds[0].RevealedAt; at != s.time().Unix() {
		t.Errorf("the wager started at %d", at)
	}
	if !slices.ContainsFunc(c.Entries, func(e claims.Entry) bool { return e.MadeAt != nil && *e.MadeAt == halfAYear }) {
		t.Errorf("%+v", c.Entries)
	}
}

func TestAnOldWagerWithItsResult(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	body := with(calculated, fmt.Sprintf(`"madeAt":%d,"result":{"outcome":0,"knownOn":"2026-12-31","knownAt":%d}`, halfAYear, endOfDecember))
	c := b.send("POST", "/api/wagers", body).claim(t)
	for _, e := range c.Entries {
		if e.MadeAt == nil || *e.MadeAt != halfAYear || e.CreatedAt != testNow {
			t.Errorf("entry %+v", e)
		}
	}
	r := c.Rounds[0]
	if r.CreatedAt != testNow || r.RevealedAt != halfAYear || !r.Counts {
		t.Errorf("round %+v", r)
	}
	// Unlike without a date, the numbers are older than the result
	if c.Score == nil || c.Result.KnownOn != "2026-12-31" || c.Result.KnownAt != endOfDecember || c.Result.MadeAt != nil {
		t.Errorf("score %v, result %+v", c.Score, c.Result)
	}
	// Known since now, unless they say something else
	b.send("POST", "/api/wagers", strings.Replace(body, fmt.Sprintf(`,"knownAt":%d`, endOfDecember), "", 1)).
		wantInvalid(t, "its end is missing")
}

// Somebody takes the place of a guest in an old wager. What they agree to later is measured by the day of the wager.
func TestAnOldWagerOfAGuestWhoGetsAnAccount(t *testing.T) {
	s := newSite(t)
	omar, eve := s.user("omar"), s.user("eve")
	c := omar.create(dated(rain, halfAYear))
	c = omar.send("POST", "/api/claims/"+c.ID+"/rounds", dated(roundWith(baani), halfAYear)).claim(t)
	link := omar.guestLink("Baani")
	if res := eve.send("POST", "/api/guests/lookup", link); !strings.Contains(res.body, fmt.Sprintf(`"madeAt":%d`, halfAYear)) {
		t.Errorf("no day of the wager: %s", res.body)
	}
	eve.send("POST", "/api/guests/accept", link)

	c = omar.get(c)
	c = omar.propose(c, fmt.Sprintf(`{"kind":"result","result":{"outcome":%d,"knownOn":"2026-12-31","knownAt":%d}}`,
		c.Outcomes[0].ID, endOfDecember)).claim(t)
	c = eve.vote(c, c.Proposals[0].ID, true).claim(t)
	if c.Result == nil || !c.Rounds[0].Counts || c.Score == nil {
		t.Errorf("result %+v, round %+v, score %v", c.Result, c.Rounds[0], c.Score)
	}
}

// A ranking compares what a group has seen before the result, so nothing old can come in.
func TestAnOldPredictionIsInNoRanking(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(dated(rain, halfAYear))
	group := b.newGroup("Friends")
	b.share(c, group)
	s.wait(time.Hour)
	b.send("PUT", "/api/claims/"+c.ID+"/result",
		fmt.Sprintf(`{"outcome":%d,"knownOn":"2026-12-31","knownAt":%d}`, c.Outcomes[0].ID, endOfDecember)).claim(t)
	s.wantPredictions(t, group, "")
}
