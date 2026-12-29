package api

import (
	"bytes"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// posted sends the mails about invitations that wait, and returns them by address, as they go out in any order.
func (s *site) posted() []mail.Message {
	s.t.Helper()
	before := len(s.mails)
	if err := s.invitationMails.SendDue(s.t.Context()); err != nil {
		s.t.Fatal(err)
	}
	mails := s.mails[before:]
	slices.SortFunc(mails, func(a, b mail.Message) int { return strings.Compare(a.To, b.To) })
	return mails
}

func (s *site) wantPosted(to ...string) []mail.Message {
	s.t.Helper()
	mails := s.posted()
	var got []string
	for _, m := range mails {
		got = append(got, strings.TrimSuffix(m.To, "@example.org"))
	}
	if strings.Join(got, " ") != strings.Join(to, " ") {
		s.t.Errorf("mails to %q, want %q", got, to)
	}
	return mails
}

func TestInvitationMail(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("chau")
	omar.send("PATCH", "/api/me", `{"displayName":"Buy at evil.example"}`)
	c := omar.offer(omar.create(with(rain, `"details":"Buy more"`)),
		roundWith(baani, byName("devi"), byMail("Chau@example.org"), byMail("nobody@example.org"), byLink("devi 2")))
	if len(s.mails) != 3 { // the logins
		t.Error("the answer waited for a mail")
	}
	mails := s.wantPosted("chau", "devi")
	s.wantPosted()
	off := regexp.MustCompile(`/invitations#(\w{26})\n`).FindStringSubmatch(mails[1].Body)
	if off == nil {
		t.Fatalf("no link to turn it off: %s", mails[1].Body)
	}
	if want := (mail.Message{
		To:      "devi@example.org",
		Subject: "omar invites you to a wager",
		Body: "The user omar invites you to a wager on HowSure.\n\n" +
			"See what it is about, and join or decline:\n" + s.url + "/join#" + *c.Waiting.Invitations[0].Token + "\n\n" +
			"This link works until 22 January 2027, 08:00 UTC.\n\n" +
			"If you do not know omar, ignore this mail. You can block people in your account.\n" +
			mail.Footer("en", s.url, "you have an account there",
				mail.TurnedOffWith("en", "mails about invitations", s.url+"/invitations#"+off[1])),
		Unsubscribe: s.url + "/api/unsubscribe/invitations/" + off[1],
	}); mails[1] != want {
		t.Errorf("got %+v\nwant %+v", mails[1], want)
	}
	if strings.Contains(s.content(), "nobody@example.org") || strings.Contains(s.content(), off[1]) {
		t.Error("the address or the token is stored")
	}

	// Renewing sends the new link
	path := "/api/claims/" + c.ID + "/invitations"
	renewed := omar.send("POST", fmt.Sprintf("%s/%d", path, c.Waiting.Invitations[0].ID), `{}`).claim(t)
	if mails := s.wantPosted("devi"); !strings.Contains(mails[0].Body, *renewed.Waiting.Invitations[0].Token) {
		t.Errorf("the old link: %s", mails[0].Body)
	}

	// The link turns only these mails off, without a login
	b := s.browser()
	for range 2 {
		b.send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, off[1])).want(t, 204, "")
	}
	for _, wrong := range []string{"", "UNKNOWN", *c.Waiting.Invitations[0].Token} {
		b.send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, wrong)).wantError(t, 410, "link_over")
	}
	if got := devi.send("GET", "/api/me", "").body; !strings.Contains(got, `"remindResult":true,"mailInvitation":false`) {
		t.Errorf("devi: %s", got)
	}
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	s.wantPosted()
	if n := len(devi.tasks().Invitations); n != 2 {
		t.Errorf("%d invitations on the start page", n)
	}
	devi.send("PATCH", "/api/me", `{"mailInvitation":true,"remindResult":false}`)
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	s.wantPosted("devi")

	export := devi.send("GET", "/api/me/export", "").body
	if !strings.Contains(export, `"mailInvitation":true`) || strings.Count(export, `{"sentAt":"2027-01-15T08:00:00Z"}`) != 3 {
		t.Errorf("export: %s", export)
	}
}

// Nothing that is over by the time of the mail is worth one.
func TestNoMailForAnInvitationThatIsOver(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	invited := func() claims.View {
		return omar.offer(omar.create(rain), roundWith(baani, byName("devi"), byLink("Eve")))
	}
	c := invited()
	omar.uninvite(c, 0, "waits").claim(t)
	c = invited()
	omar.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	c = invited()
	omar.start(c).claim(t)
	c = invited()
	devi.send("POST", "/api/invitations/decline", token(c, 0)).want(t, 204, "")
	c = invited()
	devi.join(token(c, 1), devisBet).claim(t) // with the other link
	c = invited()
	devi.join(token(c, 0), devisBet).claim(t)
	s.wantPosted()
	invited()
	s.wait(7 * 24 * time.Hour)
	s.wantPosted()
	invited()
	devi.deleteAccount("devi")
	s.wantPosted()
}

// The inviter must get the same from the start to the end, whoever they invite.
func TestTheInviterNoticesNothing(t *testing.T) {
	ids := regexp.MustCompile(`[A-Z2-7]{26}`)
	story := func(prepare func(s *site)) string {
		s := newSite(t)
		omar := s.user("omar")
		s.user("devi") // in all cases, so that the ids are the same
		prepare(s)
		var told []string
		tell := func(r response) claims.View {
			told = append(told, ids.ReplaceAllString(fmt.Sprintf("%d %s", r.status, r.body), "ID"))
			var c claims.View
			_ = json.Unmarshal([]byte(r.body), &c)
			return c
		}
		mails := func() {
			if err := s.invitationMails.SendDue(t.Context()); err != nil && s.mailError == nil {
				t.Fatal(err)
			}
		}
		see := func(c claims.View) {
			told = append(told, ids.ReplaceAllString(omar.everything(c), "ID"))
		}
		c := omar.create(rain)
		c = tell(omar.send("POST", "/api/claims/"+c.ID+"/rounds", roundWith(baani, byName("chau"), byMail("chau@example.org"))))
		mails()
		see(c)
		path := "/api/claims/" + c.ID + "/invitations"
		tell(omar.send("POST", path, byName("chau")))
		tell(omar.send("POST", fmt.Sprintf("%s/%d", path, c.Waiting.Invitations[0].ID), `{}`))
		mails()
		tell(omar.uninvite(c, 1, "waits"))
		s.wait(3 * 24 * time.Hour)
		see(c)
		tell(omar.send("GET", "/api/people", ""))
		s.wait(4 * 24 * time.Hour)
		see(c)
		s.concludeRounds()
		see(c)
		return strings.Join(told, "\n")
	}
	want := story(func(s *site) { s.user("chau") })
	for name, prepare := range map[string]func(*site){
		"blocked": func(s *site) {
			s.user("chau").send("PUT", "/api/blocks/omar", "").want(t, 200, `{"people":[{"name":"omar","username":"omar"}]}`)
		},
		"no mails wanted": func(s *site) { s.user("chau").send("PATCH", "/api/me", `{"mailInvitation":false,"mailResult":true}`) },
		"many mails today": func(s *site) {
			s.user("chau")
			s.tenMails("chau")
		},
		"a broken mail server": func(s *site) {
			s.user("chau")
			s.mailError = errors.New("no connection")
		},
	} {
		if got := story(prepare); got != want {
			t.Errorf("%s:\n%s\nwant\n%s", name, got, want)
		}
	}
}

// tenMails is what one person can get in a day.
func (s *site) tenMails(to string) {
	s.t.Helper()
	if err := s.store.Write(s.t.Context(), func(tx *store.Tx) error {
		user, err := tx.FindUser(to, "")
		for range 10 {
			err = errors.Join(err, tx.AddSentMail(store.InvitationMails, user, user, []byte(rand.Text()), s.time()))
		}
		return err
	}); err != nil {
		s.t.Fatal(err)
	}
}

// An account costs only a mail to an own address, so a new one must not start again from nothing.
func TestDeletingTheAccountGivesNoNewInvitations(t *testing.T) {
	s := newSite(t)
	devi, eve := s.user("devi"), s.user("eve")
	got := 0
	for i := range 5 {
		name := fmt.Sprintf("omar-%d", i)
		omar := s.userWith("omar@example.org", name)
		for range 20 {
			omar.send("POST", "/api/claims/"+omar.create(rain).ID+"/rounds", roundWith("", byName("devi")))
		}
		got += len(s.posted())
		devi.send("PUT", "/api/blocks/"+name, "")
		omar.deleteAccount("omar")
		s.wait(time.Hour) // for the limit of mails with a code
	}
	if got != 10 {
		t.Errorf("devi got %d mails", got)
	}
	omar := s.userWith("omar@example.org", "omar-6")
	omar.send("POST", "/api/claims/"+omar.create(rain).ID+"/rounds", roundWith("", byName("eve"))).
		wantError(t, 429, "too_many_invitations")

	// More accounts help neither: devi sees the others only on the start page
	eve.offer(eve.create(rain), roundWith("", byName("devi")))
	s.wantPosted()
	if n := len(devi.tasks().Invitations); n != 1 {
		t.Errorf("%d invitations on the start page", n)
	}

	// The address is gone, also as a hash that somebody could try to guess, and the rest is gone after a day
	omar.deleteAccount("omar")
	if strings.Contains(s.content(), "omar@") {
		t.Error("the address is still there")
	}
	plain := sha256.Sum256([]byte("omar@example.org"))
	if hashes := s.query(`SELECT hex(address_hash) FROM given_invitations`); len(hashes) != 21 ||
		strings.EqualFold(hashes[0], hex.EncodeToString(plain[:])) {
		t.Errorf("hashes: %q", hashes)
	}
	s.wait(24 * time.Hour)
	if err := s.invitationMails.CleanUp(t.Context(), s.time(), s.time()); err != nil {
		t.Fatal(err)
	}
	if n := s.query(`SELECT (SELECT count(*) FROM given_invitations) + (SELECT count(sender_hash) FROM sent_mails)`)[0]; n != "0" {
		t.Errorf("%s hashes are left", n)
	}
	eve.offer(eve.create(rain), roundWith("", byName("devi")))
	s.wantPosted("devi")
}

func TestBlocking(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.send("PATCH", "/api/me", `{"displayName":"Omar K."}`)
	open := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	common := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	devi.join(token(common, 0), devisBet).claim(t)
	s.wantPosted("devi")
	byID := fmt.Sprintf(`{"invitation":%d}`, open.Waiting.Invitations[0].ID)
	devi.offerOf(byID)

	const blocked = `{"people":[{"name":"Omar K.","username":"omar"}]}`
	devi.send("GET", "/api/blocks", "").want(t, 200, `{"people":[]}`)
	for _, name := range []string{"omar", "%20Omar"} { // twice is no error
		devi.send("PUT", "/api/blocks/"+name, "").want(t, 200, blocked)
	}
	devi.send("GET", "/api/blocks", "").want(t, 200, blocked)
	devi.send("PUT", "/api/blocks/devi", "").wantInvalid(t, "yourself")
	devi.send("PUT", "/api/blocks/nobody", "").want(t, 404, `{"error":{"code":"not_found","message":"Nobody has this username."}}`)

	// Neither the open invitation nor a new one
	omar.offer(omar.create(rain), roundWith("", byMail("devi@example.org")))
	s.wantPosted()
	if got := devi.everything(common); len(devi.tasks().Invitations) != 0 || strings.Contains(got, `"inviter"`) {
		t.Errorf("devi hears of it: %s", got)
	}
	for _, path := range []string{"lookup", "decline"} {
		s.isOver(t, devi.send("POST", "/api/invitations/"+path, byID))
	}
	s.isOver(t, devi.send("POST", "/api/invitations/join", with(byID, `"terms":"",`+devisBet)))
	// The wager that they have goes on, and omar sees nothing of it
	devi.get(common)
	omar.send("GET", "/api/blocks", "").want(t, 200, `{"people":[]}`)
	// The other way round, nothing is blocked
	devi.offer(devi.create(rain), roundWith("", byName("omar")))
	s.wantPosted("omar")
	// A link that devi opens is her own decision
	if joined := devi.join(token(open, 0), devisBet).claim(t); len(joined.Rounds) != 1 {
		t.Errorf("%+v", joined)
	}
	if export := devi.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"blocked":[{"username":"omar","since":"2027-01-15T08:00:00Z"}]`) {
		t.Errorf("export: %s", export)
	}

	// Afterwards the open ones are there again, without a mail
	for _, name := range []string{"omar", "omar", "nobody"} {
		devi.send("DELETE", "/api/blocks/"+name, "").want(t, 200, `{"people":[]}`)
	}
	s.wantPosted()
	if n := len(devi.tasks().Invitations); n != 1 {
		t.Errorf("%d invitations", n)
	}

	devi.send("PUT", "/api/blocks/omar", "").want(t, 200, blocked)
	omar.send("PUT", "/api/blocks/devi", "")
	omar.deleteAccount("omar")
	if n := s.query(`SELECT count(*) FROM blocks`)[0]; n != "0" {
		t.Errorf("%s blocks are left", n)
	}
}

func TestPeopleOfEarlierWagers(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	bo := s.user("bo-1")
	devi.send("PATCH", "/api/me", `{"displayName":"Bob"}`)
	const nobody = `{"people":[]}`
	c := omar.offer(omar.create(rain), roundWith(baani, byName("devi"), byLink("Chau"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	chau.join(token(c, 1), chausBet).claim(t)
	omar.send("GET", "/api/people", "").want(t, 200, nobody) // not revealed
	eve.send("POST", "/api/invitations/decline", token(c, 2)).want(t, 204, "")
	devis, chaus := `{"name":"Bob","username":"devi"}`, `{"name":"chau","username":"chau"}`
	omar.send("GET", "/api/people", "").want(t, 200, `{"people":[`+chaus+`,`+devis+`]}`)
	eve.send("GET", "/api/people", "").want(t, 200, nobody)

	s.wait(time.Hour)
	c = devi.offer(devi.create(rain), roundWith("", byName("omar"))) // the latest first, and each one once
	omar.join(token(c, 0), omarsBet).claim(t)
	c = omar.offer(omar.create(rain), roundWith("", byName("bo-1")))
	bo.join(token(c, 0), chausBet).claim(t)
	const bos = `{"name":"bo-1","username":"bo-1"}`
	omar.send("GET", "/api/people", "").want(t, 200, `{"people":[`+bos+`,`+devis+`,`+chaus+`]}`)

	chau.send("PUT", "/api/blocks/omar", "")
	omar.send("PUT", "/api/blocks/devi", "")
	omar.send("GET", "/api/people", "").want(t, 200, `{"people":[`+bos+`,`+chaus+`]}`)
	chau.send("GET", "/api/people", "").want(t, 200, `{"people":[`+devis+`]}`)
	bo.deleteAccount("bo-1")
	omar.send("GET", "/api/people", "").want(t, 200, `{"people":[`+chaus+`]}`)
}

func TestTwentyInvitationsADay(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("eve")
	five := []string{byName("devi"), byLink("A"), byLink("B"), byLink("C"), byMail("a@b.org")}
	first := omar.offer(omar.create(rain), roundWith("", five...))
	second := omar.offer(omar.create(rain), roundWith("", five...))
	// What does not work does not count, and neither does a request that comes twice
	c := omar.create(rain)
	path := "/api/claims/" + c.ID
	omar.send("POST", path+"/rounds", roundWith("", byLink("A"), byLink("B"), byLink("A"))).wantInvalid(t, "A is there already")
	body := with(roundWith("", five[:4]...), `"key":"abc"`)
	for range 2 {
		omar.send("POST", path+"/rounds", body).claim(t)
	}
	c = omar.get(c)
	renew := fmt.Sprintf("%s/invitations/%d", path, c.Waiting.Invitations[0].ID)
	for range 5 {
		omar.send("POST", renew, `{}`).claim(t)
	}
	// Nothing gives a place back
	omar.send("DELETE", "/api/claims/"+first.ID, "").want(t, 204, "")
	omar.stop(second, "/rounds/1").claim(t)
	before := omar.get(c)
	omar.send("POST", "/api/claims/"+second.ID+"/rounds", roundWith("", byLink("A"), byLink("B"))).
		wantError(t, 429, "too_many_invitations") // one is left
	omar.send("POST", path+"/invitations", byLink("Last")).claim(t)
	for _, res := range []response{
		omar.send("POST", renew, `{}`),
		omar.send("POST", path+"/invitations", byName("eve")),
	} {
		res.wantError(t, 429, "too_many_invitations")
	}
	if after := omar.get(c); *after.Waiting.Invitations[0].Token != *before.Waiting.Invitations[0].Token {
		t.Error("renewed")
	}
	devi.offer(devi.create(rain), roundWith("", byLink("A"))) // only omar is out of them
	omar.offer(omar.create(rain), `{"stakes":"eur","own":{`+omarsBet+`},"guests":[`+baani+`]}`)

	s.wait(24*time.Hour - time.Second)
	omar.send("POST", renew, `{}`).wantError(t, 429, "too_many_invitations")
	s.wait(time.Second)
	omar.send("POST", renew, `{}`).claim(t)
}

func TestTheLimitHoldsForRequestsAtTheSameMoment(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	var paths []string
	for range 5 {
		c := omar.offer(omar.create(rain), roundWith("", byLink("A"), byLink("B")))
		paths = append(paths, "/api/claims/"+c.ID+"/invitations")
	}
	var wg sync.WaitGroup
	for i := range 25 { // 10 are left
		wg.Go(func() { omar.send("POST", paths[i%5], byLink(fmt.Sprint("Person ", i))) })
	}
	wg.Wait()
	if n := s.query(`SELECT count(*) FROM invitations`)[0]; n != "20" {
		t.Errorf("%s invitations", n)
	}
}

func TestAddressesAndTokensOfInvitationsAreNotInTheLog(t *testing.T) {
	var log bytes.Buffer
	before := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&log, &slog.HandlerOptions{Level: slog.LevelDebug})))
	t.Cleanup(func() { slog.SetDefault(before) })
	s := newSite(t)
	omar := s.user("omar")
	s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byMail("devi@example.org"), byMail("nobody@example.org")))
	s.mailError = mail.ErrNoMailbox
	if err := s.invitationMails.SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(log.String(), "invitations refused") {
		t.Errorf("log: %s", &log)
	}
	for _, secret := range []string{"@example.org", *c.Waiting.Invitations[0].Token, "devi"} {
		if strings.Contains(log.String(), secret) {
			t.Errorf("%s is in the log: %s", secret, &log)
		}
	}
}

func (s *site) fiftyMailsOf(user string) {
	s.t.Helper()
	id, err := strconv.ParseInt(user, 10, 64)
	if err != nil {
		s.t.Fatal(err)
	}
	if err := s.store.Write(s.t.Context(), func(tx *store.Tx) (err error) {
		for range 50 {
			err = errors.Join(err, tx.AddSentMail(store.InvitationMails, id, id, []byte(rand.Text()), s.time()))
		}
		return err
	}); err != nil {
		s.t.Fatal(err)
	}
	s.query(`UPDATE sent_mails SET user_id = NULL WHERE user_id = ` + user + ` RETURNING 1`)
}

func TestUsernamesThatNobodyHas(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("eve")
	c := omar.create(rain)
	lookUp := func(name string) response {
		return omar.send("POST", "/api/people/lookup", fmt.Sprintf(`{"username":%q}`, name))
	}
	lookUp(" Devi ").want(t, 204, "")
	lookUp("nobody").wantInvalid(t, "Nobody has the username nobody.")
	omar.send("POST", "/api/claims/"+c.ID+"/rounds", roundWith(baani, byName("devi"), byName("nobody"))).wantInvalid(t, "Nobody has the username nobody.")
	waits := omar.offer(c, roundWith(baani, byName("devi")))
	omar.send("POST", "/api/claims/"+waits.ID+"/invitations", byName("nobody")).wantInvalid(t, "Nobody has the username nobody.")
	// Nobody tells who has blocked whom, nor that there was such a name
	devi.send("PUT", "/api/blocks/omar", "")
	lookUp("devi").want(t, 204, "")
	devi.send("PATCH", "/api/me", `{"username":"devi-2"}`)
	lookUp("devi").wantInvalid(t, "Nobody has the username devi.")

	s.wagerOf(omar, devi)
	for range 16 {
		lookUp("nobody").wantInvalid(t, "Nobody has")
	}
	// After that, also the answer for a name that somebody has would tell something, but not for a friend
	for _, name := range []string{"nobody", "eve"} {
		lookUp(name).wantError(t, 429, "too_many_names")
	}
	lookUp("devi-2").want(t, 204, "")
	devi.send("POST", "/api/people/lookup", `{"username":"eve"}`).want(t, 204, "")
	s.wait(24 * time.Hour)
	lookUp("eve").want(t, 204, "")
}
