package api

import (
	"encoding/json"
	"fmt"
	"slices"
	"testing"
)

// The browser keeps the parts under the addresses of the single answers, so they have to be the same.
func TestOfflineHasTheAnswersOfTheSinglePages(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.send("GET", "/api/me/offline", "").want(t, 200,
		`{"open":[],"predictions":[],"wagers":[],"tasks":{"invitations":[],"rounds":[],"proposals":[],"results":[],"latest":[],"payments":{"toGet":0,"toPay":0,"forOthers":0},"hasClaims":false},"payments":{"payments":[],"forOthers":[]},"inGroups":[]}`)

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

// The browser deletes its copies of what others do not share any more. One request has to do for all of them.
func TestOfflineSaysWhatIsSeenInGroups(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	friends, others := s.groupOf(omar, devi), s.groupOf(omar, eve)
	seen := func(b *browser) string {
		t.Helper()
		var all struct {
			InGroups          []string
			Open, Predictions []struct{ ID string }
		}
		body := b.send("GET", "/api/me/offline", "").body
		if err := json.Unmarshal([]byte(body), &all); err != nil {
			t.Fatal(err)
		}
		if b != omar && len(all.Open)+len(all.Predictions) != 0 {
			t.Errorf("claims of others: %s", body)
		}
		return fmt.Sprint(all.InGroups)
	}
	a, c, private := omar.create(rain), omar.create(rain), omar.create(rain)
	omar.share(a, friends).claim(t)
	omar.share(a, others).claim(t)
	omar.share(c, others).claim(t)
	both := fmt.Sprint(slices.Sorted(slices.Values([]string{a.ID, c.ID})))
	want(t, "devi", seen(devi), fmt.Sprint([]string{a.ID}))
	want(t, "eve", seen(eve), both)
	want(t, "omar", seen(omar), both)
	want(t, "nobody", seen(s.user("chau")), "[]")
	devi.wantGone(private)

	omar.unshare(a, friends).claim(t)
	want(t, "devi", seen(devi), "[]")
	want(t, "eve", seen(eve), both)
}
