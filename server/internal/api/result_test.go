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
	if c.May != (claims.Rights{Edit: true, SetResult: true, Delete: true}) {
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

func TestStats(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.send("GET", "/api/me/stats", "").want(t, 200, `{"claims":0,"needed":10,"score":null,"guess":null,"calibration":[]}`)

	// Said 70% nine times, right in seven of them
	resolve := func(b *browser, body string, outcome int) {
		c := b.create(body)
		s.wait(time.Minute)
		b.setResult(c, outcome)
	}
	for i := range 9 {
		outcome := 0
		if i >= 7 {
			outcome = 1
		}
		resolve(b, rain, outcome)
	}
	// None of these has a score: open, invalid, and somebody else's
	b.create(rain)
	invalid := b.create(rain)
	b.send("PUT", "/api/claims/"+invalid.ID+"/result", `{"outcome":null,`+today+`}`).claim(t)
	other := s.user("baani")
	resolve(other, rain, 0)

	if stats := b.stats(); stats.Claims != 9 || stats.Score != nil || stats.Guess != nil || len(stats.Calibration) != 0 {
		t.Errorf("9 claims: %+v", stats)
	}
	// The tenth: 95% no, and it was no
	resolve(b, `{"text":"Snow","outcomes":["Yes","No"],"probabilities":[500,9500]}`, 1)
	stats := b.stats()
	if stats.Claims != 10 {
		t.Errorf("%d claims", stats.Claims)
	}
	wantScore(t, stats.Score, (7*0.18+2*0.98+0.005)/10)
	wantScore(t, stats.Guess, 0.5)
	if len(stats.Calibration) != 1 {
		t.Fatalf("groups %+v", stats.Calibration)
	}
	if g := stats.Calibration[0]; g != (claims.CalibrationGroup{From: 7000, To: 8000, Said: 7000, Happened: 7778, Claims: 9}) {
		t.Errorf("group %+v", g)
	}
	if stats := other.stats(); stats.Claims != 1 {
		t.Errorf("somebody else has %d", stats.Claims)
	}
}

// A single claim with many outcomes has as much weight as many, but says little.
func TestStatsShowAGroupFromThreeClaimsOn(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	add := func(n int, labels, probabilities string) {
		for range n {
			c := b.create(fmt.Sprintf(`{"text":"x","outcomes":[%s],"probabilities":[%s]}`, labels, probabilities))
			s.wait(time.Second)
			b.setResult(c, 0)
		}
	}
	add(2, `"1","2","3","4","5","6","7","8"`, "1250,1250,1250,1250,1250,1250,1250,1250")
	add(3, `"Yes","No"`, "6500,3500")
	add(5, `"Yes","No"`, "7500,2500")
	stats := b.stats()
	var groups []string
	for _, g := range stats.Calibration {
		groups = append(groups, fmt.Sprintf("%d: %d", g.From, g.Claims))
	}
	if fmt.Sprint(groups) != "[6000: 3 7000: 5]" {
		t.Errorf("groups %v", groups)
	}
	wantScore(t, stats.Guess, (2*0.875+8*0.5)/10)
}
