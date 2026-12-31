package api

import (
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

const bet = `{"stakes":"eur","own":{"probabilities":[8000,2000],"note":"Clouds","maxBet":2000},` +
	`"guests":[{"name":"Baani","probabilities":[4000,6000],"maxBet":1000}]}`

func (b *browser) offer(c claims.View, body string) claims.View {
	b.t.Helper()
	return b.send("POST", "/api/claims/"+c.ID+"/rounds", body).claim(b.t)
}

func TestWagerWithAGuest(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	if !c.May.AddRound {
		t.Error("may not offer a wager")
	}
	s.wait(time.Hour)
	res := b.send("POST", "/api/claims/"+c.ID+"/rounds", bet)
	c = res.claim(t)

	you, guest := c.Participants[0].ID, c.Participants[1].ID
	want := fmt.Sprintf(`{"id":%q,"version":2,"text":"It rains tomorrow","details":"","expectedOn":null,"createdAt":1800000000,`+
		`"editedAt":null,"editedMadeAt":null,`+
		`"stakes":"eur","outcomes":[{"id":%d,"label":"Yes"},{"id":%d,"label":"No"}],`+
		`"participants":[{"id":%d,"kind":"you","name":"omar","username":"omar","leftAt":null},{"id":%d,"kind":"guest","name":"Baani","username":null,"leftAt":null}],`+
		`"entries":[`+
		`{"id":%d,"participant":%d,"round":null,"createdAt":1800000000,"madeAt":null,"probabilities":[7000,3000],"note":"","mayDelete":true},`+
		`{"id":%d,"participant":%d,"round":1,"createdAt":1800003600,"madeAt":null,"probabilities":[8000,2000],"note":"Clouds","mayDelete":false},`+
		`{"id":%d,"participant":%d,"round":1,"createdAt":1800003600,"madeAt":null,"probabilities":[4000,6000],"note":"","mayDelete":false}],`+
		`"rounds":[{"number":1,"createdAt":1800003600,"revealedAt":1800003600,"counts":true,"cancelledAt":null,"mayCancel":true,"participants":[`+
		`{"participant":%d,"maxBet":2000,"brier":null,"payout":null},`+
		`{"participant":%d,"maxBet":1000,"brier":null,"payout":null}]}],`+
		`"waiting":null,"result":null,"score":null,"settlements":[],"atRisk":1000,"proposals":[],"versions":[],"logMovedTo":null,"copyOf":null,"askAgain":[%d],`+
		`"may":{"addEntry":true,"copy":true,"addRound":false,"addGuests":true,"edit":true,"changeText":true,"proposeChange":false,"changeOutcomes":false,"setResult":true,"proposeResult":false,"delete":true,`+
		`"answer":false,"leaveRound":false,"leave":false,"manageRound":false,"startRound":false,"shareLog":true,"shareLogAnywhere":true,"proposeShare":true,"proposeLink":true},"takesPart":true,"groups":[],"logGroups":[],"logs":[],"deletedEntries":[],"link":null}`,
		c.ID, c.Outcomes[0].ID, c.Outcomes[1].ID, you, guest,
		c.Entries[0].ID, you, c.Entries[1].ID, you, c.Entries[2].ID, guest, you, guest, guest)
	res.want(t, 200, want)
	b.send("GET", "/api/claims/"+c.ID, "").want(t, 200, want)

	if list := b.list("predictions", "open"); len(list) != 0 {
		t.Errorf("still a prediction: %+v", list)
	}
	b.send("GET", "/api/claims?kind=wagers", "").want(t, 200, fmt.Sprintf(`{"claims":[`+
		`{"id":%q,"text":"It rains tomorrow","expectedOn":null,"outcomes":[{"id":%d,"label":"Yes"},{"id":%d,"label":"No"}],`+
		`"others":["Baani"],"usernames":[null],"invited":[],"probabilities":[8000,2000],"updatedAt":1800003600,"result":null,"stakes":"eur","payout":null,"score":null,"waiting":false,"hasBet":true,"shared":false,"left":false,"seenBy":null,"proposals":[],"bets":[`+
		`{"kind":"you","name":"omar","username":"omar","probabilities":[8000,2000],"brier":null,"payout":null},`+
		`{"kind":"guest","name":"Baani","username":null,"probabilities":[4000,6000],"brier":null,"payout":null}]}]}`,
		c.ID, c.Outcomes[0].ID, c.Outcomes[1].ID))
}

func TestWagersInTheList(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.offer(b.create(rain), strings.Replace(bet, `{"name":"Baani"`,
		`{"name":"Zoe","probabilities":[8000,2000],"maxBet":1000},{"name":"Baani"`, 1))
	s.wait(time.Hour)
	c = b.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[100,9900]}`).claim(t)

	summary := func(state string) claims.Summary {
		list := b.list("wagers", state)
		if len(list) != 1 || len(list[0].Others) != 2 || *list[0].Others[0] != "Zoe" || *list[0].Others[1] != "Baani" {
			t.Fatalf("%s wagers: %+v", state, list)
		}
		return list[0]
	}
	// Not the private entry after the bet
	if open := summary("open"); open.Probabilities[0] != 8000 || open.Payout != nil {
		t.Errorf("open: %+v", open)
	}
	c = b.setResult(c, 0)
	if done := summary("finished"); done.Payout == nil || *done.Payout != *c.Rounds[0].Participants[0].Payout {
		t.Errorf("finished: %+v, but %s", done, money(c))
	}
	b.send("PUT", "/api/claims/"+c.ID+"/result", `{"outcome":null,`+today+`}`).claim(t)
	if invalid := summary("finished"); invalid.Payout != nil {
		t.Errorf("no valid result: %+v", invalid)
	}
}

// The table compares people, so the lists have what each one said and won, but only after the start.
func TestTheListsHaveTheBetsOfAll(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, eve)
	c := omar.offer(omar.create(rain), strings.Replace(roundWith("", byLink("Devi")), `"stakes"`, `"groups":["`+g.ID+`"],"stakes"`, 1))
	inGroup := func(b *browser) []claims.PersonalBet {
		return b.send("GET", "/api/groups/"+g.ID, "").group(t).Shared[0].Wager.Bets
	}
	if own, others := omar.list("wagers", "")[0].Bets, inGroup(eve); len(own) != 0 || len(others) != 0 {
		t.Fatalf("before the start: %+v, %+v", own, others)
	}
	c = devi.join(token(c, 0), devisBet).claim(t)
	c = devi.vote(c, omar.propose(c, s.happened(c, 0)).claim(t).Proposals[0].ID, true).claim(t)
	round := c.Rounds[0].Participants
	for name, bets := range map[string][]claims.PersonalBet{
		"omar": omar.list("wagers", "finished")[0].Bets, "devi": devi.list("wagers", "finished")[0].Bets, "eve": inGroup(eve),
	} {
		if len(bets) != 2 || *bets[0].Name != "omar" || *bets[1].Username != "devi" || bets[1].Probabilities[0] != 3456 {
			t.Fatalf("%s sees %+v", name, bets)
		}
		for i, b := range bets {
			if *b.Brier != *round[i].Brier || *b.Payout != *round[i].Payout {
				t.Errorf("%s sees %+v, but it is %+v", name, b, round[i])
			}
			if (b.Kind == "you") != (*b.Name == name) {
				t.Errorf("%s sees the kind %s of %s", name, b.Kind, *b.Name)
			}
		}
	}
}

// A private entry before the bet, the bet and a private entry after it count one after the other, each for
// as long as it was the last one of the user.
func TestAllOwnNumbersOfAWagerCountForTheScore(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain) // 70%: 0.18
	s.wait(time.Hour)
	c = b.offer(c, bet) // 80%: 0.08, and the guest 40%: 0.72
	s.wait(time.Hour)
	b.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[9000,1000]}`).claim(t) // 0.02
	s.wait(2 * time.Hour)
	const want = (0.18 + 0.08 + 2*0.02) / 4
	wantScore(t, b.setResult(c, 0).Score, want)
	stats := b.stats().Claims[0]
	wantScore(t, stats.Score, want)
	if len(stats.Numbers) != 3 {
		t.Errorf("the statistics have the number of the guest: %+v", stats.Numbers)
	}
}

// The text of the claim decides who gets a rest, as in the calculator: src/domain/brier.ts has the same
// amounts for these two.
func TestTheClaimDecidesWhoGetsARest(t *testing.T) {
	const wrong = `","probabilities":[0,10000],"maxBet":1}`
	const cent = `{"stakes":"eur","own":{"probabilities":[10000,0],"maxBet":1},"guests":[{"name":"Baani` + wrong +
		`,{"name":"Chau` + wrong + `]}`
	payouts := func(c claims.View) (amounts []int64) {
		for _, p := range c.Rounds[0].Participants {
			amounts = append(amounts, *p.Payout)
		}
		return amounts
	}
	s := newSite(t)
	b := s.user("omar")
	calm, loud := []int64{2, -1, -1}, []int64{1, -1, 0}
	for range 5 { // the ids differ, which must not matter
		c := b.setResult(b.offer(b.create(rain), cent), 0)
		if got := payouts(c); !slices.Equal(got, calm) {
			t.Errorf("payouts %d, want %d", got, calm)
		}
		// What people have agreed on already stays until the result is set again
		c = b.send("PATCH", "/api/claims/"+c.ID, `{"text":"It rains tomorrow!"}`).claim(t)
		if got := payouts(c); !slices.Equal(got, calm) {
			t.Errorf("after an edit: payouts %d, want %d", got, calm)
		}
		if got := payouts(b.setResult(c, 0)); !slices.Equal(got, loud) {
			t.Errorf("result set again: payouts %d, want %d", got, loud)
		}
	}
}

// money sums up what everybody wins, and who pays whom, as in "omar 335, Baani -335; Baani omar 335".
func money(c claims.View) string {
	name := map[int64]string{}
	for _, p := range c.Participants {
		name[p.ID] = *p.Name
	}
	var payouts, payments []string
	for _, p := range c.Rounds[0].Participants {
		if (p.Brier == nil) != (p.Payout == nil) {
			return "only one of score and payout"
		}
		if p.Payout != nil {
			payouts = append(payouts, fmt.Sprintf("%s %g %d", name[p.Participant], *p.Brier, *p.Payout))
		}
	}
	for _, s := range c.Settlements {
		payments = append(payments, fmt.Sprintf("%s %s %d", name[s.From], name[s.To], s.Amount))
	}
	return strings.Join(payouts, ", ") + "; " + strings.Join(payments, ", ")
}

func TestResultOfAWager(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	c = b.offer(c, bet)
	path := "/api/claims/" + c.ID + "/result"
	s.wait(time.Hour)

	// The lowest max bet, 10.00, counts for both
	c = b.setResult(c, 0)
	if got := money(c); got != "omar 0.08 320, Baani 0.72 -320; Baani omar 320" {
		t.Error(got)
	}
	if len(b.list("wagers", "open")) != 0 || len(b.list("wagers", "finished")) != 1 {
		t.Error("not in the list of finished wagers")
	}
	if c.May != (claims.Rights{AddGuests: true, Edit: true, ChangeText: true, SetResult: true, Delete: true,
		ShareLog: true, ShareLogAnywhere: true, ProposeShare: true, ProposeLink: true}) {
		t.Errorf("rights %+v", c.May)
	}
	c = b.setResult(c, 1)
	if got := money(c); got != "omar 1.28 -480, Baani 0.32 480; omar Baani 480" {
		t.Error(got)
	}
	// Known before the round: with guests only, it counts all the same. The numbers do not count for the own score.
	c = b.send("PUT", path, fmt.Sprintf(`{"outcome":%d,"knownOn":"2027-01-14","knownAt":1799971200}`,
		c.Outcomes[0].ID)).claim(t)
	if got := money(c); got != "omar 0.08 320, Baani 0.72 -320; Baani omar 320" || c.Score != nil {
		t.Errorf("%s, score %v", got, c.Score)
	}
	c = b.send("PUT", path, `{"outcome":null,`+today+`}`).claim(t)
	if got := money(c); got != "; " {
		t.Errorf("invalid: %s", got)
	}
	b.setResult(c, 0)
	c = b.send("DELETE", path, "").claim(t)
	if got := money(c); got != "; " {
		t.Errorf("cleared: %s", got)
	}
	b.setResult(c, 0)
	if res := b.send("DELETE", "/api/claims/"+c.ID, ""); res.status != 204 {
		t.Errorf("delete: %d %s", res.status, res.body)
	}
}

func TestResultWithSeveralGuests(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(`{"text":"Who wins?","outcomes":["Ann","Bo","Cy"],"probabilities":[3334,3333,3333]}`)
	c = b.offer(c, `{"stakes":"cookies","own":{"probabilities":[5000,3000,2000],"maxBet":500},"guests":[`+
		`{"name":"Baani","probabilities":[0,10000,0],"maxBet":500},`+
		`{"name":"Chau","probabilities":[10000,0,0],"maxBet":500}]}`)
	s.wait(time.Hour)
	c = b.setResult(c, 0)
	if got := money(c); got != "omar 0.38 155, Baani 2 -453, Chau 0 298; Baani Chau 298, Baani omar 155" {
		t.Error(got)
	}
	// All were equally right: nobody pays
	other := b.create(rain)
	other = b.offer(other, `{"stakes":"usd","own":{"probabilities":[5000,5000],"maxBet":1},"guests":[`+
		`{"name":"Baani","probabilities":[5000,5000],"maxBet":1}]}`)
	other = b.setResult(other, 0)
	if got := money(other); got != "omar 0.5 0, Baani 0.5 0; " {
		t.Error(got)
	}
}

func TestWagersThatAreRefused(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	before := b.send("GET", "/api/claims/"+c.ID, "")
	path := "/api/claims/" + c.ID + "/rounds"
	guest := func(name string) string {
		return fmt.Sprintf(`{"name":%q,"probabilities":[5000,5000],"maxBet":1000}`, name)
	}
	with := func(own, guests string) string {
		return `{"stakes":"eur","own":` + own + `,"guests":[` + guests + `]}`
	}
	const own = `{"probabilities":[7000,3000],"maxBet":1000}`
	const unseen = "\u200b\u2060\ufe0f" // nobody can tell names apart by these
	many := make([]string, 8)
	for i := range many {
		many[i] = guest(fmt.Sprint("Guest ", i))
	}
	for message, body := range map[string]string{
		"2 to 8 people":                with(own, ""),
		"needs 2 to 8 people":          with(own, strings.Join(many, ",")),
		"needs a name":                 with(own, guest(" "+unseen)),
		"Somebody else has":            with(own, guest("Baani")+","+guest("baani ")),
		"has the name Jo Ann.":         with(own, guest("Jo Ann")+","+guest("Jo"+unseen+" \u00a0Ann")),
		"cannot have the name yOu,":    with(own, guest("yO"+unseen+"u")),
		"cannot have the name Omar,":   with(own, guest(" Omar")),
		"longer than 50":               with(own, guest(strings.Repeat("ä", 51))),
		"unit of the wager":            strings.Replace(with(own, guest("Bo")), "eur", "<b>", 1),
		"You: The numbers must add up": with(`{"probabilities":[7000,2000],"maxBet":1000}`, guest("Bo")),
		"You: The note is longer":      with(`{"probabilities":[7000,3000],"maxBet":1,"note":"`+strings.Repeat("a", 2001)+`"}`, guest("Bo")),
		"Bo: Each outcome needs":       with(own, `{"name":"Bo","probabilities":[10000],"maxBet":1000}`),
		"Bo: The amount must be":       with(own, `{"name":"Bo","probabilities":[5000,5000],"maxBet":0}`),
		"You: The amount must be":      with(`{"probabilities":[7000,3000],"maxBet":10000000000}`, guest("Bo")),
		"0.01 and 99,999,999.99":       with(`{"probabilities":[7000,3000]}`, guest("Bo")),
	} {
		b.send("POST", path, body).wantInvalid(t, message)
	}
	b.send("GET", "/api/claims/"+c.ID, "").want(t, 200, before.body)

	b.setResult(c, 0)
	b.send("POST", path, bet).wantError(t, 409, "has_result")
	b.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
	many[6] = guest(" Jo\t " + unseen + " Ann ")
	highest := with(`{"probabilities":[7000,3000],"maxBet":9999999999}`, strings.Join(many[:7], ","))
	if c = b.offer(c, highest); len(c.Participants) != 8 || *c.Participants[7].Name != "Jo Ann" {
		t.Errorf("participants %+v", c.Participants)
	}
	b.send("POST", path, bet).wantError(t, 409, "has_round")
}

func TestLogOfAWager(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.offer(b.create(rain), bet)
	path := "/api/claims/" + c.ID
	s.wait(time.Hour)

	c = b.send("POST", path+"/entries", `{"probabilities":[9000,1000],"note":"Darker"}`).claim(t)
	private := c.Entries[3]
	if private.Round != nil || private.Participant != c.Participants[0].ID || !private.MayDelete {
		t.Errorf("private entry %+v", private)
	}
	for _, e := range c.Entries[1:3] {
		b.send("DELETE", fmt.Sprintf("%s/entries/%d", path, e.ID), "").wantError(t, 409, "round_entry")
	}
	c = b.send("DELETE", fmt.Sprintf("%s/entries/%d", path, private.ID), "").claim(t)
	c = b.send("DELETE", fmt.Sprintf("%s/entries/%d", path, c.Entries[0].ID), "").claim(t)
	if len(c.Entries) != 2 {
		t.Errorf("entries %+v", c.Entries)
	}

	// One own entry is left, but the guest has numbers too
	b.send("PATCH", path, `{"outcomes":[{"label":"A"},{"label":"B"}],"entry":{"probabilities":[5000,5000]}}`).
		wantError(t, 409, "outcomes_fixed")

}
