package api

import (
	"encoding/json"
	"fmt"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/groups"
)

func (r response) group(t *testing.T) groups.View {
	t.Helper()
	var g groups.View
	if err := json.Unmarshal([]byte(r.body), &g); err != nil || r.status != 200 {
		t.Fatalf("no group: %d %s", r.status, r.body)
	}
	return g
}

func (b *browser) newGroup(name string) groups.View {
	b.t.Helper()
	return b.send("POST", "/api/groups", fmt.Sprintf(`{"name":%q}`, name)).group(b.t)
}

func (b *browser) getGroup(g groups.View) groups.View {
	b.t.Helper()
	return b.send("GET", "/api/groups/"+g.ID, "").group(b.t)
}

func (b *browser) groups() []groups.Summary {
	b.t.Helper()
	res := b.send("GET", "/api/groups", "")
	var list struct{ Groups []groups.Summary }
	if err := json.Unmarshal([]byte(res.body), &list); err != nil || res.status != 200 {
		b.t.Fatalf("no groups: %d %s", res.status, res.body)
	}
	return list.Groups
}

// linkTo makes a new link and returns the body with its token.
func (b *browser) linkTo(g groups.View) string {
	b.t.Helper()
	link := b.send("POST", "/api/groups/"+g.ID+"/link", "").group(b.t).Link
	if link == nil {
		b.t.Fatal("no link")
	}
	return fmt.Sprintf(`{"token":%q}`, link.Token)
}

// memberPath is for somebody by the username that a page shows for them.
func (b *browser) memberPath(g groups.View, name string) string {
	b.t.Helper()
	for _, m := range g.Members {
		if *m.Username == name {
			return fmt.Sprintf("/api/groups/%s/members/%d", g.ID, m.ID)
		}
	}
	b.t.Fatalf("%s is not in %s", name, membersOf(g))
	return ""
}

func (b *browser) appoint(g groups.View, name string) response {
	b.t.Helper()
	return b.send("PATCH", b.memberPath(g, name), `{"admin":true}`)
}

func (b *browser) removeMember(g groups.View, name string) response {
	b.t.Helper()
	return b.send("DELETE", b.memberPath(g, name), "")
}

// groupOf is one of omar, whom the others have joined in this order.
func (s *site) groupOf(omar *browser, others ...*browser) groups.View {
	s.t.Helper()
	g := omar.newGroup("Friends")
	link := omar.linkTo(g)
	for _, b := range others {
		b.send("POST", "/api/groups/join", link).group(s.t)
	}
	return omar.getGroup(g)
}

// membersOf lists the usernames in the order of joining, with a star for admins.
func membersOf(g groups.View) string {
	var list []string
	for _, m := range g.Members {
		name := *m.Username
		if m.Admin {
			name += "*"
		}
		list = append(list, name)
	}
	return strings.Join(list, " ")
}

func TestAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	devi.send("PATCH", "/api/me", `{"displayName":"Devi D."}`)
	if got := omar.groups(); got == nil || len(got) != 0 {
		t.Errorf("groups at first: %+v", got)
	}
	g := omar.newGroup("  Chess \u200b club ")
	if g.Name != "Chess club" || !g.Admin || g.Link != nil || membersOf(g) != "omar*" || !g.Members[0].You {
		t.Errorf("new group %+v", g)
	}
	link := omar.linkTo(g)
	joined := devi.send("POST", "/api/groups/join", link)
	if got := joined.group(t); got.Admin || got.Link != nil || membersOf(got) != "omar* devi" || *got.Members[1].Name != "Devi D." ||
		got.Members[0].You || !got.Members[1].You {
		t.Errorf("devi has joined %+v", got)
	}
	eve.send("POST", "/api/groups/join", link).group(t)

	// The answer can get lost, so a second time is no error
	if again := devi.send("POST", "/api/groups/join", link); again.status != 200 || membersOf(again.group(t)) != "omar* devi eve" {
		t.Errorf("again: %+v", again)
	}
	omar.newGroup("a group of one")
	want := []groups.Summary{{ID: omar.groups()[0].ID, Name: "a group of one", Members: 1, Admin: true, Usernames: []string{}, Names: []string{}},
		{ID: g.ID, Name: "Chess club", Members: 3, Admin: true, Usernames: []string{"devi", "eve"}, Names: []string{"Devi D.", "eve"}}}
	if got := omar.groups(); !reflect.DeepEqual(got, want) {
		t.Errorf("groups %+v, want %+v", got, want)
	}
	if got := devi.groups(); len(got) != 1 || got[0].Admin || got[0].Members != 3 {
		t.Errorf("groups of devi %+v", got)
	}

	renamed := omar.send("PATCH", "/api/groups/"+g.ID, `{"name":"Go club"}`).group(t)
	if renamed.Name != "Go club" || devi.getGroup(g).Name != "Go club" {
		t.Errorf("renamed %+v", renamed)
	}
	for name, message := range map[string]string{"": "needs a name", " \u200b ": "needs a name", strings.Repeat("é", 51): "50"} {
		for _, req := range [][2]string{{"POST", "/api/groups"}, {"PATCH", "/api/groups/" + g.ID}} {
			res := omar.send(req[0], req[1], fmt.Sprintf(`{"name":%q}`, name))
			if res.wantError(t, 400, "invalid_input"); !strings.Contains(res.body, message) {
				t.Errorf("%q: %s", name, res.body)
			}
		}
	}
	omar.newGroup(strings.Repeat("é", 50))
}

// Nobody can find out from outside that there is a group, and members see no more of each other than their names.
func TestWhoSeesAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve, nobody := s.user("omar"), s.user("devi"), s.user("eve"), s.browser()
	g := s.groupOf(omar, devi)
	token := omar.linkTo(g)
	path := "/api/groups/" + g.ID
	const name, admin = `{"name":"x"}`, `{"admin":true}`
	requests := [][3]string{
		{"GET", path, ""}, {"PATCH", path, name}, {"POST", path + "/link", ""},
		{"PATCH", omar.memberPath(g, "omar"), admin}, {"DELETE", omar.memberPath(g, "omar"), ""}, {"DELETE", path + "/members/999", ""},
	}
	for _, r := range requests {
		inside := eve.send(r[0], r[1], r[2])
		inside.wantError(t, 404, "not_found")
		if unknown := eve.send(r[0], strings.Replace(r[1], g.ID, "nothing", 1), r[2]); unknown.body != inside.body {
			t.Errorf("%s %s tells that the group exists: %s, not %s", r[0], r[1], inside.body, unknown.body)
		}
		nobody.send(r[0], r[1], r[2]).wantError(t, 401, "not_logged_in")
		omar.send(r[0], r[1], r[2], "X-Account", eve.key()).wantError(t, 409, "other_account")
	}
	for _, r := range [][3]string{{"GET", "/api/groups", ""}, {"POST", "/api/groups", name}, {"POST", "/api/groups/join", token}} {
		nobody.send(r[0], r[1], r[2]).wantError(t, 401, "not_logged_in")
	}
	// A member who is no admin
	for _, r := range requests[1:] {
		devi.send(r[0], r[1], r[2]).wantError(t, 403, "not_allowed")
	}
	if got := omar.getGroup(g); got.Name != "Friends" || membersOf(got) != "omar* devi" || got.Link == nil {
		t.Errorf("somebody has changed it: %+v", got)
	}
	for _, res := range []response{omar.send("GET", path, ""), devi.send("GET", path, ""), eve.send("POST", "/api/groups/lookup", token)} {
		if strings.Contains(res.body, "example.org") || strings.Contains(res.body, devi.key()) {
			t.Errorf("too much: %s", res.body)
		}
	}
	if res := devi.send("GET", path, ""); strings.Contains(res.body, "token") || !strings.Contains(res.body, `"link":null`) {
		t.Errorf("the link is for admins: %s", res.body)
	}
}

func TestLookingUpAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, nobody, nameless := s.user("omar"), s.user("devi"), s.browser(), s.browser()
	nameless.logIn("nameless@example.org")
	g := s.groupOf(omar)
	token := omar.linkTo(g)
	const lookup = "/api/groups/lookup"
	// Whoever has only found the link hears nothing but that it works
	for _, b := range []*browser{nobody, nameless} {
		b.send("POST", lookup, token).want(t, 200, `{"joined":null,"group":null,"forOne":false}`)
	}
	devi.send("POST", lookup, token).want(t, 200,
		`{"joined":null,"group":{"name":"Friends","members":[{"name":"omar","username":"omar"}]},"forOne":false}`)
	if len(devi.groups()) != 0 || membersOf(omar.getGroup(g)) != "omar*" {
		t.Error("to look is not to join")
	}
	omar.send("POST", lookup, token).want(t, 200, fmt.Sprintf(
		`{"joined":%q,"group":{"name":"Friends","members":[{"name":"omar","username":"omar"}]},"forOne":false}`, g.ID))
	nameless.send("POST", "/api/groups/join", token).wantError(t, 409, "username_missing")
	for _, body := range []string{`{"token":""}`, `{"token":"x"}`, `{"token":"` + g.ID + `"}`} {
		for _, b := range []*browser{devi, nobody} {
			b.send("POST", lookup, body).wantError(t, 410, "invitation_over")
		}
		devi.send("POST", "/api/groups/join", body).wantError(t, 410, "invitation_over")
	}
}

func TestTheLinkToAGroupEnds(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	works := func(when, token string, want bool) {
		t.Helper()
		status := map[bool]int{true: 200, false: 410}[want]
		if got := eve.send("POST", "/api/groups/lookup", token).status; got != status {
			t.Errorf("%s: %d, want %d", when, got, status)
		}
	}
	g := s.groupOf(omar, devi)
	first := omar.linkTo(g)
	second := omar.linkTo(g)
	works("the one before", first, false)
	works("the new one", second, true)
	if l := omar.getGroup(g).Link; l == nil || !strings.Contains(second, l.Token) || l.ExpiresAt != s.time().Add(7*day).Unix() {
		t.Errorf("link %+v", l)
	}
	s.wait(7*day - time.Second)
	works("in the last second", second, true)
	s.wait(time.Second)
	works("after 7 days", second, false)
	eve.send("POST", "/api/groups/join", second).wantError(t, 410, "invitation_over")
	if l := omar.getGroup(g).Link; l != nil {
		t.Errorf("shows a link that is over: %+v", l)
	}

	// Whoever is removed could come back with it at once
	third := omar.linkTo(g)
	removed := omar.removeMember(g, "devi").group(t)
	if removed.Link != nil || membersOf(removed) != "omar*" {
		t.Errorf("after removing %+v", removed)
	}
	works("after removing somebody", third, false)
	devi.send("GET", "/api/groups/"+g.ID, "").wantError(t, 404, "not_found")
	if len(devi.groups()) != 0 {
		t.Error("devi still has the group")
	}

	// But not if somebody leaves
	fourth := omar.linkTo(g)
	g = devi.send("POST", "/api/groups/join", fourth).group(t)
	devi.removeMember(g, "devi").want(t, 204, "")
	works("after somebody has left", fourth, true)
	omar.removeMember(g, "omar").want(t, 204, "")
	works("without a group", fourth, false)
}

func TestAdmins(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, devi, eve)
	if got := omar.appoint(g, "devi").group(t); membersOf(got) != "omar* devi* eve" {
		t.Errorf("appointed: %+v", got)
	}
	omar.appoint(g, "devi").group(t) // is one already
	omar.send("PATCH", "/api/groups/"+g.ID+"/members/999", `{"admin":true}`).wantError(t, 404, "not_found")
	omar.send("PATCH", "/api/groups/"+g.ID+"/members/devi", `{"admin":true}`).wantError(t, 404, "not_found")
	for _, body := range []string{`{"admin":false}`, `{}`} {
		omar.send("PATCH", omar.memberPath(g, "devi"), body).wantError(t, 400, "invalid_request")
	}
	devi.linkTo(g)

	// All admins are equal, also the one who has made the group
	if got := devi.removeMember(g, "omar").group(t); membersOf(got) != "devi* eve" {
		t.Errorf("removed: %+v", got)
	}
	// Another admin may have been faster
	if got := devi.removeMember(g, "omar").group(t); membersOf(got) != "devi* eve" {
		t.Errorf("removed again: %+v", got)
	}
}

// Names change. A page that is still open must mean the same person.
func TestAPageWithOldNamesInAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	page := s.groupOf(omar, devi, eve)
	link := omar.linkTo(page)
	eve.send("PATCH", "/api/me", `{"username":"eve-2"}`)
	if got := omar.appoint(page, "eve").group(t); membersOf(got) != "omar* devi eve-2*" {
		t.Errorf("appointed: %s", membersOf(got))
	}
	if got := omar.removeMember(page, "eve").group(t); membersOf(got) != "omar* devi" {
		t.Errorf("removed: %s", membersOf(got))
	}
	eve.send("POST", "/api/groups/lookup", link).wantError(t, 410, "invitation_over")
	omar.send("PATCH", "/api/me", `{"username":"omar-2"}`)
	omar.removeMember(page, "omar").want(t, 204, "")
	if got := devi.groups(); len(got) != 1 || !got[0].Admin || got[0].Members != 1 {
		t.Errorf("groups of devi: %+v", got)
	}

	// Whoever joins next is somebody else, also if the last one has gone
	page = s.groupOf(omar, devi)
	link = omar.linkTo(page)
	devi.removeMember(page, "devi").want(t, 204, "")
	eve.send("POST", "/api/groups/join", link).group(t)
	omar.appoint(page, "devi").wantError(t, 404, "not_found")
	// Whoever has just left still has the link too
	if got := omar.removeMember(page, "devi").group(t); membersOf(got) != "omar-2* eve-2" || got.Link != nil {
		t.Errorf("removed after leaving: %+v", got)
	}
	devi.send("POST", "/api/groups/join", link).wantError(t, 410, "invitation_over")
}

// The first of those who are there, not of those who were.
func TestTheNextAdmin(t *testing.T) {
	leave := func(b *browser, g groups.View, name string) { b.removeMember(g, name).want(b.t, 204, "") }
	remove := func(b *browser, _ groups.View, name string) { b.deleteAccount(name) }
	for name, end := range map[string]func(*browser, groups.View, string){"leaves": leave, "deletes the account": remove} {
		t.Run(name, func(t *testing.T) {
			s := newSite(t)
			omar, chau, devi, eve := s.user("omar"), s.user("chau"), s.user("devi"), s.user("eve")
			g := s.groupOf(omar, eve, devi, chau) // in the same second, and not in the order of the accounts
			token := omar.linkTo(g)
			end(omar, g, "omar")
			if got := membersOf(chau.getGroup(g)); got != "eve* devi chau" {
				t.Errorf("after omar: %s", got)
			}
			eve.appoint(g, "chau").group(t)
			end(eve, g, "eve")
			if got := membersOf(devi.getGroup(g)); got != "devi chau*" {
				t.Errorf("there is an admin still: %s", got)
			}
			end(devi, g, "devi")
			end(chau, g, "chau")
			if n := s.query(`SELECT (SELECT count(*) FROM groups) + (SELECT count(*) FROM group_members)`)[0]; n != "0" {
				t.Errorf("%s rows of an empty group", n)
			}
			s.user("baani").send("POST", "/api/groups/join", token).wantError(t, 410, "invitation_over")
		})
	}
}

func TestAdminsWhoLeaveAtTheSameMoment(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	names := map[*browser]string{omar: "omar", devi: "devi", eve: "eve"}
	for range 10 {
		g := s.groupOf(omar, devi, eve)
		omar.appoint(g, "devi").group(t)
		codes := atOnce(func(b *browser) response { return b.removeMember(g, names[b]) }, omar, devi)
		if got := membersOf(eve.getGroup(g)); got != "eve*" || !slices.Equal(codes, []int{204, 204}) {
			t.Errorf("%d: %s", codes, got)
		}
		// Each removes the other: one of them is faster
		g = s.groupOf(omar, devi, eve)
		omar.appoint(g, "devi").group(t)
		other := map[*browser]string{omar: "devi", devi: "omar"}
		codes = atOnce(func(b *browser) response { return b.removeMember(g, other[b]) }, omar, devi)
		slices.Sort(codes)
		if got := membersOf(eve.getGroup(g)); got != "omar* eve" && got != "devi* eve" || !slices.Equal(codes, []int{200, 404}) {
			t.Errorf("%d: %s", codes, got)
		}
		// The last two
		g = s.groupOf(omar, devi)
		atOnce(func(b *browser) response { return b.removeMember(g, names[b]) }, omar, devi)
		if n := s.query(`SELECT count(*) FROM groups WHERE id = '` + g.ID + `'`)[0]; n != "0" {
			t.Error("an empty group is left")
		}
	}
}

// A block is about being asked. To say more would tell the other one of it.
func TestABlockAndGroups(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, eve)
	devi.send("PUT", "/api/blocks/omar", "")
	eve.send("PUT", "/api/blocks/devi", "")
	token := omar.linkTo(g)
	for _, b := range []*browser{devi, omar} {
		if res := b.send("POST", "/api/groups/lookup", token); strings.Contains(res.body, "block") || !strings.Contains(res.body, `"eve"`) {
			t.Errorf("lookup: %s", res.body)
		}
	}
	devi.send("POST", "/api/groups/join", token).group(t)
	for _, b := range []*browser{omar, devi, eve} {
		if got := membersOf(b.getGroup(g)); got != "omar* eve devi" {
			t.Errorf("members %s", got)
		}
	}
}

func TestLimitsOfGroups(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar)
	token := omar.linkTo(g)
	fill := func(group string, n int) {
		s.query(fmt.Sprintf(`INSERT INTO users (key, email, username, created_at)
			WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < %d) SELECT 'k' || i, 'u' || i, 'u' || i, 0 FROM n RETURNING 1`, n))
		s.query(fmt.Sprintf(`INSERT INTO group_members (group_id, user_id, joined_at) SELECT '%s', id, 0 FROM users WHERE email LIKE 'u%%' RETURNING 1`, group))
	}
	fill(g.ID, 98)
	devi.send("POST", "/api/groups/join", token).group(t)
	eve.send("POST", "/api/groups/join", token).wantError(t, 409, "group_full")
	devi.send("POST", "/api/groups/join", token).group(t) // is in it

	for range 50 {
		eve.newGroup("One of many")
	}
	eve.send("POST", "/api/groups", `{"name":"One more"}`).wantError(t, 409, "too_many_groups")
	devi.removeMember(devi.getGroup(g), "devi").want(t, 204, "")
	eve.send("POST", "/api/groups/join", token).wantError(t, 409, "too_many_groups")
	eve.removeMember(eve.getGroup(groups.View{ID: eve.groups()[0].ID}), "eve").want(t, 204, "")
	eve.send("POST", "/api/groups/join", token).group(t)
}

func TestExportHasTheGroups(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := omar.newGroup("Friends")
	omar.newGroup("Only for omar")
	link := omar.linkTo(g)
	s.wait(time.Hour)
	devi.send("POST", "/api/groups/join", link).group(t)
	res := devi.send("GET", "/api/me/export", "")
	want := `"groups":[{"name":"Friends","createdAt":"2027-01-15T08:00:00Z","joinedAt":"2027-01-15T09:00:00Z","admin":false,` +
		`"members":[{"name":"omar","username":"omar","admin":true},{"name":"devi","username":"devi","admin":false}],"invited":[],"withdrawn":[]}]`
	if !strings.Contains(res.body, want) || strings.Contains(res.body, "Only for") {
		t.Errorf("got %s\nwant %s", res.body, want)
	}
	if token := omar.getGroup(g).Link.Token; strings.Contains(omar.send("GET", "/api/me/export", "").body, token) {
		t.Error("whoever reads the file could join")
	}
}
