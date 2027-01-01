package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
)

// siteWithAdmin has Ada, who runs it.
func siteWithAdmin(t *testing.T) (*site, *browser) {
	t.Helper()
	s := newSite(t, func(c *Config) { c.Admins = []string{"ada@example.org"} })
	return s, s.user("ada")
}

func changeFor(username, address, id, code string) string {
	return fmt.Sprintf(`{"username":%q,"email":%q,"confirmation":%q,"code":%q}`, username, address, id, code)
}

func TestOnlyAdminsOfTheSite(t *testing.T) {
	s, ada := siteWithAdmin(t)
	omar := s.user("omar")
	if !ada.me().Admin || omar.me().Admin {
		t.Error("not only ada is an admin")
	}
	before := len(s.mails)
	for path, body := range map[string]string{
		"address":         `{"username":"ada","email":"new@example.org"}`,
		"address/confirm": changeFor("ada", "new@example.org", "ID", "123456"),
		"group-admins":    `{"group":"G","username":"omar"}`,
	} {
		omar.send("POST", "/api/admin/"+path, body).wantError(t, 403, "not_allowed")
		s.browser().send("POST", "/api/admin/"+path, body).wantError(t, 401, "not_logged_in")
	}
	omar.send("GET", "/api/admin/statistics", "").wantError(t, 403, "not_allowed")
	if len(s.mails) != before {
		t.Error("a mail for somebody who is no admin")
	}
}

func TestStatisticsOfTheSite(t *testing.T) {
	s, ada := siteWithAdmin(t) // on 2027-01-15
	omar := s.user("omar")
	omar.create(rain)
	s.wait(20 * 24 * time.Hour)
	devi := s.user("devi")
	s.wagerOf(omar, devi)
	s.wait(11 * 24 * time.Hour)
	gone := s.user("gone")
	gone.create(rain)
	gone.confirm("deletion", gone.askFor("/api/me/deletion", ""), s.codeFor("gone@example.org"))

	res := ada.send("GET", "/api/admin/statistics", "")
	var got siteStatistics
	if err := json.Unmarshal([]byte(res.body), &got); err != nil || res.status != 200 {
		t.Fatalf("%d %s", res.status, res.body)
	}
	if want := (counts{3, 1, 1}); got.Total != want {
		t.Errorf("total %+v, want %+v", got.Total, want)
	}
	// The one wager has an owner, and one who has accepted the invitation
	if got.Accepted != 1 || got.Returning != 0 {
		t.Errorf("accepted %d, returning %d", got.Accepted, got.Returning)
	}
	if got.Active != 3 { // omar has come back, and ada is here now
		t.Errorf("%d active", got.Active)
	}
	if len(got.Months) != 12 || got.Months[0] != (monthCounts{"2027-02", counts{1, 1, 0}}) ||
		got.Months[1] != (monthCounts{"2027-01", counts{2, 0, 1}}) || got.Months[11] != (monthCounts{Month: "2026-03"}) {
		t.Errorf("months %+v", got.Months)
	}
	for _, private := range []string{"omar", "example.org", "rain"} {
		if strings.Contains(res.body, private) {
			t.Errorf("%s in %s", private, res.body)
		}
	}
	s.wait(31 * 24 * time.Hour)
	if res := ada.send("GET", "/api/admin/statistics", ""); !strings.Contains(res.body, `"active":1,`) {
		t.Errorf("who was not here for long: %s", res.body)
	}
}

func TestStatisticsCountWhoCameBackForAnotherWager(t *testing.T) {
	s, ada := siteWithAdmin(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	s.wagerOf(omar, devi)
	s.wagerOf(omar, chau)

	res := ada.send("GET", "/api/admin/statistics", "")
	var got siteStatistics
	if err := json.Unmarshal([]byte(res.body), &got); err != nil || res.status != 200 {
		t.Fatalf("%d %s", res.status, res.body)
	}
	if got.Accepted != 2 || got.Returning != 1 { // only omar is in both
		t.Errorf("accepted %d, returning %d", got.Accepted, got.Returning)
	}
}

func TestAnAdminChangesTheAddressOfAUser(t *testing.T) {
	s, ada := siteWithAdmin(t)
	omar := s.user("omar")
	devi := s.user("devi")
	const next = "new@example.org"
	for body, want := range map[string][2]any{
		`{"username":"nobody","email":"new@example.org"}`: {404, "not_found"},
		`{"username":" ","email":"new@example.org"}`:      {404, "not_found"},
		`{"username":"omar","email":"new"}`:               {400, "invalid_address"},
		`{"username":"omar","email":"omar@example.org"}`:  {400, "invalid_address"},
		`{"username":"omar","email":"devi@example.org"}`:  {409, "address_taken"},
	} {
		ada.send("POST", "/api/admin/address", body).wantError(t, want[0].(int), want[1].(string))
	}
	s.wait(time.Hour) // for the limit of mails

	before := len(s.mails)
	id := ada.askFor("/api/admin/address", `{"username":" Omar ","email":" New@Example.org "}`)
	if len(s.mails) != before+1 || s.mails[before].To != "ada@example.org" || !strings.Contains(s.mails[before].Body, "omar") {
		t.Fatalf("not only a mail to the admin: %+v", s.mails[before:])
	}
	code := s.codeFor("ada@example.org")
	ada.send("POST", "/api/admin/address/confirm", changeFor("omar", next, id, wrong(code))).wantError(t, 400, "wrong_code")
	// It is no code for the account of the admin, and one of those is none for this
	ada.confirm("email", id, code).wantError(t, 410, "confirmation_over")
	ada.confirm("deletion", id, code).wantError(t, 410, "confirmation_over")
	own := ada.askFor("/api/me/deletion", "")
	ada.send("POST", "/api/admin/address/confirm", changeFor("omar", next, own, s.codeFor("ada@example.org"))).wantError(t, 410, "confirmation_over")
	if omar.me().Email != "omar@example.org" {
		t.Fatal("changed without the code")
	}

	ada.send("POST", "/api/admin/address/confirm", changeFor("omar", next, id, code)).
		want(t, 200, `{"username":"omar","email":"new@example.org","told":true}`)
	omar.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
	devi.me()
	if !ada.me().Admin {
		t.Error("the admin is out")
	}
	if notice := s.lastText("omar@example.org"); strings.Contains(notice, next) || !strings.Contains(notice, "/contact") {
		t.Errorf("notice: %s", notice)
	}
	ada.send("POST", "/api/admin/address/confirm", changeFor("devi", "other@example.org", id, code)).wantError(t, 410, "confirmation_over")
	for _, m := range s.mails {
		if m.To == next {
			t.Errorf("a mail to the new address: %+v", m)
		}
	}
	again := s.browser()
	again.logIn(next)
	if m := again.me(); m.Username == nil || *m.Username != "omar" {
		t.Errorf("the new address leads to %+v", m)
	}
}

func TestTheOldMailboxIsGone(t *testing.T) {
	s, ada := siteWithAdmin(t)
	s.user("omar")
	s.wait(time.Hour)
	id := ada.askFor("/api/admin/address", `{"username":"omar","email":"new@example.org"}`)
	code := s.codeFor("ada@example.org")
	s.mailError = mail.ErrMaybeSent
	ada.send("POST", "/api/admin/address/confirm", changeFor("omar", "new@example.org", id, code)).
		want(t, 200, `{"username":"omar","email":"new@example.org","told":false}`)
}

func TestAnAdminHelpsAGroup(t *testing.T) {
	s, ada := siteWithAdmin(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("eve")
	g := s.groupOf(omar, devi)
	appoint := func(id, name string) response {
		return ada.send("POST", "/api/admin/group-admins", fmt.Sprintf(`{"group":%q,"username":%q}`, id, name))
	}
	appoint("NOTHING", "devi").wantError(t, 404, "not_found")
	appoint(g.ID, "eve").wantError(t, 404, "not_found")
	if devi.getGroup(g).Admin {
		t.Fatal("an admin already")
	}
	appoint(g.ID, "Devi ").want(t, 204, "")
	if !devi.getGroup(g).Admin {
		t.Error("no admin")
	}
	ada.send("GET", "/api/groups/"+g.ID, "").wantError(t, 404, "not_found") // it is still not theirs
}
