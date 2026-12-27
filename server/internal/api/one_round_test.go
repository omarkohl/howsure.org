package api

import (
	"fmt"
	"testing"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// Bets that can be told apart from all others. See secrets.
const (
	secondBet   = `"probabilities":[2222,7778],"maxBet":5151,"note":"omars second"`
	devisSecond = `"probabilities":[4141,5859],"maxBet":6262,"note":"devis second"`
	evesBet     = `"probabilities":[7373,2627],"maxBet":8484,"note":"eves secret"`
)

func init() {
	secrets["omar 2"] = []string{"2222", "22.22", "7778", "77.78", "5151", "51.51", "omars second"}
	secrets["devi 2"] = []string{"4141", "41.41", "5859", "58.59", "6262", "62.62", "devis second"}
	secrets["eve"] = []string{"7373", "73.73", "2627", "26.27", "8484", "84.84", "eves secret"}
}

func own(bet string) string { return `{"own":{` + bet + `}}` }

// with a guest
func (s *site) wagerWithBaani(omar, devi *browser) claims.View {
	s.t.Helper()
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi")))
	c = devi.join(token(c, 0), devisBet).claim(s.t)
	if len(c.Rounds) != 1 {
		s.t.Fatalf("not started: %+v", c)
	}
	return c
}

func (s *site) idOf(c claims.View, name string) int64 {
	s.t.Helper()
	for _, p := range c.Participants {
		if p.Name != nil && *p.Name == name {
			return p.ID
		}
	}
	s.t.Fatalf("no %s in %+v", name, c.Participants)
	return 0
}

// Whoever wants to bet again makes a copy.
func TestAWagerHasOneRound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	again := func(b *browser, c claims.View, code string) {
		t.Helper()
		body := with(roundWith(baani), fmt.Sprintf(`"version":%d`, b.get(c).Version))
		b.send("POST", "/api/claims/"+c.ID+"/rounds", body).wantError(t, 409, code)
		if b.get(c).May.AddRound {
			t.Error("may add a round")
		}
	}

	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi")))
	again(omar, c, "has_round")
	// One that has never started does not count
	c = omar.withdraw(c).claim(t)
	if !c.May.AddRound {
		t.Error("may not try again")
	}
	c = omar.offer(c, roundWith("", byLink("Devi")))
	c = devi.join(token(c, 0), devisBet).claim(t)
	again(omar, c, "has_round")
	again(devi, c, "has_round")

	c = omar.cancel(c, 1).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantCancelled(t, c, 1, true)
	again(omar, c, "has_round")
}
