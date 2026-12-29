package api

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/mail"
)

func (b *browser) inviteTo(g groups.View, name string) response {
	b.t.Helper()
	return b.send("POST", "/api/groups/"+g.ID+"/invitations", fmt.Sprintf(`{"username":%q}`, name))
}

// invitationTo returns the body with the first invitation to a group on the start page.
func (b *browser) invitationTo() string {
	b.t.Helper()
	all := b.tasks().GroupInvitations
	if len(all) == 0 {
		b.t.Fatal("no invitation to a group")
	}
	return fmt.Sprintf(`{"invitation":%d}`, all[0].ID)
}

// invitedTo lists the usernames, with a question mark for those who can still join.
func invitedTo(g groups.View) string {
	var list []string
	for _, i := range g.Invited {
		name := *i.Name
		if i.Username != nil {
			name = *i.Username
		}
		if i.Open {
			name += "?"
		}
		list = append(list, name)
	}
	return strings.Join(list, " ")
}

const (
	lookUpGroup  = "/api/groups/lookup"
	joinGroup    = "/api/groups/join"
	declineGroup = "/api/groups/decline"
)

func TestAnInvitationToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Friends")
	got := omar.inviteTo(g, " Devi ").group(t)
	if invitedTo(got) != "devi?" || got.Invited[0].ExpiresAt != s.time().Add(7*day).Unix() || membersOf(got) != "omar*" || got.Link != nil {
		t.Errorf("after inviting %+v", got)
	}
	omar.inviteTo(g, "devi").wantError(t, 400, "invalid_input")

	// The start page says who invites, but not to what
	tasks := devi.send("GET", "/api/tasks", "").body
	if all := devi.tasks().GroupInvitations; len(all) != 1 || *all[0].Inviter.Username != "omar" || strings.Contains(tasks, "Friends") {
		t.Errorf("tasks: %s", tasks)
	}
	which := devi.invitationTo()
	devi.send("POST", lookUpGroup, which).want(t, 200,
		`{"joined":null,"group":{"name":"Friends","members":[{"name":"omar","username":"omar"}]},"forOne":true}`)

	// The id is no secret, so it works for nobody else
	for _, path := range []string{lookUpGroup, joinGroup, declineGroup} {
		eve.send("POST", path, which).wantError(t, 410, "invitation_over")
		omar.send("POST", path, which).wantError(t, 410, "invitation_over")
	}
	s.browser().send("POST", lookUpGroup, which).wantError(t, 410, "invitation_over")
	for _, path := range []string{joinGroup, declineGroup} {
		s.browser().send("POST", path, which).wantError(t, 401, "not_logged_in")
	}

	for range 2 { // the first answer can get lost
		if got := devi.send("POST", joinGroup, which).group(t); membersOf(got) != "omar* devi" || got.Admin {
			t.Errorf("joined %+v", got)
		}
	}
	devi.send("POST", declineGroup, which).wantError(t, 410, "invitation_over")
	if got := omar.getGroup(g); invitedTo(got) != "" || len(devi.tasks().GroupInvitations) != 0 {
		t.Errorf("still invited: %+v", got)
	}
	omar.inviteTo(g, "devi").wantError(t, 400, "invalid_input")

	// Nobody comes back with an old one
	omar.removeMember(omar.getGroup(g), "devi").group(t)
	devi.send("POST", joinGroup, which).wantError(t, 410, "invitation_over")
	if invitedTo(omar.inviteTo(g, "devi").group(t)) != "devi?" {
		t.Error("cannot be invited again")
	}
}

func TestWhoCanBeInvitedToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	s.user("eve")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Friends")
	omar.inviteTo(g, "nobody").wantInvalid(t, "Nobody has the username nobody.")
	if got := omar.inviteTo(g, "eve").group(t); invitedTo(got) != "eve?" { // also a stranger
		t.Errorf("invited %+v", got.Invited)
	}
	omar.inviteTo(g, "omar").wantError(t, 400, "invalid_input")
	omar.inviteTo(g, "").wantError(t, 400, "invalid_input")

	// People of another group are known too
	s.groupOf(omar, chau)
	omar.inviteTo(g, "chau").group(t)

	// Only admins invite, and see who is invited
	g = s.groupOf(omar, devi)
	g = omar.inviteTo(g, "chau").group(t)
	path := fmt.Sprintf("/api/groups/%s/invitations", g.ID)
	one := fmt.Sprintf("%s/%d", path, g.Invited[0].ID)
	devi.inviteTo(g, "chau").wantError(t, 403, "not_allowed")
	devi.send("DELETE", one, "").wantError(t, 403, "not_allowed")
	chau.inviteTo(g, "devi").wantError(t, 404, "not_found")
	chau.send("DELETE", one, "").wantError(t, 404, "not_found")
	if res := devi.send("GET", "/api/groups/"+g.ID, ""); !strings.Contains(res.body, `"invited":[]`) {
		t.Errorf("a member sees who is invited: %s", res.body)
	}
}

func TestTheEndOfAnInvitationToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Friends")
	isOver := func(when, which string) {
		t.Helper()
		if n := len(devi.tasks().GroupInvitations); n != 0 {
			t.Errorf("%s: %d invitations", when, n)
		}
		for _, path := range []string{lookUpGroup, joinGroup, declineGroup} {
			devi.send("POST", path, which).wantError(t, 410, "invitation_over")
		}
	}

	omar.inviteTo(g, "devi").group(t)
	which := devi.invitationTo()
	devi.send("POST", declineGroup, which).want(t, 204, "")
	isOver("declined", which)
	if got := invitedTo(omar.getGroup(g)); got != "devi" {
		t.Errorf("declined: %q", got)
	}

	invited := omar.inviteTo(g, "devi").group(t) // takes the place of the one before
	which = devi.invitationTo()
	path := fmt.Sprintf("/api/groups/%s/invitations/%d", g.ID, invited.Invited[0].ID)
	other := omar.newGroup("Others")
	omar.send("DELETE", strings.Replace(path, g.ID, other.ID, 1), "").group(t)
	if got := invitedTo(omar.getGroup(g)); got != "devi?" {
		t.Errorf("withdrawn through another group: %q", got)
	}
	for range 2 {
		if got := omar.send("DELETE", path, "").group(t); invitedTo(got) != "" {
			t.Errorf("withdrawn: %+v", got.Invited)
		}
	}
	isOver("withdrawn", which)

	omar.inviteTo(g, "devi").group(t)
	which = devi.invitationTo()
	s.wait(7*day - time.Second)
	devi.send("POST", lookUpGroup, which).ok(t)
	s.wait(time.Second)
	isOver("after 7 days", which)
	if got := invitedTo(omar.getGroup(g)); got != "devi" {
		t.Errorf("after 7 days: %q", got)
	}

	// With the link they join as well
	omar.inviteTo(g, "devi").group(t)
	devi.send("POST", joinGroup, omar.linkTo(g)).group(t)
	if len(devi.tasks().GroupInvitations) != 0 || invitedTo(omar.getGroup(g)) != "" {
		t.Error("still invited")
	}

	// With the group and with either account
	omar.inviteTo(other, "devi").group(t)
	which = devi.invitationTo()
	omar.removeMember(omar.getGroup(other), "omar").want(t, 204, "")
	isOver("the group is gone", which)
	last := omar.newGroup("Last")
	omar.inviteTo(last, "devi").group(t)
	which = devi.invitationTo()
	omar.deleteAccount("omar")
	isOver("the inviter is gone", which)
}

func TestTheInviterDoesNotHearOfABlock(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi)
	s.posted()
	g := omar.newGroup("Friends")
	devi.send("PUT", "/api/blocks/omar", "").ok(t)
	if got := omar.inviteTo(g, "devi").group(t); invitedTo(got) != "devi?" {
		t.Errorf("omar sees %+v", got.Invited)
	}
	s.wantGroupMails()
	if len(devi.tasks().GroupInvitations) != 0 {
		t.Error("devi hears of it")
	}
	id := omar.getGroup(g).Invited[0].ID
	devi.send("POST", joinGroup, fmt.Sprintf(`{"invitation":%d}`, id)).wantError(t, 410, "invitation_over")
	devi.send("DELETE", "/api/blocks/omar", "").ok(t)
	devi.send("POST", joinGroup, devi.invitationTo()).group(t)
}

func TestLimitsOfInvitationsToGroups(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi) // an invitation too
	g := omar.newGroup("Friends")
	for range 19 {
		got := omar.inviteTo(g, "devi").group(t)
		omar.send("DELETE", fmt.Sprintf("/api/groups/%s/invitations/%d", g.ID, got.Invited[0].ID), "").group(t)
	}
	omar.inviteTo(g, "devi").wantError(t, 429, "too_many_invitations")
	s.wait(day)
	omar.inviteTo(g, "devi").group(t)
	s.query(`INSERT INTO users (key, email, username, created_at)
		WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 99) SELECT 'k' || i, 'u' || i, 'u' || i, 0 FROM n RETURNING 1`)
	s.query(fmt.Sprintf(`INSERT INTO group_members (group_id, user_id, joined_at) SELECT '%s', id, 0 FROM users WHERE email LIKE 'u%%' RETURNING 1`, g.ID))
	devi.send("POST", joinGroup, devi.invitationTo()).wantError(t, 409, "group_full")
	omar.inviteTo(g, "devi").wantError(t, 409, "group_full")
}

// wantGroupMails sends the mails about invitations to groups that wait.
func (s *site) wantGroupMails(to ...string) []mail.Message {
	s.t.Helper()
	before := len(s.mails)
	if err := s.groupInvitationMails.SendDue(s.t.Context()); err != nil {
		s.t.Fatal(err)
	}
	var got []string
	for _, m := range s.mails[before:] {
		got = append(got, strings.TrimSuffix(m.To, "@example.org"))
	}
	if strings.Join(got, " ") != strings.Join(to, " ") {
		s.t.Errorf("mails to %q, want %q", got, to)
	}
	return s.mails[before:]
}

func TestMailAboutAnInvitationToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Buy at evil.example")
	omar.inviteTo(g, "devi").group(t)
	m := s.wantGroupMails("devi")[0]
	s.wantGroupMails()
	_, off, found := strings.Cut(m.Body, "/invitations#")
	if !found {
		t.Fatalf("no link to turn it off: %s", m.Body)
	}
	off = strings.TrimSpace(off)
	want := "The user omar invites you to a group on HowSure.\n\n" +
		"See which one, and join or decline:\n" + s.url + "/groups/join#invitation=1\n\n" +
		"This invitation works until 22 January 2027, 08:00 UTC.\n\n" +
		"If you do not know omar, ignore this mail. You can block people in your account.\n" +
		mail.Footer("en", s.url, "you have an account there",
			mail.TurnedOffWith("en", "mails about invitations", s.url+"/invitations#"+off))
	if m.Subject != "omar invites you to a group" || m.Body != want {
		t.Errorf("got %s\n%s\nwant %s", m.Subject, m.Body, want)
	}

	// None for what is over by then
	devi.send("POST", declineGroup, devi.invitationTo()).want(t, 204, "")
	omar.inviteTo(g, "devi").group(t)
	devi.send("POST", joinGroup, devi.invitationTo()).group(t)
	s.wantGroupMails()

	// The link turns the mails about all invitations off
	s.browser().send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, off)).want(t, 204, "")
	omar.inviteTo(omar.newGroup("Others"), "devi").group(t)
	s.wantGroupMails()
	if len(devi.tasks().GroupInvitations) != 1 {
		t.Error("not on the start page")
	}
}

func TestExportHasTheInvitationsToGroups(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Friends")
	omar.inviteTo(g, "devi").group(t)
	for b, want := range map[*browser]string{
		omar: `"invited":[{"name":"devi","username":"devi","createdAt":"2027-01-15T08:00:00Z","expiresAt":"2027-01-22T08:00:00Z","open":true}]`,
		devi: `"groupInvitations":[{"inviter":{"name":"omar","username":"omar"},"createdAt":"2027-01-15T08:00:00Z","expiresAt":"2027-01-22T08:00:00Z","declinedAt":null}]`,
	} {
		if body := b.send("GET", "/api/me/export", "").body; !strings.Contains(body, want) {
			t.Errorf("got %s\nwant %s", body, want)
		}
	}
}

func TestOldInvitationsToGroupsAreDeleted(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.wagerOf(omar, devi)
	g := omar.newGroup("Friends")
	omar.inviteTo(g, "devi").group(t)
	for _, tt := range []struct {
		wait time.Duration
		want string
	}{{36 * day, "devi"}, {2 * day, ""}} {
		s.wait(tt.wait)
		if err := s.invitationMails.CleanUp(t.Context(), s.time(), s.time()); err != nil {
			t.Fatal(err)
		}
		if got := invitedTo(omar.getGroup(g)); got != tt.want {
			t.Errorf("after %s: %q", tt.wait, got)
		}
	}
}

// An invitation shows the username only, like every one from somebody with whom one has nothing in common.
func TestAnInvitationToAGroupShowsNoPicture(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	common := s.groupOf(omar, devi)
	omar.send("PUT", "/api/me/picture", jpegOf(t, 64, 64)).ok(t)
	omar.inviteTo(omar.newGroup("Friends"), "devi").group(t)
	devi.removeMember(devi.getGroup(common), "devi").want(t, 204, "")
	if _, sees := devi.pictures(t)["omar"]; sees {
		t.Error("devi sees it")
	}
}

// linkFor invites somebody by a name that only the user knows, and returns the body with the token.
func (b *browser) linkFor(g groups.View, name string) (groups.View, string) {
	b.t.Helper()
	got := b.send("POST", "/api/groups/"+g.ID+"/invitations", fmt.Sprintf(`{"name":%q}`, name)).group(b.t)
	return got, fmt.Sprintf(`{"token":%q}`, *got.Invited[len(got.Invited)-1].Token)
}

func TestALinkForOnePersonToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := omar.newGroup("Friends")
	got, link := omar.linkFor(g, " Devi from work ")
	if i := got.Invited[0]; *i.Name != "Devi from work" || i.Username != nil || !i.Open || got.Link != nil {
		t.Errorf("invited %+v", i)
	}
	omar.send("POST", "/api/groups/"+g.ID+"/invitations", `{"name":"devi from work"}`).wantInvalid(t, "is invited already")
	omar.send("POST", "/api/groups/"+g.ID+"/invitations", `{"name":" "}`).wantInvalid(t, "needs a name")

	// By mail too, which does not say which group it is
	omar.mail(link, "devi@example.net").want(t, 204, "")
	s.auth.Wait()
	mail := s.mails[len(s.mails)-1]
	if mail.To != "devi@example.net" || mail.Subject != "omar invites you to a group" ||
		!strings.Contains(mail.Body, "/groups/join#") || strings.Contains(mail.Body, "Friends") {
		t.Errorf("mail %+v", mail)
	}
	eve.mail(link, "devi@example.net").wantError(t, 410, "invitation_over")

	s.browser().send("POST", lookUpGroup, link).want(t, 200, `{"joined":null,"group":null,"forOne":true}`)
	for range 2 { // the first answer can get lost
		if after := devi.send("POST", joinGroup, link).group(t); membersOf(after) != "omar* devi" {
			t.Errorf("joined %+v", after)
		}
	}
	// It works once, and shows nobody who has used it
	for _, path := range []string{lookUpGroup, joinGroup, declineGroup} {
		eve.send("POST", path, link).wantError(t, 410, "invitation_over")
	}
	if after := omar.getGroup(g); len(after.Invited) != 0 {
		t.Errorf("still invited: %+v", after.Invited)
	}
	omar.removeMember(omar.getGroup(g), "devi").group(t)
	devi.send("POST", joinGroup, link).wantError(t, 410, "invitation_over")
}

func TestTheEndOfALinkForOnePerson(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := omar.newGroup("Friends")
	_, link := omar.linkFor(g, "Devi")
	s.browser().send("POST", declineGroup, link).want(t, 204, "") // without an account
	devi.send("POST", joinGroup, link).wantError(t, 410, "invitation_over")
	if got := omar.getGroup(g); invitedTo(got) != "Devi" || got.Invited[0].Token != nil {
		t.Errorf("after a no %+v", got.Invited)
	}
	got, link := omar.linkFor(g, "Devi") // takes the place of the old one
	if invitedTo(got) != "Devi?" {
		t.Errorf("again %+v", got.Invited)
	}
	s.wait(7 * day)
	devi.send("POST", joinGroup, link).wantError(t, 410, "invitation_over")
	got, link = omar.linkFor(g, "Devi")
	omar.send("DELETE", fmt.Sprintf("/api/groups/%s/invitations/%d", g.ID, got.Invited[0].ID), "").group(t)
	devi.send("POST", joinGroup, link).wantError(t, 410, "invitation_over")

	// The link of the group is for everybody, so nobody can say no for the others
	all := omar.send("POST", "/api/groups/"+g.ID+"/link", "").group(t)
	devi.send("POST", declineGroup, fmt.Sprintf(`{"token":%q}`, all.Link.Token)).wantError(t, 410, "invitation_over")

	// An invitation in the app is used up too
	omar.inviteTo(g, "devi").group(t)
	_, link = omar.linkFor(g, "Devi again")
	if after := devi.send("POST", joinGroup, link).group(t); membersOf(after) != "omar* devi" {
		t.Errorf("joined %+v", after)
	}
	if after := omar.getGroup(g); len(after.Invited) != 0 {
		t.Errorf("still invited: %+v", after.Invited)
	}
}
