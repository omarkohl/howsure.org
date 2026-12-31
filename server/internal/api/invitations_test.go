package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log/slog"
	"regexp"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// Everybody's numbers, max bet and note can be told apart, so that a test can look for them in any answer.
const (
	omarsBet = `"probabilities":[8123,1877],"maxBet":4321,"note":"omars secret"`
	devisBet = `"probabilities":[3456,6544],"maxBet":2468,"note":"devis secret"`
	chausBet = `"probabilities":[1234,8766],"maxBet":9753,"note":"chaus secret"`
	guestBet = `"probabilities":[6111,3889],"maxBet":1357,"note":"guests secret"`
)

// secrets are the ways in which a bet can show up, also in percent in the export.
var secrets = map[string][]string{
	"omar":  {"8123", "81.23", "1877", "18.77", "4321", "43.21", "omars secret"},
	"devi":  {"3456", "34.56", "6544", "65.44", "2468", "24.68", "devis secret"},
	"chau":  {"1234", "12.34", "8766", "87.66", "9753", "97.53", "chaus secret"},
	"Baani": {"6111", "61.11", "3889", "38.89", "1357", "13.57", "guests secret"},
}

func byLink(name string) string { return fmt.Sprintf(`{"kind":"link","text":%q}`, name) }

func byName(name string) string { return fmt.Sprintf(`{"kind":"username","text":%q}`, name) }

// byMail calls the person as they are called before the @, which is no secret in these tests.
func byMail(address string) string {
	name, _, _ := strings.Cut(address, "@")
	return byMailAs(address, "mail of "+strings.ToLower(name))
}

func byMailAs(address, name string) string {
	return fmt.Sprintf(`{"kind":"email","text":%q,"name":%q}`, address, name)
}

// roundWith is a bet of omar that waits for the invited people.
func roundWith(guests string, invitations ...string) string {
	return fmt.Sprintf(`{"stakes":"eur","own":{%s},"guests":[%s],"invitations":[%s]}`,
		omarsBet, guests, strings.Join(invitations, ","))
}

const baani = `{"name":"Baani",` + guestBet + `}`

func (s *site) isOver(t *testing.T, r response) {
	t.Helper()
	r.wantError(t, 410, "invitation_over")
}

func (b *browser) offerOf(which string) claims.Offer {
	b.t.Helper()
	res := b.send("POST", "/api/invitations/lookup", which)
	var offer claims.Offer
	if err := json.Unmarshal([]byte(res.body), &offer); err != nil || res.status != 200 {
		b.t.Fatalf("no invitation: %d %s", res.status, res.body)
	}
	return offer
}

func token(c claims.View, place int) string {
	return fmt.Sprintf(`{"token":%q}`, *c.Waiting.Invitations[place].Token)
}

// join looks at an invitation and accepts it.
func (b *browser) join(which, bet string) response {
	b.t.Helper()
	return b.send("POST", "/api/invitations/join", b.joining(which, bet))
}

func (b *browser) joining(which, bet string) string {
	b.t.Helper()
	return with(which, fmt.Sprintf(`"terms":%q,%s`, b.offerOf(which).Claim.Terms, bet))
}

func (b *browser) get(c claims.View) claims.View {
	b.t.Helper()
	return b.send("GET", "/api/claims/"+c.ID, "").claim(b.t)
}

// everything is all that this person can read, one answer after the other.
func (b *browser) everything(c claims.View) string {
	b.t.Helper()
	var all []string
	for _, path := range []string{
		"/claims/" + c.ID, "/claims?kind=predictions", "/claims?kind=wagers", "/tasks", "/me/offline", "/me/stats", "/me/export",
	} {
		res := b.send("GET", "/api"+path, "")
		if res.status != 200 {
			b.t.Errorf("%s: %d %s", path, res.status, res.body)
		}
		all = append(all, path+" "+res.body)
	}
	return strings.Join(all, "\n")
}

// Random digits that could look like a number of somebody
var versions = regexp.MustCompile(`"version":\d+`)

func wantHidden(t *testing.T, where, text string, people ...string) {
	t.Helper()
	text = versions.ReplaceAllString(text, "")
	for _, person := range people {
		for _, secret := range secrets[person] {
			if at := strings.Index(text, secret); at >= 0 {
				t.Errorf("%s gives away %s of %s: …%s…", where, secret, person, text[max(0, at-80):min(len(text), at+40)])
			}
		}
	}
}

func wantShown(t *testing.T, where, text string, people ...string) {
	t.Helper()
	for _, person := range people {
		if !strings.Contains(text, secrets[person][0]) || !strings.Contains(text, secrets[person][6]) {
			t.Errorf("%s does not show the numbers of %s", where, person)
		}
	}
}

func TestNumbersAreHiddenUntilEverybodyHasAnswered(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	created := omar.send("POST", "/api/claims/"+omar.create(rain).ID+"/rounds",
		roundWith(baani, byName("devi"), byLink("Chau")))
	c := created.claim(t)
	joined := devi.join(token(c, 0), devisBet)
	joined.claim(t)

	wantHidden(t, "the answer to devi", joined.body, "omar", "Baani")
	wantShown(t, "the answer to devi", joined.body, "devi")
	wantHidden(t, "devi", devi.everything(c), "omar", "Baani")
	wantShown(t, "devi", devi.everything(c), "devi")
	wantHidden(t, "omar", omar.everything(c), "devi")
	wantShown(t, "omar", omar.everything(c), "omar", "Baani") // the owner has typed those of the guest
	wantHidden(t, "chau", chau.send("POST", "/api/invitations/lookup", token(c, 1)).body, "omar", "devi", "Baani")
	wantHidden(t, "nobody", s.browser().send("POST", "/api/invitations/lookup", token(c, 1)).body, "omar", "devi", "Baani")

	// What they do afterwards, and errors
	path := "/api/claims/" + c.ID
	stale := `{"version":1,"own":{` + omarsBet + `}}`
	for _, res := range []response{
		omar.answer(c, `{"own":{`+omarsBet+`}}`),
		omar.send("PUT", path+"/rounds/1/answer", stale),
		omar.send("PATCH", path, `{"text":"It snows"}`),
		omar.send("PUT", path+"/result", `{"outcome":null,`+today+`}`),
		omar.send("POST", path+"/invitations", byName("devi")),
		omar.send("POST", path+"/entries", `{"probabilities":[5000,5000]}`),
	} {
		wantHidden(t, "omar", res.body, "devi")
	}
	for _, res := range []response{
		devi.answer(c, `{"own":{`+devisBet+`}}`),
		devi.answer(c, `{"own":{`+devisBet+`},"guests":[{"participant":`+
			fmt.Sprint(c.Participants[1].ID)+`,`+devisBet+`}]}`),
		devi.start(c),
		devi.send("POST", path+"/entries", `{"probabilities":[5000,5000]}`),
	} {
		wantHidden(t, "devi", res.body, "omar", "Baani")
	}
	for _, e := range omar.get(c).Entries {
		// Not even that there is an entry
		if e.Round != nil {
			devi.send("DELETE", fmt.Sprintf("%s/entries/%d", path, e.ID), "").wantError(t, 404, "not_found")
		}
	}

	last := chau.join(token(c, 1), chausBet)
	wantShown(t, "the last answer", last.body, "omar", "devi", "chau", "Baani")
	for _, b := range []*browser{omar, devi, chau} {
		after := b.get(c)
		if after.Waiting != nil || len(after.Rounds) != 1 || len(after.Rounds[0].Participants) != 4 {
			t.Errorf("not revealed: %+v", after)
		}
		all := b.everything(c)
		wantShown(t, "the revealed round", all, "omar", "devi", "chau", "Baani")
	}
}

// What the others see instead of the numbers, and by which name.
func TestAWaitingRound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	devi.send("PATCH", "/api/me", `{"displayName":"Devi K."}`)
	c := omar.offer(omar.create(rain), roundWith(baani, byName(" Devi"), byMail("chau@example.org"), byLink("My  brother")))
	devi.join(token(c, 0), devisBet).claim(t)
	expires := s.time().Add(7 * 24 * time.Hour).Unix()

	c = omar.get(c)
	ids := []any{c.Participants[0].ID, c.Participants[1].ID, c.Participants[2].ID}
	i, brother := c.Waiting.Invitations[0], c.Waiting.Invitations[1]
	waiting := func(omars, guests, devis, own string) string {
		return fmt.Sprintf(`{"number":1,"createdAt":1800000000,"people":[`+
			`{"participant":%[1]d,"maxBet":`+omars+`},`+
			`{"participant":%[2]d,"maxBet":`+guests+`},`+
			`{"participant":%[3]d,"maxBet":`+devis+`}],"invitations":[`, ids...) + own + `]}`
	}
	got := func(b *browser) string {
		text, err := json.Marshal(b.get(c).Waiting)
		if err != nil {
			t.Fatal(err)
		}
		return string(text)
	}
	if got, want := got(omar), waiting("4321", "1357", "null", fmt.Sprintf(
		`{"id":%d,"label":"mail of chau","name":"mail of chau","state":"waiting","byUsername":false,"token":%q,"expiresAt":%d},`+
			`{"id":%d,"label":"My brother","name":"My brother","state":"waiting","byUsername":false,"token":%q,"expiresAt":%[3]d}`,
		i.ID, *i.Token, expires, brother.ID, *brother.Token)); got != want {
		t.Errorf("omar sees %s\nwant %s", got, want)
	}
	chau.send("POST", "/api/invitations/decline", fmt.Sprintf(`{"invitation":%d}`, i.ID)).want(t, 204, "")
	if got, want := got(devi), waiting("null", "null", "2468", fmt.Sprintf(
		`{"id":%d,"label":"mail of chau","name":"mail of chau","state":"out","byUsername":false,"token":null,"expiresAt":null},`+
			`{"id":%d,"label":"My brother","name":"My brother","state":"waiting","byUsername":false,"token":null,"expiresAt":null}`,
		i.ID, brother.ID)); got != want {
		t.Errorf("devi sees %s\nwant %s", got, want)
	}

	if p := c.Participants[2]; p.Kind != "account" || *p.Name != "devi" || *p.Username != "devi" {
		t.Errorf("devi is %+v", p)
	}
	if len(c.Rounds) != 0 || *c.Stakes != "eur" {
		t.Errorf("rounds %+v, stakes %v", c.Rounds, c.Stakes)
	}
	if c.May != (claims.Rights{AddGuests: true, AddEntry: true, Edit: true, ProposeChange: true, Answer: true, ManageRound: true, StartRound: true,
		ShareLog: true, ProposeShare: true}) {
		t.Errorf("omar may %+v", c.May)
	}
	if may := devi.get(c).May; may != (claims.Rights{AddEntry: true, ProposeChange: true, Answer: true, LeaveRound: true, ShareLog: true, ProposeShare: true}) {
		t.Errorf("devi may %+v", may)
	}
	list := omar.list("wagers", "open")
	if len(list) != 1 || !list[0].Waiting || list[0].Probabilities[0] != 8123 || *list[0].Others[1] != "devi" {
		t.Errorf("list %+v", list)
	}
	if list := devi.list("wagers", "open"); len(list) != 1 || !list[0].Waiting || list[0].Probabilities[0] != 3456 ||
		len(list[0].Others) != 2 || *list[0].Others[0] != "omar" {
		t.Errorf("list of devi %+v", list)
	}
}

func TestPrivateNumbersStayPrivate(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	const omars, devis = `{"probabilities":[7654,2346],"note":"omar thinks"}`, `{"probabilities":[4567,5433],"note":"devi thinks"}`
	c := omar.offer(omar.create(with(rain, `"note":"omar thought"`)), roundWith(baani, byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID + "/entries"
	link := token(c, 1)
	devi.join(token(c, 0), devisBet).claim(t)
	check := func(when string) {
		t.Helper()
		omar.send("POST", path, omars).claim(t)
		version := omar.get(c).Version
		own := devi.send("POST", path, devis).claim(t)
		if now := omar.get(c).Version; now != version {
			t.Errorf("%s: omar notices from the version that devi has written something", when)
		}
		id := own.Entries[len(own.Entries)-1].ID
		omar.send("DELETE", fmt.Sprintf("%s/%d", path, id), "").wantError(t, 404, "not_found")
		all, others := omar.everything(c), devi.everything(c)
		if strings.Contains(all, "4567") || strings.Contains(all, "devi thinks") || !strings.Contains(all, "omar thinks") {
			t.Errorf("%s: omar reads %s", when, all)
		}
		if strings.Contains(others, "7654") || strings.Contains(others, "omar th") || !strings.Contains(others, "devi thinks") {
			t.Errorf("%s: devi reads %s", when, others)
		}
	}
	check("before")
	s.browser().send("POST", "/api/invitations/decline", link).want(t, 204, "")
	if len(omar.get(c).Rounds) != 1 {
		t.Fatal("not revealed")
	}
	check("after")
}

// Whoever has nothing to do with a claim learns nothing, not even that it exists.
func TestStrangersGetTheAnswerForAClaimThatDoesNotExist(t *testing.T) {
	s := newSite(t)
	omar, eve := s.user("omar"), s.user("eve")
	s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	id, invitation := c.ID, c.Waiting.Invitations[0].ID
	for _, r := range [][3]string{
		{"GET", "", ""},
		{"PATCH", "", `{"text":"x"}`},
		{"DELETE", "", ""},
		{"POST", "/entries", `{"probabilities":[5000,5000]}`},
		{"POST", "/rounds", roundWith("", byLink("Bo"))},
		{"PUT", "/result", `{"outcome":null,` + today + `}`},
		{"DELETE", "/result", ""},
		{"PUT", "/rounds/1/answer", `{"version":1,"own":{` + devisBet + `}}`},
		{"DELETE", "/rounds/1/answer?version=1", ""},
		{"POST", "/rounds/1/start", `{"version":1}`},
		{"DELETE", "/rounds/1?version=1", ""},
		{"POST", "/invitations", byLink("Bo")},
		{"POST", "/proposals", `{"kind":"result","result":{"outcome":null,` + today + `}}`},
		{"PUT", "/proposals/1/vote", `{"agree":true}`},
		{"DELETE", "/proposals/1", ""},
		{"POST", fmt.Sprintf("/invitations/%d", invitation), `{}`},
		{"DELETE", fmt.Sprintf("/invitations/%d?version=1&then=waits", invitation), ""},
	} {
		got := eve.send(r[0], "/api/claims/"+id+r[1], r[2])
		got.want(t, 404, eve.send(r[0], "/api/claims/UNKNOWN"+r[1], r[2]).body)
	}
	for _, path := range []string{"lookup", "join", "decline"} {
		// An id works only for whoever was invited
		body := fmt.Sprintf(`{"invitation":%d}`, invitation)
		unknown := `{"token":"UNKNOWN"}`
		if path == "join" {
			body, unknown = with(body, `"terms":"",`+devisBet), with(unknown, `"terms":"",`+devisBet)
		}
		got := eve.send("POST", "/api/invitations/"+path, body)
		s.isOver(t, got)
		got.want(t, 410, eve.send("POST", "/api/invitations/"+path, unknown).body)
	}
	for _, body := range []string{`{}`, `{"token":"a","invitation":1}`} {
		s.isOver(t, eve.send("POST", "/api/invitations/lookup", body))
	}
	if after := omar.get(c); after.Version != c.Version || after.Waiting == nil {
		t.Errorf("something has changed: %+v", after)
	}
}

func TestLookingAtAnInvitation(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.send("PATCH", "/api/me", `{"displayName":"Omar K."}`)
	c := omar.offer(omar.create(with(rain, `"details":"In Berlin","expectedOn":"2027-02-28"`)),
		roundWith(baani, byLink("Devi"), byLink("My brother")))

	const inviter = `{"inviter":{"name":"omar","username":"omar"},"joined":null,"claim":`
	s.browser().send("POST", "/api/invitations/lookup", token(c, 0)).want(t, 200, inviter+`null,"guest":null,"answered":false}`)
	unnamed := s.browser() // no username yet
	unnamed.logIn("new@example.org")
	unnamed.send("POST", "/api/invitations/lookup", token(c, 0)).want(t, 200, inviter+`null,"guest":null,"answered":false}`)

	offer := devi.offerOf(token(c, 0))
	devi.send("POST", "/api/invitations/lookup", token(c, 0)).want(t, 200, inviter+fmt.Sprintf(
		`{"text":"It rains tomorrow","details":"In Berlin","expectedOn":"2027-02-28","stakes":"eur","outcomes":["Yes","No"],`+
			`"people":[{"kind":"account","name":"omar","username":"omar"},{"kind":"guest","name":"Baani","username":null}],`+
			`"invited":["My brother"],"groups":[],"terms":%q},"guest":null,"answered":false}`, offer.Claim.Terms))
	devi.send("POST", "/api/invitations/lookup", token(c, 0), "X-Account", omar.key()).wantError(t, 409, "other_account")

	devi.join(token(c, 0), devisBet).claim(t)
	if after := devi.offerOf(token(c, 0)); after.Joined == nil || *after.Joined != c.ID {
		t.Errorf("joined %v", after.Joined)
	}
	if own := omar.offerOf(token(c, 1)); own.Joined == nil || *own.Joined != c.ID {
		t.Errorf("the own link: %v", own.Joined)
	}
	omar.send("POST", "/api/invitations/join", with(token(c, 1), `"terms":"",`+omarsBet)).wantError(t, 409, "takes_part")
	for _, b := range []*browser{s.browser(), s.user("eve")} {
		s.isOver(t, b.send("POST", "/api/invitations/lookup", token(c, 0)))
	}
}

func TestAnInvitationWorksOnce(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Bo")))
	link := token(c, 0)
	body, late := devi.joining(link, devisBet), eve.joining(link, chausBet)

	s.browser().send("POST", "/api/invitations/join", body).wantError(t, 401, "not_logged_in")
	first := devi.send("POST", "/api/invitations/join", body)
	first.claim(t)
	// The answer was lost, and the browser asks again
	devi.send("POST", "/api/invitations/join", body).want(t, 200, first.body)
	devi.send("POST", "/api/invitations/join", strings.Replace(body, "3456,6544", "1000,9000", 1)).want(t, 200, first.body)
	s.isOver(t, eve.send("POST", "/api/invitations/join", late))
	s.isOver(t, eve.send("POST", "/api/invitations/decline", link))
	devi.send("POST", "/api/invitations/decline", link).wantError(t, 409, "takes_part")
	// Also after the round has started
	started := omar.start(c).claim(t)
	if len(started.Rounds) != 1 {
		t.Fatalf("not started: %+v", started)
	}
	if again := devi.send("POST", "/api/invitations/join", body).claim(t); len(again.Rounds) != 1 || len(again.Entries) != 2 {
		t.Errorf("%+v", again.Entries)
	}
	s.isOver(t, eve.send("POST", "/api/invitations/lookup", token(c, 1)))
}

func TestInvitationsLastSevenDays(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	link := token(c, 0)
	body := devi.joining(link, devisBet)
	s.wait(7*24*time.Hour - time.Second)
	if got := devi.tasks().Invitations; len(got) != 1 {
		t.Errorf("%+v", got)
	}
	devi.offerOf(link)
	s.wait(time.Second)
	for _, path := range []string{"lookup", "decline"} {
		s.isOver(t, devi.send("POST", "/api/invitations/"+path, link))
	}
	s.isOver(t, devi.send("POST", "/api/invitations/join", body))
	if got := devi.tasks().Invitations; len(got) != 0 {
		t.Errorf("%+v", got)
	}
	if i := omar.get(c).Waiting.Invitations[0]; i.State != "out" || i.Token != nil || i.ExpiresAt == nil {
		t.Errorf("%+v", i)
	}

	// A new link, and only that one
	path := fmt.Sprintf("/api/claims/%s/invitations/%d", c.ID, c.Waiting.Invitations[0].ID)
	renewed := omar.send("POST", path, `{}`).claim(t)
	if i := renewed.Waiting.Invitations[0]; i.State != "waiting" || *i.ExpiresAt != s.time().Add(7*24*time.Hour).Unix() {
		t.Errorf("%+v", i)
	}
	s.isOver(t, devi.send("POST", "/api/invitations/join", body))
	again := omar.send("POST", path, `{}`).claim(t)
	s.isOver(t, devi.send("POST", "/api/invitations/lookup", token(renewed, 0)))
	devi.join(token(again, 0), devisBet).claim(t)
	omar.send("DELETE", fmt.Sprintf("%s?version=%d&then=starts", path, omar.get(c).Version), "").wantError(t, 409, "round_over") // devi has joined
}

func TestTwoPeopleCannotUseOneLink(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	for range 10 {
		c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Bo")))
		link := token(c, 0)
		bodies := map[*browser]string{devi: devi.joining(link, devisBet), eve: eve.joining(link, chausBet)}
		joined := atOnce(func(b *browser) response { return b.send("POST", "/api/invitations/join", bodies[b]) }, devi, eve)
		if slices.Sort(joined); !slices.Equal(joined, []int{200, 410}) {
			t.Errorf("answers %d", joined)
		}
		if after := omar.get(c); len(after.Participants) != 2 || len(after.Waiting.People) != 2 {
			t.Errorf("%+v", after.Participants)
		}
	}
}

// atOnce lets several people do something at the same moment and returns the status of each answer.
func atOnce(do func(*browser) response, people ...*browser) []int {
	answers := make([]int, len(people))
	var wg sync.WaitGroup
	for i, b := range people {
		wg.Go(func() { answers[i] = do(b).status })
	}
	wg.Wait()
	return answers
}

func TestTheLastTwoAnswersAtTheSameMoment(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	for i := range 10 {
		c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
		bodies := map[*browser]string{devi: devi.joining(token(c, 0), devisBet), eve: eve.joining(token(c, 1), chausBet)}
		answers := atOnce(func(b *browser) response {
			if b == eve && i%2 == 0 {
				return b.send("POST", "/api/invitations/decline", token(c, 1))
			}
			return b.send("POST", "/api/invitations/join", bodies[b])
		}, devi, eve)
		after := omar.get(c)
		if after.Waiting != nil || len(after.Rounds) != 1 || len(after.Rounds[0].Participants) != 2+i%2 {
			t.Errorf("answers %d, rounds %+v, waiting %+v", answers, after.Rounds, after.Waiting)
		}
		// Omar has 1 + 1 changes, each answer is one, and the start of the round
		if want := int64(1 + 1 + 2 + 1); after.Version != want {
			t.Errorf("version %d, want %d: revealed twice?", after.Version, want)
		}
	}
}

// concludeRounds does what the server does every hour.
func (s *site) concludeRounds() {
	s.t.Helper()
	now := s.time()
	if err := claims.New(s.store, s.time).ConcludeRounds(s.t.Context(), now, now); err != nil {
		s.t.Fatal(err)
	}
}

func TestARoundStopsWaiting(t *testing.T) {
	week := func(s *site, _ *browser, _ claims.View) { s.wait(7 * 24 * time.Hour); s.concludeRounds() }
	decline := func(s *site, _ *browser, c claims.View) {
		s.browser().send("POST", "/api/invitations/decline", token(c, 0)).want(s.t, 204, "")
	}
	withdraw := func(s *site, omar *browser, c claims.View) {
		then := "ends"
		if len(c.Participants) > 1 {
			then = "starts"
		}
		omar.uninvite(c, 0, then).claim(s.t)
	}
	for name, stop := range map[string]func(*site, *browser, claims.View){"expired": week, "declined": decline, "withdrawn": withdraw} {
		t.Run(name, func(t *testing.T) {
			s := newSite(t)
			omar := s.user("omar")
			s.user("devi")
			enough := omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
			alone := omar.offer(omar.create(rain), roundWith("", byName("devi")))
			waits := omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
			s.concludeRounds() // nothing to do yet
			if name == "expired" {
				path := fmt.Sprintf("/api/claims/%s/invitations/%d", waits.ID, waits.Waiting.Invitations[0].ID)
				s.wait(time.Hour)
				omar.send("POST", path, `{}`).claim(t)
				s.wait(-time.Hour)
				stop(s, omar, enough)
			} else {
				stop(s, omar, enough)
				stop(s, omar, alone)
			}

			enough = omar.get(enough)
			if enough.Waiting != nil || len(enough.Rounds) != 1 || enough.Rounds[0].RevealedAt != s.time().Unix() ||
				len(enough.Rounds[0].Participants) != 2 {
				t.Errorf("with a guest: %+v", enough)
			}
			// Nobody to bet with: a prediction again, with both numbers in the private log
			alone = omar.get(alone)
			if alone.Waiting != nil || len(alone.Rounds) != 0 || alone.Stakes != nil || len(alone.Participants) != 1 {
				t.Errorf("alone: %+v", alone)
			}
			if e := alone.Entries; len(e) != 2 || e[1].Round != nil || e[1].Probabilities[0] != 8123 || !e[1].MayDelete {
				t.Errorf("entries %+v", e)
			}
			if !alone.May.AddRound || !alone.May.SetResult {
				t.Errorf("may %+v", alone.May)
			}
			if after := omar.get(waits); after.Waiting == nil {
				t.Errorf("does not wait any more: %+v", after)
			}
			s.concludeRounds()
			if again := omar.get(enough); again.Version != enough.Version || again.Rounds[0].RevealedAt != enough.Rounds[0].RevealedAt {
				t.Errorf("a second time: %+v", again)
			}
			omar.offer(alone, bet)
		})
	}
}

// The clock can be wrong for a moment, which must not reveal anything: the job gets two readings.
func TestAWrongClockDoesNotStartARound(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	s.user("devi")
	c := omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
	now := s.time()
	if err := claims.New(s.store, s.time).ConcludeRounds(t.Context(), now, now.AddDate(1, 0, 0)); err != nil {
		t.Fatal(err)
	}
	if omar.get(c).Waiting == nil {
		t.Error("revealed")
	}
}

func TestStartingWithoutTheMissing(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi"), byName("eve")))
	start := "/api/claims/" + c.ID + "/rounds/1/start"
	omar.start(c).wantError(t, 409, "too_few")
	devi.join(token(c, 0), devisBet).claim(t)
	devi.start(c).wantError(t, 403, "not_allowed")
	body := fmt.Sprintf(`{"key":"abc","version":%d}`, omar.get(c).Version)
	first := omar.send("POST", start, body)
	if got := first.claim(t); len(got.Rounds) != 1 || got.Waiting != nil {
		t.Errorf("%+v", got)
	}
	omar.send("POST", start, body).want(t, 200, first.body)
	omar.start(c).wantError(t, 409, "round_over")
	s.isOver(t, eve.send("POST", "/api/invitations/lookup", token(c, 1)))
	if got := eve.tasks().Invitations; len(got) != 0 {
		t.Errorf("%+v", got)
	}
	// Now it is binding
	path := "/api/claims/" + c.ID
	devi.answer(c, `{"own":{`+chausBet+`}}`).wantError(t, 409, "round_over")
	devi.stop(c, "/rounds/1/answer").wantError(t, 409, "round_over")
	omar.stop(c, "/rounds/1").wantError(t, 409, "round_over")
	omar.send("POST", path+"/invitations", byName("eve")).wantError(t, 409, "round_over")
}

func TestReplacingAnAnswer(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID + "/rounds/1/answer"
	s.wait(time.Hour)
	seen := devi.join(token(c, 0), devisBet).claim(t)
	s.wait(time.Hour)
	before := omar.get(c)
	body := fmt.Sprintf(`{"own":{"probabilities":[2000,8000],"maxBet":100},"madeAt":%d,"key":"abc","version":%d}`, s.time().Unix()-60, seen.Version)
	first := devi.send("PUT", path, body)
	after := first.claim(t)
	if e := after.Entries; len(e) != 1 || e[0].Probabilities[0] != 2000 || e[0].Note != "" || *e[0].Round != 1 ||
		*e[0].MadeAt != s.time().Unix()-60 || *after.Waiting.People[2].MaxBet != 100 {
		t.Errorf("%+v %+v", e, after.Waiting)
	}
	devi.send("PUT", path, body).want(t, 200, first.body)
	devi.send("PUT", path, with(`{"own":{`+devisBet+`}}`, fmt.Sprintf(`"version":%d`, seen.Version))).wantError(t, 409, "conflict")
	if now := omar.get(c); now.Version != before.Version {
		t.Error("omar notices it from the version")
	}
	// Nobody has made numbers for a round before there was one
	old := devi.answer(c, `{"own":{`+devisBet+`},"madeAt":1}`).claim(t)
	if at := old.Entries[0].MadeAt; at == nil || *at != old.Waiting.CreatedAt {
		t.Errorf("made at %v", at)
	}

	guest := c.Participants[1].ID
	guests := func(id int64) string {
		return fmt.Sprintf(`{"own":{%s},"guests":[{"participant":%d,"probabilities":[100,9900],"maxBet":7}]}`, omarsBet, id)
	}
	changed := omar.answer(c, guests(guest)).claim(t)
	if *changed.Waiting.People[1].MaxBet != 7 || len(changed.Entries) != 3 {
		t.Errorf("%+v", changed.Waiting)
	}
	devi.answer(c, strings.Replace(guests(guest), omarsBet, devisBet, 1)).wantInvalid(t, "your guests")
	omar.answer(c, guests(old.Participants[2].ID)).wantInvalid(t, "your guests")
	omar.answer(c, `{"own":{"probabilities":[7000,2000],"maxBet":1}}`).wantInvalid(t, "You: ")
	known := fmt.Sprintf(`{"version":%d,"own":{%s}}`, changed.Version, omarsBet)
	omar.send("PUT", strings.Replace(path, "/1/", "/2/", 1), known).wantError(t, 409, "round_over")
	omar.send("PUT", strings.Replace(path, "/1/", "/x/", 1), known).wantError(t, 404, "not_found")
}

func TestLeavingAWaitingRound(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID + "/rounds/1/answer"
	body := devi.joining(token(c, 0), devisBet)
	devi.send("POST", "/api/invitations/join", body).claim(t)
	omar.stop(c, "/rounds/1/answer").wantError(t, 403, "not_allowed")
	seen := devi.get(c)
	devi.stop(seen, "/rounds/1/answer").want(t, 204, "")
	devi.send("DELETE", path+fmt.Sprintf("?version=%d", seen.Version), "").wantError(t, 404, "not_found")
	s.isOver(t, devi.send("POST", "/api/invitations/join", body)) // an old request that arrives late
	after := omar.get(c)
	if len(after.Participants) != 1 || after.Waiting.Invitations[0].State != "out" || !after.May.ChangeText {
		t.Errorf("%+v", after)
	}
	eve.join(token(c, 1), chausBet).claim(t)
	if after := omar.get(c); len(after.Rounds) != 1 || len(after.Rounds[0].Participants) != 2 {
		t.Errorf("%+v", after)
	}
	if s := s.content(); strings.Contains(s, "devis secret") {
		t.Error("the numbers of devi are still there")
	}

	// The last one of two leaves
	c = omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	eve.send("POST", "/api/invitations/decline", token(c, 1)).want(t, 204, "")
	if after := omar.get(c); len(after.Rounds) != 1 {
		t.Errorf("%+v", after)
	}
}

// stop is a DELETE of something by somebody who has seen the present claim.
func (b *browser) stop(c claims.View, what string) response {
	b.t.Helper()
	return b.send("DELETE", fmt.Sprintf("/api/claims/%s%s?version=%d", c.ID, what, b.get(c).Version), "")
}

// round is the path of the one that waits, or else of the last one.
func round(c claims.View) string {
	if c.Waiting != nil {
		return fmt.Sprintf("/rounds/%d", c.Waiting.Number)
	}
	return fmt.Sprintf("/rounds/%d", max(1, len(c.Rounds)))
}

// These are for the waiting round, by somebody who has seen the present claim.
func (b *browser) start(c claims.View) response {
	b.t.Helper()
	now := b.get(c)
	return b.send("POST", "/api/claims/"+c.ID+round(now)+"/start", fmt.Sprintf(`{"version":%d}`, now.Version))
}

func (b *browser) decline(c claims.View) response {
	b.t.Helper()
	return b.stop(c, round(b.get(c))+"/answer")
}

func (b *browser) withdraw(c claims.View) response {
	b.t.Helper()
	return b.stop(c, round(b.get(c)))
}

func (b *browser) answer(c claims.View, body string) response {
	b.t.Helper()
	now := b.get(c)
	return b.send("PUT", "/api/claims/"+c.ID+round(now)+"/answer", with(body, fmt.Sprintf(`"version":%d`, now.Version)))
}

// A new first round has the same number as the one before, so the number alone does not say which one is meant.
func TestAnOldPageDoesNotEndANewRound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID + "/rounds/1"
	devi.join(token(c, 0), devisBet).claim(t)
	// Private entries raise only the version that devi sees
	var devis claims.View
	for range 4 {
		devis = devi.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[5000,5000]}`).claim(t)
	}
	omars := omar.get(c)
	devi.stop(c, "/rounds/1/answer").want(t, 204, "")
	omar.stop(c, "/rounds/1").claim(t)

	c = omar.offer(omar.get(c), roundWith("", byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), chausBet).claim(t)
	for range 10 { // until the sum of the changes is that of before
		for _, res := range []response{
			omar.send("DELETE", fmt.Sprintf("%s?version=%d", path, omars.Version), ""),
			omar.send("POST", path+"/start", fmt.Sprintf(`{"version":%d}`, omars.Version)),
			devi.send("DELETE", fmt.Sprintf("%s/answer?version=%d", path, devis.Version), ""),
			devi.send("PUT", path+"/answer", fmt.Sprintf(`{"version":%d,"own":{%s}}`, devis.Version, devisBet)),
		} {
			res.wantError(t, 409, "conflict")
		}
		devi.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[4000,6000]}`).claim(t)
	}
	for _, version := range []string{"", "?version=", "?version=x"} {
		omar.send("DELETE", path+version, "").wantError(t, 400, "invalid_request")
		devi.send("DELETE", path+"/answer"+version, "").wantError(t, 400, "invalid_request")
	}
	for _, version := range []string{"", `"version":null`} {
		omar.send("POST", path+"/start", `{`+version+`}`).wantError(t, 400, "invalid_request")
		devi.send("PUT", path+"/answer", with(`{"own":{`+devisBet+`}}`, version)).wantError(t, 400, "invalid_request")
	}
	if after := omar.get(c); after.Waiting == nil || len(after.Waiting.People) != 2 {
		t.Errorf("%+v", after)
	}
}

// uninvite withdraws an invitation, by somebody who has seen the present claim.
func (b *browser) uninvite(c claims.View, place int, then string) response {
	b.t.Helper()
	return b.send("DELETE", fmt.Sprintf("/api/claims/%s/invitations/%d?version=%d&then=%s",
		c.ID, c.Waiting.Invitations[place].ID, b.get(c).Version, then), "")
}

// Without the second person, the round goes on waiting for the first one. But if they are ready by then, or their
// invitation has expired, it would start.
func TestAnOldPageDoesNotStartARound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	seen := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	path := fmt.Sprintf("/api/claims/%s/invitations/%d", seen.ID, seen.Waiting.Invitations[1].ID)
	devi.join(token(seen, 0), devisBet).claim(t)
	for _, then := range []string{"waits", "starts"} {
		omar.send("DELETE", fmt.Sprintf("%s?version=%d&then=%s", path, seen.Version, then), "").wantError(t, 409, "conflict")
	}
	for _, version := range []string{"", "?version=", "?version=x"} {
		omar.send("DELETE", path+version, "").wantError(t, 400, "invalid_request")
	}
	omar.uninvite(seen, 1, "").wantInvalid(t, "expect")
	for _, then := range []string{"waits", "ends"} {
		omar.uninvite(seen, 1, then).wantError(t, 409, "conflict")
	}
	if after := omar.get(seen); after.Waiting == nil || len(after.Waiting.Invitations) != 1 || len(after.Rounds) != 0 {
		t.Fatalf("%+v", after)
	}
	if after := omar.uninvite(seen, 1, "starts").claim(t); after.Waiting != nil || len(after.Rounds) != 1 {
		t.Errorf("%+v", after)
	}
}

func TestAnInvitationThatExpiresDoesNotLetARoundStart(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi")))
	s.wait(24 * time.Hour)
	c = omar.send("POST", "/api/claims/"+c.ID+"/invitations", byLink("Eve")).claim(t)
	s.wait(6 * 24 * time.Hour) // the one of Devi is over, and the round has not been looked at yet
	omar.uninvite(c, 1, "waits").wantError(t, 409, "conflict")
	if after := omar.get(c); after.Version != c.Version || after.Waiting == nil || len(after.Waiting.Invitations) != 2 {
		t.Fatalf("%+v", after)
	}
	omar.uninvite(c, 1, "starts").claim(t)

	alone := omar.offer(omar.create(rain), roundWith("", byLink("Devi")))
	omar.uninvite(alone, 0, "starts").wantError(t, 409, "conflict")
	if after := omar.uninvite(alone, 0, "ends").claim(t); after.Waiting != nil || len(after.Rounds) != 0 {
		t.Errorf("%+v", after)
	}
}

func TestWithdrawingARound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	path := "/api/claims/" + c.ID
	devi.stop(c, "/rounds/1").wantError(t, 403, "not_allowed")
	after := omar.stop(c, "/rounds/1").claim(t)
	if after.Waiting != nil || after.Stakes != nil || len(after.Participants) != 1 || len(after.Entries) != 2 {
		t.Errorf("%+v", after)
	}
	omar.stop(c, "/rounds/1").wantError(t, 409, "round_over")
	devi.send("GET", path, "").wantError(t, 404, "not_found")
	if len(omar.list("predictions", "open")) != 1 || len(devi.list("wagers", "open")) != 0 {
		t.Error("in the wrong list")
	}
	if content := s.content(); strings.Contains(content, "devis secret") || strings.Contains(content, "guests secret") {
		t.Error("the numbers of others are still there")
	}
}

// Nobody can find out with an invitation whether an address has an account.
func TestInvitingSaysNothingAboutAddresses(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	s.user("devi")
	shape := func(first, second string) string {
		t.Helper()
		created := omar.offer(omar.create(rain), roundWith("", first))
		more := omar.send("POST", "/api/claims/"+created.ID+"/invitations", second).claim(t)
		text, err := json.Marshal([]any{created.Waiting, more.Waiting, more.Version, more.May})
		if err != nil {
			t.Fatal(err)
		}
		all := string(text)
		for _, i := range more.Waiting.Invitations {
			all = strings.ReplaceAll(strings.ReplaceAll(all, *i.Token, "TOKEN"), fmt.Sprintf(`"id":%d`, i.ID), "ID")
		}
		return regexp.MustCompile(fmt.Sprintf(`"(participant|proposer)":%d\b`, created.Participants[0].ID)).ReplaceAllString(all, "YOU")
	}
	known, unknown := shape(byMail("Devi@example.org"), byName("devi")), shape(byMailAs("nobody@example.org", "mail of devi"), byName("devi"))
	if known != unknown {
		t.Errorf("with an account:\n%s\nwithout:\n%s", known, unknown)
	}
	// The same person twice, but that is nothing to tell either
	omar.offer(omar.create(rain), roundWith("", byMail("devi@example.org"), byName("devi")))
	if content := s.content(); strings.Contains(content, "nobody@example.org") || strings.Contains(s.query(
		`SELECT group_concat(label) FROM invitations`)[0], "@") {
		t.Error("an address is stored")
	}
}

func TestInvitationsOnTheStartPage(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byMail("devi@example.org"), byLink("Eve")))
	id := c.Waiting.Invitations[0].ID
	want := fmt.Sprintf(`"invitations":[{"id":%d,"inviter":{"name":"omar","username":"omar"},"createdAt":1800000000,"expiresAt":%d}]`,
		id, s.time().Add(7*24*time.Hour).Unix())
	for _, path := range []string{"/api/tasks", "/api/me/offline"} {
		if got := devi.send("GET", path, "").body; !strings.Contains(got, want) || strings.Contains(got, "rains") {
			t.Errorf("%s: %s", path, got)
		}
	}
	if got := devi.send("GET", "/api/me/export", "").body; !strings.Contains(got, `"invitations":[{"inviter":{"name":"omar","username":"omar"},`+
		`"createdAt":"2027-01-15T08:00:00Z","expiresAt":"2027-01-22T08:00:00Z","declinedAt":null}]`) {
		t.Errorf("export %s", got)
	}
	if got := omar.send("GET", "/api/me/export", "").body; strings.Contains(got, *c.Waiting.Invitations[0].Token) ||
		!strings.Contains(got, `{"label":"Eve","state":"waiting","expiresAt":"2027-01-22T08:00:00Z"}`) {
		t.Errorf("export of omar %s", got)
	}
	devi.join(fmt.Sprintf(`{"invitation":%d}`, id), devisBet).claim(t)
	if len(devi.tasks().Invitations) != 0 {
		t.Error("still there")
	}
	// Whoever opens the link takes the place, also with another account
	c = omar.offer(omar.create(rain), roundWith("", byName("devi"), byLink("Bo")))
	eve.join(token(c, 0), chausBet).claim(t)
	if len(devi.tasks().Invitations) != 0 {
		t.Error("the place is taken")
	}
}

func TestWaitingRoundsOnTheStartPage(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	today := with(rain, `"expectedOn":"2027-01-15"`)
	c := omar.offer(omar.create(today), roundWith(baani, byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	for name, b := range map[string]*browser{"omar": omar, "devi": devi} {
		got := b.tasks()
		if len(got.Rounds) != 1 || !got.Rounds[0].Shared || len(got.Results) != 0 || len(got.Latest) != 0 || !got.HasClaims {
			t.Errorf("%s: %+v", name, got)
		}
	}
	text := devi.send("GET", "/api/tasks", "").body
	wantHidden(t, "tasks of devi", text, "omar", "Baani")
	omar.start(c).claim(t)
	if got := devi.tasks(); len(got.Rounds) != 0 || len(got.Results) != 1 {
		t.Errorf("%+v", got)
	}
}

func TestAtMostEightPeople(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	var links []string
	for i := range 7 {
		links = append(links, byLink(fmt.Sprint("Person ", i)))
	}
	c := omar.create(rain)
	path := "/api/claims/" + c.ID
	omar.send("POST", path+"/rounds", roundWith(baani, links...)).wantInvalid(t, "2 to 8 people")
	omar.send("POST", path+"/rounds", roundWith("")).wantInvalid(t, "2 to 8 people")
	c = omar.offer(c, roundWith(baani, links[:6]...))
	omar.send("POST", path+"/invitations", links[6]).wantInvalid(t, "2 to 8 people")
	s.user("devi").join(token(c, 0), devisBet).claim(t)
	omar.send("POST", path+"/invitations", links[6]).wantInvalid(t, "2 to 8 people")

	s.browser().send("POST", "/api/invitations/decline", token(c, 1)).want(t, 204, "")
	declined := fmt.Sprintf("%s/invitations/%d", path, c.Waiting.Invitations[1].ID)
	body := with(links[6], `"key":"abc"`)
	first := omar.send("POST", path+"/invitations", body)
	first.claim(t)
	omar.send("POST", path+"/invitations", body).want(t, 200, first.body)
	omar.send("POST", declined, `{}`).wantInvalid(t, "2 to 8 people")
	omar.uninvite(c, 2, "waits").claim(t)
	omar.send("POST", declined, `{}`).claim(t)
}

func TestInvitationsThatAreRefused(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	s.user("baani")
	c := omar.create(rain)
	path := "/api/claims/" + c.ID
	for message, body := range map[string]string{
		"Bob K is not a username.":    roundWith("", byName("Bob K")),
		"bob is not an email address": roundWith("", byMail("bob")),
		"omar is you":                 roundWith("", byName("Omar")),
		"omar@example.org is you":     roundWith("", byMail("omar@example.org")),
		"needs a name":                roundWith("", byLink(" \u200b")),
		"longer than 50":              roundWith("", byLink(strings.Repeat("ä", 51))),
		"baani is there already":      roundWith(baani, byName("baani")),
		"Bo is there already":         roundWith("", byLink("bo"), byLink("Bo")),
		"a@b.org is there already":    roundWith("", byMail("a@b.org"), byMail("A@b.org")),
		"You is there already":        roundWith("", byLink("You")),
		"how to invite":               roundWith("", `{"kind":"phone","text":"123"}`),
	} {
		omar.send("POST", path+"/rounds", body).wantInvalid(t, message)
	}
	omar.send("POST", path+"/invitations", byLink("Bo")).wantError(t, 409, "round_over")
	if after := omar.get(c); after.Version != 1 || len(after.Entries) != 1 {
		t.Errorf("something has changed: %+v", after)
	}
	// Two addresses are fine: the label is the same, but the user has typed them
	c = omar.offer(c, roundWith("", byMail("a@b.org"), byMail("c@b.org")))
	omar.send("POST", path+"/rounds", bet).wantError(t, 409, "has_round")

	devi := s.user("devi")
	devi.send("POST", "/api/invitations/join", with(token(c, 0), fmt.Sprintf(
		`"terms":%q,"probabilities":[1000,1000],"maxBet":1`, devi.offerOf(token(c, 0)).Claim.Terms))).wantInvalid(t, "You: ")
	devi.join(token(c, 0), devisBet).claim(t)
	omar.send("POST", path+"/invitations", byName("devi")).wantInvalid(t, "devi is there already")
}

func TestSomebodyAgreesOnlyToWhatTheyHaveSeen(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID
	yes, no := c.Outcomes[0].ID, c.Outcomes[1].ID
	labels := func(first string) string {
		return fmt.Sprintf(`{"outcomes":[{"id":%d,"label":%q},{"id":%d,"label":"No"}]}`, yes, first, no)
	}
	for _, change := range []string{`{"text":"It snows"}`, `{"details":"In Berlin"}`, labels("Sure")} {
		body := devi.joining(token(c, 0), devisBet)
		omar.send("PATCH", path, change).claim(t)
		devi.send("POST", "/api/invitations/join", body).wantError(t, 409, "conflict")
	}
	// Neither the expected day nor other people are a reason to look again
	devis, eves := devi.joining(token(c, 0), devisBet), eve.joining(token(c, 1), chausBet)
	omar.send("PATCH", path, `{"expectedOn":"2027-02-28"}`).claim(t)
	omar.send("POST", path+"/invitations", byLink("Bo")).claim(t)
	devi.send("POST", "/api/invitations/join", devis).claim(t)
	eve.send("POST", "/api/invitations/join", eves).claim(t)

	// They have agreed
	for _, change := range []string{`{"text":"It hails"}`, `{"details":""}`, labels("Yes")} {
		omar.send("PATCH", path, change).wantError(t, 409, "needs_others")
		devi.send("PATCH", path, change).wantError(t, 403, "not_allowed")
	}
	omar.send("PATCH", path, `{"outcomes":[{"label":"A"},{"label":"B"}],"entry":{"probabilities":[5000,5000]}}`).
		wantError(t, 409, "outcomes_fixed")
	// The form sends all fields, also those that are the same
	same := with(labels("Sure"), `"text":"It snows","details":"In Berlin","expectedOn":"2027-03-01"`)
	if after := omar.send("PATCH", path, same).claim(t); *after.ExpectedOn != "2027-03-01" || after.May.ChangeText {
		t.Errorf("%+v", after)
	}
}

// Before the start, nobody can say what happened. Afterwards only the owner can choose another day.
func TestRemindersOfAWagerWithOthers(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	remind := func() (texts []string) {
		t.Helper()
		if err := s.reminders().SendDue(t.Context()); err != nil {
			t.Fatal(err)
		}
		for _, name := range []string{"omar", "devi"} {
			texts = append(texts, s.lastText(name+"@example.org"))
		}
		return texts
	}
	c := omar.offer(omar.create(with(rain, `"expectedOn":"2027-01-16"`)), roundWith("", byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	s.wait(28 * time.Hour)
	for _, text := range remind() {
		if strings.Contains(text, "you expected") {
			t.Errorf("a mail before the start: %s", text)
		}
	}
	omar.start(c).claim(t)
	for _, text := range remind() {
		if !strings.Contains(text, "If you know what happened, say so:") || strings.Contains(text, "later day") {
			t.Errorf("mail: %s", text)
		}
	}
}

func TestTheOwnerDoesNotDecideAlone(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Eve")))
	path := "/api/claims/" + c.ID
	result := `{"outcome":null,` + today + `}`
	omar.send("PUT", path+"/result", result).wantError(t, 409, "round_waits")
	devi.join(token(c, 0), devisBet).claim(t)
	check := func() {
		t.Helper()
		if omar.get(c).May.SetResult || omar.get(c).May.Delete || devi.get(c).May.SetResult {
			t.Error("may decide")
		}
		omar.send("PUT", path+"/result", result).wantError(t, 409, "needs_others")
		omar.send("DELETE", path+"/result", "").wantError(t, 409, "needs_others")
		omar.send("DELETE", path, "").wantError(t, 409, "needs_others")
		for _, res := range []response{
			devi.send("PUT", path+"/result", result), devi.send("DELETE", path+"/result", ""), devi.send("DELETE", path, ""),
		} {
			res.wantError(t, 403, "not_allowed")
		}
	}
	check()
	omar.start(c).claim(t)
	check()

	// With open invitations only, the owner can delete it, and they end
	c = omar.offer(omar.create(rain), roundWith("", byName("devi")))
	link := token(c, 0)
	omar.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	s.isOver(t, devi.send("POST", "/api/invitations/lookup", link))
}

func (b *browser) deleteAccount(name string) {
	b.t.Helper()
	b.confirm("deletion", b.askFor("/api/me/deletion", ""), b.codeFor(name+"@example.org")).want(b.t, 204, "")
}

func TestDeletingAnAccountLeavesTheWagersOfOthers(t *testing.T) {
	const thoughts = `{"probabilities":[5000,5000],"note":"omar thinks"}`
	start := func(t *testing.T, s *site) (omar, devi *browser, c claims.View) {
		omar, devi = s.user("omar"), s.user("devi")
		omar.create(rain) // only theirs
		c = omar.offer(omar.create(rain), roundWith("", byName("devi"), byLink("Eve")))
		devi.join(token(c, 0), devisBet).claim(t)
		omar.send("POST", "/api/claims/"+c.ID+"/entries", thoughts).claim(t)
		return omar, devi, c
	}
	t.Run("the owner of a bet", func(t *testing.T) {
		s := newSite(t)
		omar, devi, c := start(t, s)
		omar.start(c).claim(t)
		omar.deleteAccount("omar")
		after := devi.get(c)
		if p := after.Participants[0]; p.Kind != "deleted" || p.Name != nil || p.Username != nil {
			t.Errorf("%+v", p)
		}
		if e := after.Entries; len(after.Rounds) != 1 || len(e) != 2 || e[0].Probabilities[0] != 8123 || e[0].Note != "" {
			t.Errorf("%+v", after)
		}
		if !after.May.SetResult {
			t.Error("nobody can say what happened")
		}
		if content := s.content(); strings.Contains(content, "omar") {
			t.Errorf("still something of omar:\n%s", content)
		}
		if done := devi.setResult(after, 0); *done.Rounds[0].Participants[1].Payout >= 0 {
			t.Errorf("%+v", done.Rounds)
		}
		if n := s.query(`SELECT count(*) FROM claims`)[0]; n != "1" {
			t.Errorf("%s claims", n)
		}
	})
	t.Run("the owner of a waiting round", func(t *testing.T) {
		s := newSite(t)
		omar, devi, c := start(t, s)
		eve := s.user("eve")
		omar.deleteAccount("omar")
		after := devi.get(c)
		if len(after.Participants) != 1 || len(after.Waiting.People) != 1 || !after.May.ManageRound {
			t.Errorf("%+v", after)
		}
		if after := eve.join(token(c, 1), chausBet).claim(t); len(after.Rounds) != 1 {
			t.Errorf("%+v", after)
		}
	})
	// Nobody who stays has typed the numbers of the guests, or can speak for them
	t.Run("the owner of a waiting round with a guest", func(t *testing.T) {
		s := newSite(t)
		omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
		c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Eve")))
		alone := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi"), byLink("Eve")))
		devi.join(token(c, 0), devisBet).claim(t)
		devi.join(token(alone, 0), devisBet).claim(t)
		s.browser().send("POST", "/api/invitations/decline", token(alone, 1)) // reveals it: this guest stays
		omar.deleteAccount("omar")
		after := devi.get(c)
		if len(after.Participants) != 1 || len(after.Waiting.People) != 1 {
			t.Errorf("%+v", after)
		}
		if got := devi.send("GET", "/api/claims/"+c.ID, "").body; strings.Contains(got, "Baani") {
			t.Errorf("still something of the guest: %s", got)
		}
		wantHidden(t, "the claim", devi.send("GET", "/api/claims/"+c.ID, "").body, "omar", "Baani")
		if after := devi.get(alone); len(after.Rounds) != 1 || len(after.Rounds[0].Participants) != 3 {
			t.Errorf("%+v", after)
		}
		if after := eve.join(token(c, 1), chausBet).claim(t); len(after.Rounds) != 1 || len(after.Participants) != 2 {
			t.Errorf("%+v", after)
		}
	})
	t.Run("the last one that was ready", func(t *testing.T) {
		s := newSite(t)
		omar, devi, c := start(t, s)
		s.browser().send("POST", "/api/invitations/lookup", token(c, 1))
		devi.deleteAccount("devi")
		after := omar.get(c)
		if len(after.Participants) != 1 || after.Waiting == nil || len(after.Waiting.Invitations) != 1 {
			t.Errorf("%+v", after)
		}
		if content := s.content(); strings.Contains(content, "devi") {
			t.Errorf("still something of devi:\n%s", content)
		}
	})
	t.Run("both", func(t *testing.T) {
		s := newSite(t)
		omar, devi, c := start(t, s)
		omar.start(c).claim(t)
		devi.deleteAccount("devi")
		if after := omar.get(c); len(after.Rounds) != 1 || !after.May.SetResult || !after.May.Delete {
			t.Errorf("%+v", after)
		}
		if content := s.content(); strings.Contains(content, "devi") {
			t.Errorf("still something of devi:\n%s", content)
		}
		omar.deleteAccount("omar")
		if n := s.query(`SELECT count(*) FROM claims`)[0]; n != "0" {
			t.Errorf("%s claims", n)
		}
	})
}

// Nobody else has invited them. Whoever has the link can still use it.
func TestInvitationsOfADeletedAccount(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byName("chau"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	if n := len(chau.tasks().Invitations); n != 1 {
		t.Errorf("%d invitations", n)
	}
	omar.deleteAccount("omar")
	s.wantPosted() // it would not say who invites
	if got := chau.tasks().Invitations; len(got) != 0 {
		t.Errorf("chau hears of %+v", got)
	}
	const deleted = `"inviter":{"name":null,"username":null}`
	s.browser().send("POST", "/api/invitations/lookup", token(c, 1)).want(t, 200, `{`+deleted+`,"joined":null,"claim":null,"guest":null,"answered":false}`)
	if got := chau.send("GET", "/api/me/export", "").body; !strings.Contains(got, `"invitations":[{`+deleted) {
		t.Errorf("export: %s", got)
	}
	// Devi has the round now. What she renews comes from her.
	path := fmt.Sprintf("/api/claims/%s/invitations/%d", c.ID, c.Waiting.Invitations[1].ID)
	renewed := devi.send("POST", path, `{}`).claim(t)
	if got := chau.tasks().Invitations; len(got) != 1 || *got[0].Inviter.Username != "devi" {
		t.Errorf("chau hears of %+v", got)
	}
	if mails := s.wantPosted("chau"); !strings.HasPrefix(mails[0].Subject, "devi invites") {
		t.Errorf("mail: %+v", mails[0])
	}
	chau.join(token(renewed, 0), chausBet).claim(t)
}

// The inviter has typed the name, and must not find out that there was an account.
func TestAnInvitedPersonDeletesTheAccount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
	before := omar.send("GET", "/api/claims/"+c.ID, "").body
	devi.deleteAccount("devi")
	omar.send("GET", "/api/claims/"+c.ID, "").want(t, 200, before)
	if tasks := s.userWith("devi@example.org", "devi-2").tasks(); len(tasks.Invitations) != 0 {
		t.Error("a new account with the same address gets the invitation")
	}
	omar.start(c).claim(t)
	if n := s.query(`SELECT count(*) FROM invitations`)[0]; n != "0" {
		t.Errorf("%s invitations are left", n)
	}
}

// Whoever joins a wager whose day has come already has just looked at it.
func TestNoReminderForSomebodyWhoJoinsLate(t *testing.T) {
	s := newSite(t) // it is 2027-01-15, 08:00 UTC
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(with(rain, `"expectedOn":"2027-01-16"`)), roundWith("", byLink("Devi")))
	s.wait(30 * time.Hour)
	devi.join(token(c, 0), devisBet).claim(t)
	before := len(s.mails)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if mails := s.mails[before:]; len(mails) != 1 || mails[0].To != "omar@example.org" || strings.Contains(mails[0].Body, "rains") {
		t.Errorf("mails %+v", mails)
	}
}

func TestTokensAreNotInTheLog(t *testing.T) {
	var log bytes.Buffer
	before := slog.Default()
	slog.SetDefault(slog.New(slog.NewTextHandler(&log, &slog.HandlerOptions{Level: slog.LevelDebug})))
	t.Cleanup(func() { slog.SetDefault(before) })
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi")))
	omar.offerOf(token(c, 0))
	if err := s.store.Close(); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"lookup", "join", "decline"} {
		omar.send("POST", "/api/invitations/"+path, token(c, 0)).wantError(t, 500, "internal")
	}
	if strings.Contains(log.String(), *c.Waiting.Invitations[0].Token) || !strings.Contains(log.String(), "level=ERROR") {
		t.Errorf("log: %s", &log)
	}
}

// typed is what omar says for somebody who was invited.
func typed(i claims.Invitation) string {
	return fmt.Sprintf(`"guests":[{"invitation":%d,%s}]`, i.ID, devisBet)
}

func (b *browser) answerFor(c claims.View, i int) response {
	b.t.Helper()
	return b.answer(c, `{"own":{`+omarsBet+`},`+typed(c.Waiting.Invitations[i])+`}`)
}

func TestTheOwnerTypesTheNumbersOfSomebodyInvited(t *testing.T) {
	// It must not make a difference for the owner whether the address has an account
	for name, prepare := range map[string]func(*site){"no account": func(*site) {}, "an account": func(s *site) { s.user("zoe") }} {
		t.Run(name, func(t *testing.T) {
			s := newSite(t)
			omar := s.user("omar")
			prepare(s)
			c := omar.offer(omar.create(rain), roundWith("", byMailAs("zoe@example.org", " Zoe  K. "), byLink("Bo")))
			link := token(c, 0)
			got := omar.answerFor(c, 0).claim(t)
			if i := got.Waiting.Invitations; len(i) != 1 || i[0].Label != "Bo" || len(got.Participants) != 2 ||
				*got.Participants[1].Name != "Zoe K." || got.Participants[1].Kind != "guest" || got.Version == c.Version {
				t.Errorf("after the answer %+v %+v", got.Participants, i)
			}
			// The link works as before, but leads to the guest. It is the same that the owner can copy
			if omar.guestLink("Zoe K.") != link {
				t.Error("another link")
			}
			s.browser().send("POST", "/api/invitations/lookup", link).want(t, 200,
				`{"inviter":{"name":"omar","username":"omar"},"joined":null,"claim":null,"guest":null,"answered":true}`)
			eve := s.user("eve")
			eve.send("POST", "/api/invitations/join", link).wantError(t, 410, "invitation_over")
			eve.send("POST", "/api/guests/accept", link).want(t, 204, "")
			if after := omar.get(got); after.Participants[1].Kind != "account" || len(after.Waiting.Invitations) != 1 {
				t.Errorf("not taken over: %+v", after.Participants)
			}
		})
	}
}

func TestTypingTheLastMissingNumbersStartsTheWager(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Zoe")))
	got := omar.answerFor(c, 0).claim(t)
	if got.Waiting != nil || len(got.Rounds) != 1 || len(got.Rounds[0].Participants) != 2 {
		t.Errorf("not started: %+v", got)
	}
	// No is still possible, and the bet stays
	devi.send("POST", "/api/guests/decline", token(c, 0)).want(t, 204, "")
	omar.wantNotices("not_mine Zoe")
	if after := omar.get(got); len(after.Rounds) != 1 || *after.Participants[1].Name != "Zoe" {
		t.Errorf("changed: %+v", after)
	}
}

func TestWhoseNumbersTheOwnerCannotType(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi"), byLink("Eve"), byLink("Bo"), byLink("Chau")))
	omar.answerFor(c, 0).wantInvalid(t, "This person answers for themselves.")
	joined := eve.join(token(c, 1), devisBet).claim(t)
	eve.answer(joined, `{"own":{`+devisBet+`},`+typed(c.Waiting.Invitations[2])+`}`).wantInvalid(t, "yourself and your guests")
	c2 := omar.get(c)
	omar.answer(c2, `{"own":{`+omarsBet+`},`+typed(c.Waiting.Invitations[1])+`}`).wantError(t, 410, "invitation_over") // eve is in it

	// Whoever has said no can change their mind, but the old link does not come back
	devi.send("POST", "/api/invitations/decline", token(c, 2)).want(t, 204, "")
	c = omar.get(c)
	at := slices.IndexFunc(c.Waiting.Invitations, func(i claims.Invitation) bool { return i.Label == "Bo" })
	old := token(c2, slices.IndexFunc(c2.Waiting.Invitations, func(i claims.Invitation) bool { return i.Label == "Bo" }))
	omar.answerFor(c, at).claim(t)
	omar.wantNotices()
	devi.send("POST", "/api/guests/lookup", old).wantError(t, 410, "invitation_over")
}

// The owner calls somebody the same wherever they are, so a link for them leads to all of it.
func TestJoiningTakesOverTheGuest(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	const zoe = `{"name":"Zoe",` + devisBet + `}`
	before := omar.offer(omar.create(with(rain, `"text":"It snowed"`)), roundWith(zoe))
	c := omar.offer(omar.create(rain), roundWith("", byLink("zoe")))
	byUsername := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	var offer claims.Offer
	look := func(b *browser, link string) *claims.GuestWagers {
		t.Helper()
		offer = claims.Offer{}
		if err := json.Unmarshal([]byte(b.send("POST", "/api/invitations/lookup", link).body), &offer); err != nil {
			t.Fatal(err)
		}
		return offer.Guest
	}
	if g := look(devi, token(c, 0)); g == nil || len(g.Wagers) != 1 || g.Wagers[0].Text != "It snowed" || g.Name != "zoe" {
		t.Errorf("offered %+v", g)
	}
	if look(s.browser(), token(c, 0)) != nil || look(devi, token(byUsername, 0)) != nil {
		t.Error("shows the wagers of the guest")
	}
	devi.join(token(byUsername, 0), devisBet).claim(t)
	if p := omar.get(before).Participants[1]; p.Kind != "guest" {
		t.Errorf("a username is no name of a guest: %+v", p)
	}
	devi.join(token(c, 0), devisBet).claim(t)
	if p := omar.get(before).Participants[1]; p.Kind != "account" || *p.Username != "devi" {
		t.Errorf("not taken over: %+v", p)
	}
}

func TestTwoLinksForTheSameGuest(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith(baani))
	first := omar.guestLink("Baani")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Baani")))
	second := token(c, 0)
	omar.answerFor(c, 0).claim(t)
	omar.guestLink("Baani") // must not end one of them
	for _, link := range []string{first, second} {
		devi.send("POST", "/api/guests/lookup", link).ok(t)
	}
	omar.send("POST", "/api/guests/link", `{"name":"Baani","fresh":true}`).ok(t)
	for _, link := range []string{first, second} {
		devi.send("POST", "/api/guests/lookup", link).wantError(t, 410, "invitation_over")
	}
}
