package api

import (
	"encoding/json"
	"fmt"
	"testing"
)

// The browser keeps the parts under the addresses of the single answers, so they have to be the same.
func TestOfflineHasTheAnswersOfTheSinglePages(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.send("GET", "/api/me/offline", "").want(t, 200,
		`{"open":[],"predictions":[],"wagers":[],"tasks":{"invitations":[],"groupInvitations":[],"notices":[],"rounds":[],"proposals":[],"results":[],"latest":[],"payments":{"toGet":0,"toPay":0,"forOthers":0},"hasClaims":false},"payments":{"payments":[],"forOthers":[]}}`)

	open := b.create(rain)
	wager := b.send("POST", "/api/wagers", calculated).claim(t)
	b.setResult(b.create(rain), 0)
	s.user("baani").create(rain)
	b.setResult(b.offer(b.create(rain), bet), 0)

	var all struct {
		Open                                 []json.RawMessage
		Predictions, Wagers, Tasks, Payments json.RawMessage
	}
	if err := json.Unmarshal([]byte(b.send("GET", "/api/me/offline", "").body), &all); err != nil {
		t.Fatal(err)
	}
	if len(all.Open) != 2 {
		t.Fatalf("%d open claims", len(all.Open))
	}
	b.send("GET", "/api/claims/"+open.ID, "").want(t, 200, string(all.Open[0]))
	b.send("GET", "/api/claims/"+wager.ID, "").want(t, 200, string(all.Open[1]))
	b.send("GET", "/api/claims?kind=predictions", "").want(t, 200, fmt.Sprintf(`{"claims":%s}`, all.Predictions))
	b.send("GET", "/api/claims?kind=wagers", "").want(t, 200, fmt.Sprintf(`{"claims":%s}`, all.Wagers))
	b.send("GET", "/api/tasks", "").want(t, 200, string(all.Tasks))
	b.send("GET", "/api/payments", "").want(t, 200, string(all.Payments))
}
