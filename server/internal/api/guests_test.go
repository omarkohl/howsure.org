package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// guestLink returns the body with the token of a new link.
func (b *browser) guestLink(name string) string {
	b.t.Helper()
	var link claims.GuestLink
	res := b.send("POST", "/api/guests/link", fmt.Sprintf(`{"name":%q}`, name))
	if err := json.Unmarshal([]byte(res.body), &link); err != nil || res.status != 200 {
		b.t.Fatalf("no link: %d %s", res.status, res.body)
	}
	return fmt.Sprintf(`{"token":%q}`, link.Token)
}

func TestAGuestGetsAnAccount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	finished := omar.offer(omar.create(rain), roundWith(baani))
	finished = omar.setResult(finished, 0)
	s.wait(time.Minute)
	open := omar.offer(omar.create(with(rain, `"text":"It snows"`)), roundWith(strings.Replace(baani, "Baani", "BAANI", 1)))
	other := omar.offer(omar.create(rain), roundWith(strings.Replace(baani, "Baani", "Tom", 1)))
	foreign := devi.offer(devi.create(rain), roundWith(baani)) // the same name, but not omar's guest

	link := omar.guestLink("baani")
	s.browser().send("POST", "/api/guests/lookup", link).
		want(t, 200, `{"inviter":{"name":"omar","username":"omar"},"accepted":false,"guest":null}`)
	eve := s.user("eve")
	eve.send("POST", "/api/guests/lookup", link).want(t, 200,
		`{"inviter":{"name":"omar","username":"omar"},"accepted":false,"guest":{"name":"BAANI","wagers":["It snows","It rains tomorrow"]}}`)
	eve.send("GET", "/api/claims/"+open.ID, "").wantError(t, 404, "not_found")

	for range 2 { // the first answer can be lost
		if res := eve.send("POST", "/api/guests/accept", link); res.status != 204 {
			t.Fatalf("not accepted: %d %s", res.status, res.body)
		}
	}
	if got := eve.get(finished); got.Participants[1].Username == nil || *got.Participants[1].Username != "eve" || got.Result == nil {
		t.Errorf("after it %+v", got.Participants)
	}
	if res := eve.send("GET", "/api/me/stats", ""); !strings.Contains(res.body, finished.ID) {
		t.Errorf("not in the statistics: %s", res.body)
	}
	if got := omar.get(open); got.Participants[1].Kind != "account" || got.May.SetResult || got.Version == open.Version {
		t.Errorf("for the owner %+v", got)
	}
	eve.send("GET", "/api/claims/"+other.ID, "").wantError(t, 404, "not_found")
	eve.send("GET", "/api/claims/"+foreign.ID, "").wantError(t, 404, "not_found")
	devi.send("POST", "/api/guests/accept", link).wantError(t, 410, "invitation_over")
	omar.send("POST", "/api/guests/link", `{"name":"Baani"}`).wantInvalid(t, "no wager with a guest")
}

// Each has a wager with the same person, under another name, and each sends a link for their own.
func TestTwoFriendsHaveTheSameGuest(t *testing.T) {
	s := newSite(t)
	mia, ben := s.user("mia"), s.user("ben")
	ofMia := mia.offer(mia.create(rain), roundWith(strings.Replace(baani, "Baani", "Gustav", 1)))
	ofBen := ben.offer(ben.create(with(rain, `"text":"It snows"`)), roundWith(strings.Replace(baani, "Baani", "gustavito", 1)))
	gustav := s.user("gustav") // with a new account, whenever that is: the wagers have no time limit
	for _, link := range []string{mia.guestLink("Gustav"), ben.guestLink("gustavito")} {
		if res := gustav.send("POST", "/api/guests/accept", link); res.status != 204 {
			t.Fatalf("not accepted: %d %s", res.status, res.body)
		}
	}
	for _, c := range []claims.View{ofMia, ofBen} {
		if got := gustav.get(c).Participants[1]; got.Username == nil || *got.Username != "gustav" {
			t.Errorf("%s: still %+v", c.Text, got)
		}
	}
}

func TestGuestLinksEnd(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith(baani))
	first := omar.guestLink("Baani")
	omar.send("POST", "/api/guests/accept", first).wantError(t, 409, "own_guest")
	if again := omar.guestLink("baani"); again != first {
		t.Error("the link that is with the guest already has changed")
	}
	fresh := omar.send("POST", "/api/guests/link", `{"name":"Baani","fresh":true}`).body
	second := omar.guestLink("Baani")
	if !strings.Contains(fresh, second[len(`{"token":`):len(second)-1]) {
		t.Errorf("%s is not in %s", second, fresh)
	}
	devi.send("POST", "/api/guests/lookup", first).wantError(t, 410, "invitation_over")
	s.wait(7*24*time.Hour - time.Second)
	if res := devi.send("POST", "/api/guests/lookup", second); res.status != 200 {
		t.Errorf("too early: %d %s", res.status, res.body)
	}
	s.wait(time.Second)
	devi.send("POST", "/api/guests/accept", second).wantError(t, 410, "invitation_over")
}

func TestAGuestInAWaitingRound(t *testing.T) {
	s := newSite(t)
	omar, eve := s.user("omar"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi")))
	eve.send("POST", "/api/guests/accept", omar.guestLink("Baani"))
	// Now the numbers are their own: the owner does not see them any more
	wantShown(t, "eve", eve.everything(c), "Baani")
	wantShown(t, "omar", omar.everything(c), "omar")
}

func TestAGuestWhoTakesPartAlready(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	both := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi")))
	devi.join(token(both, 0), devisBet).claim(t)
	devi.send("POST", "/api/guests/lookup", omar.guestLink("Baani")).want(t, 200,
		`{"inviter":{"name":"omar","username":"omar"},"accepted":false,"guest":{"name":"Baani","wagers":[]}}`)
	devi.send("POST", "/api/guests/accept", omar.guestLink("Baani"))
	if got := devi.get(both); len(got.Participants) != 3 || got.Participants[1].Kind != "guest" {
		t.Errorf("twice in one claim: %+v", got.Participants)
	}
}
