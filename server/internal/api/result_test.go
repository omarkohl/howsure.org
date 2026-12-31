package api

import (
	"encoding/json"
	"fmt"
	"math"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// The clock of a site starts at 2027-01-15 08:00 UTC.
const today = `"knownOn":"2027-01-15"`

func (b *browser) setResult(c claims.View, outcome int) claims.View {
	b.t.Helper()
	day := b.site.time().UTC().Format(time.DateOnly)
	return b.send("PUT", "/api/claims/"+c.ID+"/result",
		fmt.Sprintf(`{"outcome":%d,"knownOn":%q}`, c.Outcomes[outcome].ID, day)).claim(b.t)
}

func wantScore(t *testing.T, got *float64, want float64) {
	t.Helper()
	if got == nil || math.Abs(*got-want) > 1e-9 {
		t.Errorf("score %v, want %v", got, want)
	}
}

func TestResult(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain) // 70% yes
	path := "/api/claims/" + c.ID
	s.wait(time.Hour)
	c = b.send("POST", path+"/entries", `{"probabilities":[10000,0]}`).claim(t)
	s.wait(time.Hour)

	c = b.setResult(c, 0)
	if r := c.Result; r == nil || *r.Outcome != c.Outcomes[0].ID || r.KnownOn != "2027-01-15" || r.KnownAt != 1_800_007_200 {
		t.Errorf("result %+v", r)
	}
	wantScore(t, c.Score, 0.18/2)
	if c.May != (claims.Rights{AddGuests: true, Edit: true, ChangeText: true, SetResult: true, Delete: true,
		ShareLog: true, ShareLogAnywhere: true, ProposeLink: true}) {
		t.Errorf("rights %+v", c.May)
	}
	b.send("POST", path+"/entries", `{"probabilities":[5000,5000]}`).wantError(t, 409, "has_result")
	if len(b.list("predictions", "open")) != 0 {
		t.Error("still open")
	}
	list := b.list("predictions", "finished")
	if len(list) != 1 || *list[0].Result.Outcome != c.Outcomes[0].ID {
		t.Fatalf("finished: %+v", list)
	}
	wantScore(t, list[0].Score, 0.18/2)

	// Another day later on: the end of the day before, which is before all numbers
	c = b.send("PUT", path+"/result", fmt.Sprintf(`{"outcome":%d,"knownOn":"2027-01-14","knownAt":1799971200}`,
		c.Outcomes[1].ID)).claim(t)
	if *c.Result.Outcome != c.Outcomes[1].ID || c.Result.KnownOn != "2027-01-14" || c.Score != nil {
		t.Errorf("changed: %+v, score %v", c.Result, c.Score)
	}
	c = b.send("PUT", path+"/result", `{"outcome":null,`+today+`}`).claim(t)
	if c.Result == nil || c.Result.Outcome != nil || c.Score != nil {
		t.Errorf("invalid: %+v, score %v", c.Result, c.Score)
	}
	if list := b.list("predictions", "finished"); len(list) != 1 || list[0].Score != nil {
		t.Errorf("invalid in the list: %+v", list)
	}

	// Without the second entry, the first one counts all the time
	c = b.setResult(c, 0)
	c = b.send("DELETE", fmt.Sprintf("%s/entries/%d", path, c.Entries[1].ID), "").claim(t)
	wantScore(t, c.Score, 0.18)
	// Otherwise the outcome that happened could go
	b.send("PATCH", path, `{"outcomes":[{"label":"A"},{"label":"B"}],"entry":{"probabilities":[5000,5000]}}`).
		wantError(t, 409, "has_result")
	if c.May.ChangeOutcomes {
		t.Error("may change the outcomes")
	}
	c = b.send("PATCH", path, fmt.Sprintf(`{"outcomes":[{"id":%d,"label":"Of course"},{"id":%d,"label":"No"}]}`,
		c.Outcomes[0].ID, c.Outcomes[1].ID)).claim(t)
	if c.Outcomes[0].Label != "Of course" {
		t.Errorf("outcomes %+v", c.Outcomes)
	}

	c = b.send("DELETE", path+"/result", "").claim(t)
	if c.Result != nil || c.Score != nil || !c.May.AddEntry {
		t.Errorf("cleared: %+v", c)
	}
	b.send("DELETE", path+"/result", "").claim(t) // nothing to clear is fine

	b.send("PUT", path+"/result", `{`+today+`}`).wantInvalid(t, "does not belong to the claim")
	b.send("PUT", path+"/result", `{"outcome":-1,`+today+`}`).wantInvalid(t, "does not belong to the claim")
	b.send("PUT", path+"/result", `{"outcome":null,"knownOn":"2027-01-17"}`).wantInvalid(t, "in the future")
	b.send("PUT", path+"/result", `{"outcome":"Yes",`+today+`}`).wantError(t, 400, "invalid_request")
	b.setResult(c, 1)
	if res := b.send("DELETE", path, ""); res.status != 204 {
		t.Errorf("delete: %d %s", res.status, res.body)
	}
}

func (b *browser) stats() claims.Stats {
	b.t.Helper()
	var stats claims.Stats
	res := b.send("GET", "/api/me/stats", "")
	if err := json.Unmarshal([]byte(res.body), &stats); err != nil || res.status != 200 {
		b.t.Fatalf("no stats: %d %s", res.status, res.body)
	}
	return stats
}

func TestStatsHaveTheFinishedClaims(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.send("GET", "/api/me/stats", "").want(t, 200, `{"claims":[]}`)

	first := b.create(rain)               // 70%
	wager := b.offer(b.create(rain), bet) // 80%, and the guest 40%
	s.wait(time.Hour)
	b.send("POST", "/api/claims/"+first.ID+"/entries", `{"probabilities":[9000,1000]}`)
	s.wait(time.Hour)
	b.setResult(wager, 1)
	s.wait(time.Hour)
	first = b.setResult(first, 0)
	// None of these is there: open, invalid, and somebody else's
	b.create(rain)
	b.send("PUT", "/api/claims/"+b.create(rain).ID+"/result", `{"outcome":null,`+today+`}`).claim(t)
	other := s.user("baani")
	other.setResult(other.create(rain), 0)

	stats := b.stats()
	if len(stats.Claims) != 2 || stats.Claims[0].ID != wager.ID || stats.Claims[1].ID != first.ID {
		t.Fatalf("claims %+v", stats.Claims)
	}
	if w := stats.Claims[0]; w.Outcome != 1 || *w.Stakes != "eur" || *w.Payout >= 0 ||
		fmt.Sprint(w.Numbers) != "[{1800000000 [7000 3000]} {1800000000 [8000 2000]}]" {
		t.Errorf("wager %+v", w)
	}
	// It did not happen: 80% scores 1.28, and the 40% of the guest 0.32
	if duels := stats.Claims[0].Duels; len(duels) != 1 || duels[0].Username != nil || math.Abs(duels[0].Lead+0.96) > 1e-9 {
		t.Errorf("duels %+v", duels)
	}
	p := stats.Claims[1]
	if p.Duels == nil || len(p.Duels) != 0 || p.Text != first.Text || p.Outcome != 0 || p.KnownOn != "2027-01-15" || p.KnownAt != 1_800_000_000+3*3600 ||
		p.Stakes != nil || p.Payout != nil || fmt.Sprint(p.Numbers) != "[{1800000000 [7000 3000]} {1800003600 [9000 1000]}]" {
		t.Errorf("prediction %+v", p)
	}
	wantScore(t, p.Score, (0.18+2*0.02)/3)
	if stats := other.stats(); len(stats.Claims) != 1 {
		t.Errorf("somebody else has %d", len(stats.Claims))
	}
}
