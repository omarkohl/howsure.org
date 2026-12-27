package api

import (
	"fmt"
	"strings"
	"testing"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// wantAgain checks who is filled in if the user bets again; "none" while that is not possible.
func (b *browser) wantAgain(t *testing.T, c claims.View, want string) {
	t.Helper()
	c = b.get(c)
	got := "none"
	if c.AskAgain != nil {
		names := []string{}
		for _, id := range c.AskAgain {
			for _, p := range c.Participants {
				if p.ID == id && p.Name != nil {
					names = append(names, *p.Name)
				}
			}
		}
		if len(names) != len(c.AskAgain) {
			t.Errorf("somebody without a name: %v in %+v", c.AskAgain, c.Participants)
		}
		got = strings.Join(names, " ")
	}
	if got != want {
		t.Errorf("filled in: %q, want %q", got, want)
	}
}

func TestBettingAgainStartsWithTheSamePeople(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Chau"), byLink("Nobody")))
	devi.join(token(c, 0), devisBet).claim(t)
	chau.join(token(c, 1), chausBet).claim(t)
	c = omar.start(c).claim(t)
	// One can also copy a wager that is open
	omar.wantAgain(t, c, "Baani devi chau")
	devi.wantAgain(t, c, "omar chau")

	// Whoever does not take part in the last round is asked again too. Eve is not in it before it ends
	omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
	chau.decline(c).claim(t)
	c = s.agree(c, 0, omar, devi, chau)
	omar.wantAgain(t, c, "Baani devi chau")
	// Only the owner speaks for a guest
	devi.wantAgain(t, c, "omar chau")
	eve.send("GET", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")

	// Whoever has left does not want to be asked, but can do it
	chau.leave(c).claim(t)
	omar.wantAgain(t, c, "Baani devi")
	chau.wantAgain(t, c, "omar devi")
	chau.comeBack(c).claim(t)

	// Nobody can find out that they are blocked
	before := omar.send("GET", "/api/claims/"+c.ID, "").body
	devi.send("PUT", "/api/blocks/omar", "").want(t, 200, `{"people":[{"name":"omar","username":"omar"}]}`)
	devi.wantAgain(t, c, "chau")
	if omar.send("GET", "/api/claims/"+c.ID, "").body != before {
		t.Error("omar can see that devi has blocked him")
	}

	chau.deleteAccount("chau")
	omar.wantAgain(t, c, "Baani devi")
	devi.wantAgain(t, c, "")
}

func TestPredictingAgain(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.create(rain)
	omar.wantAgain(t, c, "none")
	c = omar.setResult(c, 0)
	omar.wantAgain(t, c, "")
	omar.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
	omar.wantAgain(t, c, "none")
}

func TestAlsoWithoutAValidResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.agree(s.wagerOf(omar, devi), -1, omar, devi)
	omar.wantAgain(t, c, "devi")
	devi.wantAgain(t, c, "omar")
	// While a correction is open, the result still counts
	omar.propose(c, s.happened(c, 1)).claim(t)
	devi.wantAgain(t, c, "omar")
	if body := devi.send("GET", "/api/claims/"+c.ID, "").body; !strings.Contains(body, fmt.Sprintf(`"askAgain":[%d]`, s.idOf(c, "omar"))) {
		t.Errorf("claim %s", body)
	}
}
