package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

const (
	askLink      = `{"kind":"link","link":{}}`
	askWithNotes = `{"kind":"link","link":{"notes":true}}`
)

func (b *browser) displayName(name string) {
	b.t.Helper()
	b.send("PATCH", "/api/me", fmt.Sprintf(`{"displayName":%q}`, name)).ok(b.t)
}

func linkPath(c claims.View) string { return "/api/claims/" + c.ID + "/link" }

func (s *site) openPublic(token string) response {
	s.t.Helper()
	return s.browser().send("POST", "/api/links/lookup", fmt.Sprintf(`{"token":%q}`, token))
}

// public is what a visitor sees with the link of a claim.
func (s *site) public(c claims.View) (view claims.PublicView, body string) {
	s.t.Helper()
	if c.Link == nil {
		s.t.Fatalf("no link: %+v", c)
	}
	res := s.openPublic(c.Link.Token)
	if err := json.Unmarshal([]byte(res.body), &view); err != nil || res.status != 200 {
		s.t.Fatalf("not public: %d %s", res.status, res.body)
	}
	return view, res.body
}

func (s *site) wantNoLink(t *testing.T, c claims.View, old string) {
	t.Helper()
	if c.Link != nil {
		t.Errorf("a link: %+v", c.Link)
	}
	s.openPublic(old).wantError(t, 410, "public_link_over")
}

func TestAPublicPrediction(t *testing.T) {
	s := newSite(t)
	omar, eve := s.user("omar"), s.user("eve")
	c := omar.create(strings.Replace(rain, "7000,3000]", `7000,3000],"note":"Clouds"`, 1))
	if !c.May.ProposeLink {
		t.Error("may not have a link")
	}
	eve.propose(c, askLink).wantError(t, 404, "not_found")
	omar.propose(c, `{"kind":"link"}`).wantInvalid(t, "It is not known what you propose.")
	s.openPublic("").wantError(t, 410, "public_link_over")

	c = omar.propose(c, askLink).claim(t)
	if len(c.Proposals) != 0 || c.Link.CreatedAt != s.time().Unix() || len(c.Link.Token) < 26 {
		t.Errorf("link %+v, proposals %+v", c.Link, c.Proposals)
	}
	want(t, "at first", s.openPublic(c.Link.Token).body, `{"text":"It rains tomorrow","details":"","expectedOn":null,"editedAt":null,`+
		`"editedMadeAt":null,"stakes":null,"outcomes":[{"id":1,"label":"Yes"},{"id":2,"label":"No"}],"people":[{"id":1,"name":null,"score":null}],`+
		`"entries":[{"id":1,"person":1,"round":null,"createdAt":1800000000,"madeAt":null,"probabilities":[7000,3000],"note":""}],"rounds":[],`+
		`"waiting":false,"result":null,"proposed":false,"settlements":[],"versions":[]}`)

	// It stays up to date
	omar.displayName("Omar K.")
	s.wait(time.Hour)
	omar.say(c, 9000).claim(t)
	s.wait(time.Hour)
	c = omar.setResult(c, 1)
	seen, body := s.public(c)
	if len(seen.Entries) != 2 || *seen.People[0].Name != "Omar K." || *seen.People[0].Score != *c.Score || *seen.Result.Outcome != 2 {
		t.Errorf("later %s", body)
	}
	for _, hidden := range []string{"Clouds", "omar", c.ID} {
		if strings.Contains(body, hidden) {
			t.Errorf("%q is in %s", hidden, body)
		}
	}

	// The same link, with the notes
	token := c.Link.Token
	c = omar.propose(c, askWithNotes).claim(t)
	if seen, _ := s.public(c); c.Link.Token != token || seen.Entries[0].Note != "Clouds" {
		t.Errorf("link %+v, sees %+v", c.Link, seen.Entries)
	}
	if export := omar.send("GET", "/api/me/export", "").body; strings.Contains(export, token) || strings.Contains(export, `"publicSince":null`) {
		t.Errorf("export %s", export)
	}
	omar.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	s.openPublic(token).wantError(t, 410, "public_link_over")
}

func TestAPublicWagerNeedsAYesOfAll(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	omar.propose(c, askWithNotes).wantInvalid(t, "The notes of others cannot be public.")
	s.mails = nil
	c = omar.propose(c, askLink).claim(t)
	p := c.Proposals[0]
	if p.Kind != "link" || p.Link == nil || p.Link.Notes || len(p.Voters) != 3 || p.EndsAt == nil || p.Voters[1].SilentUntil != nil || c.Link != nil {
		t.Errorf("proposal %+v, link %+v", p, c.Link)
	}
	devi.propose(c, askLink).wantError(t, 409, "share_proposed")
	c = devi.vote(c, p.ID, true).claim(t)
	if c.Link != nil {
		t.Error("public without chau")
	}
	c = chau.vote(c, p.ID, true).claim(t)
	if len(c.Proposals) != 0 || c.May.ProposeLink {
		t.Errorf("after it %+v", c)
	}
	devi.propose(c, askLink).wantInvalid(t, "There is a public link already.")

	// Nothing but the wager, and no usernames
	omar.displayName("Omar K.")
	omar.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[5151,4849],"note":"beside it"}`).claim(t)
	seen, body := s.public(c)
	if len(seen.People) != 3 || *seen.People[0].Name != "Omar K." || seen.People[1].Name != nil || len(seen.Entries) != 3 ||
		len(seen.Rounds[0].Bets) != 3 || seen.People[0].Score != nil {
		t.Errorf("a visitor sees %s", body)
	}
	for _, hidden := range []string{"omar", "devi", "chau", "secret", "5151", "7000", c.ID} {
		if strings.Contains(body, hidden) {
			t.Errorf("%q is in %s", hidden, body)
		}
	}

	c = omar.propose(c, s.happened(c, 0)).claim(t)
	if seen, _ := s.public(c); !seen.Proposed || seen.Result != nil {
		t.Errorf("while a result is proposed: %+v", seen)
	}
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	c = chau.vote(c, c.Proposals[0].ID, true).claim(t)
	if seen, body := s.public(c); seen.Proposed || *seen.Result.Outcome != 1 || len(seen.Settlements) != len(c.Settlements) ||
		len(c.Settlements) == 0 || seen.Rounds[0].Bets[0].Payout == nil || seen.Settlements[0].To != 1 {
		t.Errorf("with a result: %s", body)
	}
}

func TestOneNoOrSilenceKeepsAWagerFromThePublic(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.propose(c, askLink).claim(t)
	if c = devi.vote(c, c.Proposals[0].ID, false).claim(t); c.Link != nil || len(c.Proposals) != 0 {
		t.Errorf("after a no: %+v", c)
	}
	s.mails = nil
	omar.propose(c, askLink).claim(t)
	s.pass(8 * day)
	if c = devi.get(c); c.Link != nil || len(c.Proposals) != 0 || len(s.mails) != 0 {
		t.Errorf("after silence: %+v, mails %v", c, s.mails)
	}
}

func TestEachCanEndAPublicLink(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.wagerOf(omar, devi)
	devi.send("POST", linkPath(c), "").wantError(t, 410, "public_link_over")
	c = omar.propose(c, askLink).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	first := c.Link.Token
	for _, method := range []string{"POST", "DELETE"} {
		eve.send(method, linkPath(c), "").wantError(t, 404, "not_found")
		s.browser().send(method, linkPath(c), "").wantError(t, 401, "not_logged_in")
	}

	c = devi.send("POST", linkPath(c), "").claim(t)
	if c.Link.Token == first {
		t.Error("the same link")
	}
	s.openPublic(first).wantError(t, 410, "public_link_over")
	s.public(c)

	second := c.Link.Token
	for range 2 {
		s.wantNoLink(t, devi.send("DELETE", linkPath(c), "").claim(t), second)
	}
	// Omar cannot make another one alone
	omar.send("POST", linkPath(c), "").wantError(t, 410, "public_link_over")
	if c = omar.propose(c, askLink).claim(t); c.Link != nil || len(c.Proposals) != 1 {
		t.Errorf("without devi: %+v", c)
	}
}

func TestTheListsSayWhoElseSeesAClaim(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	seenBy := func(b *browser, kind, want string) {
		t.Helper()
		list := b.list(kind, "open")
		if len(list) != 1 {
			t.Fatalf("%d %s", len(list), kind)
		}
		got := ""
		if by := list[0].SeenBy; by != nil {
			got = *by
		}
		if got != want {
			t.Errorf("%s: seen by %q, not %q", kind, got, want)
		}
	}
	g := s.groupOf(omar, eve)
	c := omar.create(rain)
	seenBy(omar, "predictions", "")
	omar.share(c, g).claim(t)
	seenBy(omar, "predictions", "groups")
	c = omar.propose(c, askLink).claim(t)
	seenBy(omar, "predictions", "public") // more than the group
	omar.send("DELETE", linkPath(c), "").claim(t)
	seenBy(omar, "predictions", "groups")

	w := s.wagerOf(omar, devi)
	seenBy(omar, "wagers", "")
	w = omar.propose(w, askLink).claim(t)
	seenBy(omar, "wagers", "") // Devi has not agreed yet
	w = devi.vote(w, w.Proposals[0].ID, true).claim(t)
	seenBy(omar, "wagers", "public")
	seenBy(devi, "wagers", "public")
}

func TestAPublicLinkEndsWhenSomebodyComes(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.propose(omar.create(rain), askLink).claim(t)
	c = omar.offer(c, roundWith(baani, byLink("Devi")))
	if c.May.ProposeLink {
		t.Error("may have a link while it waits")
	}
	seen, body := s.public(c)
	if !seen.Waiting || len(seen.People)+len(seen.Entries)+len(seen.Rounds) != 0 {
		t.Errorf("while it waits: %s", body)
	}
	old := c.Link.Token
	s.wantNoLink(t, devi.join(token(c, 0), devisBet).claim(t), old)

	// A guest who gets an account has not agreed either
	c = omar.propose(omar.offer(omar.create(rain), roundWith(baani)), askLink).claim(t)
	if seen, _ := s.public(c); *seen.People[1].Name != "Baani" {
		t.Errorf("with a guest: %+v", seen.People)
	}
	old = c.Link.Token
	eve.send("POST", "/api/guests/accept", omar.guestLink("Baani")).want(t, 204, "")
	s.wantNoLink(t, omar.get(c), old)
}

func TestAPublicWagerWithADeletedAccount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	devi.displayName("Devi D.")
	c := s.wagerOf(omar, devi)
	c = omar.propose(c, askLink).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	devi.deleteAccount("devi")
	if seen, body := s.public(omar.get(c)); seen.People[1].Name != nil || len(seen.Entries) != 2 {
		t.Errorf("sees %s", body)
	}
}

func TestAPublicLinkShowsOnlyTheTextsSinceThen(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	change := func(text string) {
		t.Helper()
		s.wait(time.Hour)
		c = omar.get(c)
		c = omar.propose(c, fmt.Sprintf(`{"kind":"change","version":%d,"change":{"text":%q,"details":"","outcomes":[{"id":%d,"label":"Yes"},{"id":%d,"label":"No"}]}}`,
			c.Version, text, c.Outcomes[0].ID, c.Outcomes[1].ID)).claim(t)
		c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	}
	change("It snows")
	c = omar.propose(c, askLink).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	change("It hails")
	if seen, _ := s.public(c); seen.Text != "It hails" || len(seen.Versions) != 1 || seen.Versions[0].Text != "It snows" {
		t.Errorf("texts %+v", seen)
	}
}
