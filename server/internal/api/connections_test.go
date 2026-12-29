package api

import (
	"fmt"
	"strings"
	"testing"
)

const secretName = "Omar the Great"

// Whoever is not connected sees the username wherever there is a person, and never the display name.
func TestStrangersSeeNoDisplayName(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	omar.send("PATCH", "/api/me", fmt.Sprintf(`{"displayName":%q}`, secretName)).ok(t)
	omar.send("PUT", "/api/me/picture", jpegOf(t, 64, 64)).ok(t)
	c := omar.offer(omar.create(rain), roundWith("", byName("devi"), byLink("Chau")))
	g := omar.newGroup("Choir")
	groupLink := omar.linkTo(g)

	hidden := func(where string, b *browser, method, path, body string) {
		t.Helper()
		r := b.send(method, path, body)
		if strings.Contains(r.body, secretName) || !strings.Contains(r.body, `"omar"`) {
			t.Errorf("%s: %d %s", where, r.status, r.body)
		}
	}
	hidden("start page", devi, "GET", "/api/tasks", "")
	hidden("link without a login", s.browser(), "POST", "/api/invitations/lookup", token(c, 1))
	hidden("link", chau, "POST", "/api/invitations/lookup", token(c, 1))
	hidden("group link", chau, "POST", "/api/groups/lookup", groupLink)
	hidden("block", eve, "PUT", "/api/blocks/omar", "")
	hidden("export", devi, "GET", "/api/me/export", "")

	// To wait together is not enough, also not in the lists
	devi.join(token(c, 0), devisBet).claim(t)
	hidden("waiting wager", devi, "GET", "/api/claims/"+c.ID, "")
	hidden("list", devi, "GET", "/api/claims?kind=wagers", "")
	if len(devi.pictures(t)) != 0 {
		t.Error("a wager that waits shows the picture")
	}

	// The start connects
	chau.join(token(c, 1), chausBet).claim(t)
	for _, path := range []string{"/api/claims/" + c.ID, "/api/claims?kind=wagers", "/api/people"} {
		if got := devi.send("GET", path, "").body; !strings.Contains(got, secretName) {
			t.Errorf("%s after the start: %s", path, got)
		}
	}
	if len(devi.pictures(t)) != 1 {
		t.Error("no picture after the start")
	}
}

// People in a wager that a group sees are strangers to the members who are in nothing with them.
func TestAGroupSeesNoNamesOfOutsiders(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	omar.send("PATCH", "/api/me", fmt.Sprintf(`{"displayName":%q}`, secretName)).ok(t)
	c := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	g := s.groupOf(devi, chau)
	s.query(fmt.Sprintf(`INSERT INTO shares (group_id, claim_id, created_at) VALUES ('%s', '%s', 1800000000) RETURNING 1`, g.ID, c.ID))
	for _, path := range []string{"/api/groups/" + g.ID, "/api/claims/" + c.ID} {
		got := chau.send("GET", path, "")
		got.ok(t)
		if strings.Contains(got.body, secretName) || !strings.Contains(got.body, `"omar"`) {
			t.Errorf("%s: %s", path, got.body)
		}
	}
}

func TestLeavingTheOnlyCommonGroupDisconnects(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.send("PUT", "/api/me/picture", jpegOf(t, 64, 64)).ok(t)
	g := s.groupOf(omar, devi)
	if len(devi.pictures(t)) != 1 {
		t.Error("a member sees no picture")
	}
	omar.removeMember(g, "devi")
	if len(devi.pictures(t)) != 0 {
		t.Error("devi has left, and still sees it")
	}
}
