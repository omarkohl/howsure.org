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

// with adds fields to a JSON object.
func with(body, fields string) string {
	return strings.Replace(strings.TrimSuffix(body, "}")+","+fields+"}", "{,", "{", 1)
}

// changesOf has one request for each kind of change that can wait for a connection.
func changesOf(c claims.View) map[string][3]string {
	path := "/api/claims/" + c.ID
	return map[string][3]string{
		"numbers": {"POST", path + "/entries", `{"probabilities":[6000,4000]}`},
		"edit":    {"PATCH", path, `{"text":"It snows"}`},
		"bet":     {"POST", path + "/rounds", bet},
		"result":  {"PUT", path + "/result", fmt.Sprintf(`{"outcome":%d,%s}`, c.Outcomes[0].ID, today)},
	}
}

func TestAChangeOfAnOldVersionIsRefused(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	for kind := range changesOf(claims.View{ID: "", Outcomes: b.create(rain).Outcomes}) {
		c := b.create(rain)
		if c.Version != 1 {
			t.Errorf("a new claim has version %d", c.Version)
		}
		second := b.send("PATCH", "/api/claims/"+c.ID, `{"details":"In Berlin"}`).claim(t)
		if second.Version != 2 {
			t.Errorf("version %d after a change", second.Version)
		}
		r := changesOf(c)[kind]
		b.send(r[0], r[1], with(r[2], `"version":1`)).wantError(t, 409, "conflict")
		if now := b.send("GET", "/api/claims/"+c.ID, "").claim(t); now.Version != 2 {
			t.Errorf("%s: version %d after a refusal", kind, now.Version)
		}
		if after := b.send(r[0], r[1], with(r[2], `"version":2`)).claim(t); after.Version != 3 {
			t.Errorf("%s: version %d", kind, after.Version)
		}
	}
}

// If the answer is lost, the browser sends the change again, with the old version.
func TestAChangeIsNotMadeTwice(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	for kind := range changesOf(claims.View{Outcomes: b.create(rain).Outcomes}) {
		c := b.create(rain)
		r := changesOf(c)[kind]
		body := with(r[2], `"version":1,"key":"abc"`)
		first := b.send(r[0], r[1], body)
		first.claim(t)
		s.wait(time.Minute)
		b.send(r[0], r[1], body).want(t, 200, first.body)

		// The same key for another claim is another change
		other := changesOf(b.create(rain))[kind]
		if after := b.send(other[0], other[1], with(other[2], `"version":1,"key":"abc"`)).claim(t); after.Version != 2 {
			t.Errorf("%s: %+v", kind, after)
		}
	}
}

func TestDeletingRaisesTheVersionToo(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	path := "/api/claims/" + c.ID
	b.send("POST", path+"/entries", `{"probabilities":[6000,4000]}`)
	if c = b.send("DELETE", fmt.Sprintf("%s/entries/%d", path, c.Entries[0].ID), "").claim(t); c.Version != 3 {
		t.Errorf("version %d without the entry", c.Version)
	}
	b.setResult(c, 0)
	if c = b.send("DELETE", path+"/result", "").claim(t); c.Version != 5 {
		t.Errorf("version %d without the result", c.Version)
	}
}

func TestAChangeThatHasWaitedHasTwoTimes(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	const now, made = 1_800_000_000, 1_800_000_000 - 7200
	is := func(what string, at, madeAt *int64) {
		t.Helper()
		if at == nil || *at != now || madeAt == nil || *madeAt != made {
			t.Errorf("%s: received %v, made %v", what, at, madeAt)
		}
	}
	const waited = `"waited":7200`
	c := b.create(with(rain, waited))
	is("claim", &c.CreatedAt, c.Entries[0].MadeAt)
	for _, kind := range []string{"numbers", "edit", "bet", "result"} {
		r := changesOf(c)[kind]
		c = b.send(r[0], r[1], with(r[2], waited)).claim(t)
	}
	for _, e := range c.Entries {
		is("entry", &e.CreatedAt, e.MadeAt)
	}
	is("edit", c.EditedAt, c.EditedMadeAt)
	is("result", &c.Result.SetAt, c.Result.MadeAt)
	// The result was known at the same moment, so no number counts
	if c.Result.KnownAt != made || c.Score != nil {
		t.Errorf("known at %d, score %v", c.Result.KnownAt, c.Score)
	}

	wager := b.send("POST", "/api/wagers", with(calculated, waited+`,"expectedOn":"2027-02-28"`)).claim(t)
	is("wager", &wager.CreatedAt, wager.Entries[0].MadeAt)
	if wager.ExpectedOn == nil || *wager.ExpectedOn != "2027-02-28" {
		t.Errorf("expected on %v", wager.ExpectedOn)
	}

	exported := b.send("GET", "/api/me/export", "").body
	if n := strings.Count(exported, `"madeAt":"2027-01-15T06:00:00Z"`); n < 7 {
		t.Errorf("%d times in the export: %s", n, exported)
	}
	b.send("POST", "/api/claims", with(rain, `"waited":-1`)).wantInvalid(t, "in the future")
	b.send("POST", "/api/claims", with(rain, `"waited":99999999999999`)).wantInvalid(t, "too long")
}

// What counts is when the user made the numbers, not when the server got them.
func TestNumbersThatHaveWaitedCountFromWhenTheyWereMade(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain) // 70%
	path := "/api/claims/" + c.ID
	s.wait(3 * time.Hour)
	b.send("POST", path+"/entries", `{"probabilities":[9000,1000]}`)
	s.wait(time.Hour)
	c = b.send("POST", path+"/entries", `{"probabilities":[6000,4000],"waited":7200}`).claim(t)
	var said []int64
	for _, e := range c.Entries {
		said = append(said, e.Probabilities[0])
	}
	if !slices.Equal(said, []int64{7000, 6000, 9000}) {
		t.Errorf("order %v", said)
	}
	list := b.send("GET", "/api/claims?kind=predictions", "").body
	if !strings.Contains(list, `"probabilities":[9000,1000]`) || !strings.Contains(list, `"updatedAt":1800010800`) {
		t.Errorf("the last numbers are not those that were made last: %s", list)
	}

	b.setResult(c, 0)
	c = b.send("GET", path, "").claim(t)
	// 2 hours with 70%, then 1 hour with 60% and 1 hour with 90%
	const want = (2*0.18 + 0.32 + 0.02) / 4
	if c.Score == nil || math.Abs(*c.Score-want) > 1e-9 {
		t.Errorf("score %v, want %v", c.Score, want)
	}
	if list := b.send("GET", "/api/claims?kind=predictions", "").body; !strings.Contains(list, `"score":0.175`) {
		t.Errorf("another score in the list: %s", list)
	}
}

func TestAWagerWithAResultThatHasWaitedGivesNoScore(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	body := with(calculated, `"waited":7200,"result":{"outcome":0,"knownOn":"2027-01-15"}`)
	c := b.send("POST", "/api/wagers", body).claim(t)
	if c.Result == nil || c.Result.KnownAt != 1_800_000_000-7200 || c.Score != nil {
		t.Errorf("%+v, score %v", c.Result, c.Score)
	}
}

// A result that was set offline yesterday, "known since today".
func TestAResultFromYesterdayThatHasWaited(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	s.wait(50 * time.Hour)
	body := fmt.Sprintf(`{"outcome":%d,%s}`, c.Outcomes[0].ID, today)
	path := "/api/claims/" + c.ID + "/result"
	b.send("PUT", path, body).wantInvalid(t, "its end is missing")
	c = b.send("PUT", path, with(body, `"waited":176400`)).claim(t)
	if c.Result.KnownAt != 1_800_000_000+3600 || c.Score == nil {
		t.Errorf("%+v, score %v", c.Result, c.Score)
	}
}
