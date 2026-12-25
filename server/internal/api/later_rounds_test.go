package api

import (
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// The second bets of omar and devi, which can be told apart from all others. See secrets.
const (
	secondBet   = `"probabilities":[2222,7778],"maxBet":5151,"note":"omars second"`
	devisSecond = `"probabilities":[4141,5859],"maxBet":6262,"note":"devis second"`
	evesBet     = `"probabilities":[7373,2627],"maxBet":8484,"note":"eves secret"`
	guestSecond = `"probabilities":[9292,708],"maxBet":3737,"note":"guests second"`
)

func init() {
	secrets["omar 2"] = []string{"2222", "22.22", "7778", "77.78", "5151", "51.51", "omars second"}
	secrets["devi 2"] = []string{"4141", "41.41", "5859", "58.59", "6262", "62.62", "devis second"}
	secrets["eve"] = []string{"7373", "73.73", "2627", "26.27", "8484", "84.84", "eves secret"}
	secrets["Baani 2"] = []string{"9292", "92.92", "708]", "7.08", "3737", "37.37", "guests second"}
}

// nextRound proposes another round of a wager as the user sees it.
func (b *browser) nextRound(c claims.View, own, guests string, invitations ...string) response {
	b.t.Helper()
	return b.send("POST", "/api/claims/"+c.ID+"/rounds", fmt.Sprintf(`{"version":%d,"own":{%s},"guests":[%s],"invitations":[%s]}`,
		b.get(c).Version, own, guests, strings.Join(invitations, ",")))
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

func (s *site) guestIn(c claims.View, name, bet string) string {
	return fmt.Sprintf(`{"participant":%d,%s}`, s.idOf(c, name), bet)
}

func states(c claims.View) string {
	if c.Waiting == nil {
		return "none"
	}
	var all []string
	for _, p := range c.Waiting.People {
		all = append(all, p.State)
	}
	return strings.Join(all, " ")
}

// devi proposes, chau is new, omar is the owner and speaks for Baani.
func TestALaterRoundHidesNumbersToo(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerWithBaani(omar, devi)
	if may := devi.get(c).May; !may.ProposeRound || may.AddRound || may.Answer || may.ManageRound {
		t.Errorf("devi may %+v", may)
	}
	proposed := devi.nextRound(c, devisSecond, "", byName("chau"), byLink("Eve"))
	c = proposed.claim(t)
	if states(c) != "waiting ready" || c.Waiting.Number != 2 || *c.Waiting.Proposer != s.idOf(c, "devi") || len(c.Rounds) != 1 {
		t.Errorf("%+v", c)
	}
	if c.AtRisk != 1357+6262 || omar.get(c).AtRisk != 1357 {
		t.Errorf("at risk: devi %d, omar %d", c.AtRisk, omar.get(c).AtRisk)
	}
	wantHidden(t, "omar", omar.everything(c), "devi 2")
	wantShown(t, "omar", omar.everything(c), "omar", "devi", "Baani") // the first round
	if got := omar.get(c); got.Waiting.Invitations[0].Token != nil || !got.May.Answer || !got.May.LeaveRound ||
		got.May.ManageRound || got.May.StartRound || got.May.ProposeRound {
		t.Errorf("omar sees %+v and may %+v", got.Waiting, got.May)
	}

	// The invited person hears only that there was a round
	offer := chau.offerOf(token(c, 0))
	if offer.Claim.EarlierRounds != 1 || len(offer.Claim.People) != 2 || *offer.Inviter.Username != "devi" {
		t.Errorf("offer %+v", offer.Claim)
	}
	wantHidden(t, "the invitation", chau.send("POST", "/api/invitations/lookup", token(c, 0)).body, "omar", "devi", "Baani", "devi 2")
	joined := chau.join(token(c, 0), chausBet)
	hidden := []string{"omar", "devi", "Baani", "devi 2", "omar 2", "Baani 2"}
	wantHidden(t, "the answer to chau", joined.body, hidden...)
	wantShown(t, "the answer to chau", joined.body, "chau")
	path := "/api/claims/" + c.ID
	sees := func(when string) {
		t.Helper()
		wantHidden(t, "chau "+when, chau.everything(c), hidden...)
		wantShown(t, "chau "+when, chau.everything(c), "chau")
		got := chau.get(c)
		if len(got.Rounds) != 0 || got.Waiting.Number != 2 || got.AtRisk != 9753 || len(got.Participants) != 4 {
			t.Errorf("%s: %+v", when, got)
		}
		if got.May != (claims.Rights{AddEntry: true, ProposeChange: true, Answer: true, LeaveRound: true, ShareLog: true, ProposeShare: true}) {
			t.Errorf("%s: chau may %+v", when, got.May)
		}
		for _, res := range []response{
			chau.answer(c, own(chausBet)),
			chau.start(c),
			chau.nextRound(c, chausBet, ""),
			chau.propose(c, s.happened(c, 0)),
			chau.send("PUT", path+"/result", `{"outcome":null,`+today+`}`),
			chau.send("DELETE", path+"/result", ""),
			chau.send("PATCH", path, `{"text":"It snows"}`),
			chau.send("DELETE", path, ""),
			chau.send("DELETE", path+"/entries/1", ""),
			chau.send("POST", path+"/entries", `{"probabilities":[5000,5000]}`),
		} {
			wantHidden(t, "chau "+when, res.body, hidden...)
		}
	}
	sees("before omar answers")

	// The owner answers, with the guest
	answered := omar.answer(c, `{"own":{`+secondBet+`},"guests":[`+s.guestIn(c, "Baani", guestSecond)+`]}`)
	wantHidden(t, "the answer to omar", answered.body, "devi 2", "chau")
	wantShown(t, "the answer to omar", answered.body, "omar 2", "Baani 2", "devi")
	wantHidden(t, "devi", devi.everything(c), "omar 2", "Baani 2", "chau")
	wantHidden(t, "omar", omar.everything(c), "devi 2", "chau")
	sees("after omar has answered")
	if got := devi.get(c); states(got) != "ready ready ready ready" || got.Waiting.People[1].MaxBet != nil {
		t.Errorf("%+v", got.Waiting)
	}
	// Whoever does not take part sees no more than the others
	omar.decline(c).claim(t)
	wantHidden(t, "omar without a bet", omar.everything(c), "devi 2", "chau")
	if got := devi.get(c); states(got) != "out ready ready" {
		t.Errorf("Baani has nobody to speak for: %+v", got.Waiting)
	}

	last := s.user("eve").join(token(c, 1), evesBet)
	all := []string{"omar", "devi", "Baani", "devi 2", "chau", "eve"}
	wantShown(t, "the last answer", last.body, all...)
	wantHidden(t, "the last answer", last.body, "omar 2", "Baani 2")
	for _, b := range []*browser{omar, devi, chau} {
		wantShown(t, "the revealed round", b.everything(c), all...)
		if got := b.get(c); got.Waiting != nil || len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 3 || !got.May.ProposeRound {
			t.Errorf("%+v", got)
		}
	}
	wantShown(t, "the private log", omar.everything(c), "omar 2")
	// What was the guest's belongs to nobody
	if strings.Contains(s.content(), "guests second") {
		t.Error("the numbers of the guest are left")
	}
	wantRisk := map[*browser]int64{omar: 1357, devi: 1357 + 6262, chau: 6262}
	for b, want := range wantRisk {
		if got := b.get(c).AtRisk; got != want {
			t.Errorf("at risk %d, want %d", got, want)
		}
	}
	if voters := chau.propose(c, s.happened(c, 0)).claim(t).Proposals[0].Voters; len(voters) != 4 {
		t.Errorf("voters %+v", voters)
	}
}

func TestARoundWaitsForParticipantsWithoutADeadline(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	devi.nextRound(c, devisSecond, "", byLink("Eve")).claim(t)
	chau.answer(c, own(chausBet)).claim(t)
	s.wait(7*day - time.Minute)
	for _, b := range []*browser{omar, chau} {
		b.withdraw(c).wantError(t, 403, "not_allowed")
	}
	s.wait(30 * day)
	s.concludeRounds()
	got := devi.get(c)
	if states(got) != "waiting ready ready" || got.Waiting.Invitations[0].State != "out" || !got.May.StartRound {
		t.Fatalf("%+v, %+v", got.Waiting, got.May)
	}
	for _, b := range []*browser{omar, chau} {
		b.start(c).wantError(t, 403, "not_allowed")
	}
	devi.decline(c).wantError(t, 403, "not_allowed") // whoever proposes withdraws it
	started := devi.start(c).claim(t)
	if len(started.Rounds) != 2 || len(started.Rounds[1].Participants) != 2 {
		t.Errorf("%+v", started)
	}
	omar.answer(c, own(secondBet)).wantError(t, 409, "round_over")
	omar.start(c).wantError(t, 409, "round_over")
}

func TestDecliningALaterRound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	devi.nextRound(c, devisSecond, "").claim(t)

	// Another opinion is possible until the end
	version := omar.get(c).Version
	declined := chau.decline(c).claim(t)
	if states(declined) != "waiting ready out" || declined.May.LeaveRound || !declined.May.Answer || declined.AtRisk != 2468 {
		t.Errorf("%+v, %+v", declined.Waiting, declined.May)
	}
	if omar.get(c).Version == version {
		t.Error("nobody notices it")
	}
	chau.decline(c).wantError(t, 403, "not_allowed")
	again := chau.answer(c, own(chausBet)).claim(t)
	if states(again) != "waiting ready ready" || again.AtRisk != 2468+9753 {
		t.Errorf("%+v", again.Waiting)
	}
	// Other numbers are nobody's business
	version = omar.get(c).Version
	chau.answer(c, own(evesBet)).claim(t)
	if omar.get(c).Version != version {
		t.Error("the others notice other numbers")
	}
	chau.decline(c).claim(t)

	// The last one declines too: too few are left
	omar.decline(c).claim(t)
	for _, b := range []*browser{omar, devi, chau} {
		if got := b.get(c); got.Waiting != nil || len(got.Rounds) != 1 || !got.May.ProposeRound || len(got.Participants) != 3 {
			t.Errorf("%+v", got)
		}
	}
	// Each keeps what they have thought, and nobody else sees it
	wantShown(t, "devi", devi.everything(c), "devi 2")
	wantShown(t, "chau", chau.everything(c), "eve")
	wantHidden(t, "omar", omar.everything(c), "devi 2", "eve")
	if n := s.query(`SELECT count(*) FROM round_declines`)[0]; n != "0" {
		t.Errorf("%s rows are left", n)
	}
}

func TestNewPeopleLeaveWithARoundThatEnds(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	for name, end := range map[string]func(claims.View){
		"withdrawn": func(c claims.View) { devi.withdraw(c).claim(t) },
		"nobody else": func(c claims.View) {
			chau.decline(c).want(t, 204, "")
			omar.decline(c).claim(t)
		},
		"a result": func(c claims.View) {
			c = devi.propose(c, s.happened(c, 0)).claim(t)
			chau.answer(c, own(chausBet)).wantError(t, 409, "result_proposed")
			if got := chau.get(c); len(got.Proposals) != 1 || got.May.ProposeResult {
				t.Errorf("%+v", got)
			}
			wantHidden(t, "chau", chau.everything(c), "omar", "devi", "Baani", "devi 2")
			c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
			wantDecided(t, c, 0)
		},
	} {
		c := s.wagerWithBaani(omar, devi)
		waiting := devi.nextRound(c, devisSecond, "", byLink("Chau")).claim(t)
		chau.join(token(waiting, 0), chausBet).claim(t)
		chau.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[5000,5000],"note":"chau thinks"}`).claim(t)
		end(waiting)
		chau.send("GET", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")
		if content := s.content(); strings.Contains(content, "chaus secret") || strings.Contains(content, "chau thinks") {
			t.Errorf("%s: something of chau is left", name)
		}
		if got := devi.get(c); got.Waiting != nil || len(got.Rounds) != 1 || len(got.Participants) != 3 {
			t.Errorf("%s: %+v", name, got)
		}
		wantHidden(t, name, omar.everything(c), "devi 2")
		wantShown(t, name, devi.everything(c), "devi 2")
	}
}

func TestGuestsInALaterRound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerWithBaani(omar, devi)
	const mina = `{"name":" Mina ",` + evesBet + `}`
	baani2 := s.guestIn(c, "Baani", guestSecond)

	// Only the owner speaks for guests
	devi.nextRound(c, devisSecond, baani2).wantInvalid(t, "yourself and your guests")
	devi.nextRound(c, devisSecond, mina).wantInvalid(t, "yourself and your guests")
	devi.nextRound(c, devisSecond, "").claim(t)
	path := func(guests, without string) string {
		return fmt.Sprintf(`{"own":{%s},"guests":[%s],"without":[%s]}`, secondBet, guests, without)
	}
	for guests, message := range map[string]string{
		mina + `,{"name":"mina",` + evesBet + `}`:                        "Somebody else has the name mina",
		`{"name":"Baani",` + evesBet + `}`:                               "Somebody else has the name Baani",
		`{"name":"devi",` + evesBet + `}`:                                "Somebody else has the name devi",
		`{"name":"omar",` + evesBet + `}`:                                "as that is you",
		`{` + evesBet + `}`:                                              "Each guest needs a name",
		baani2 + `,` + baani2:                                            "yourself and your guests",
		fmt.Sprintf(`{"participant":%d,%s}`, s.idOf(c, "devi"), evesBet): "yourself and your guests",
	} {
		omar.answer(c, path(guests, "")).wantInvalid(t, message)
	}
	omar.answer(c, path("", fmt.Sprint(s.idOf(c, "devi")))).wantInvalid(t, "yourself and your guests")
	omar.answer(c, path(baani2, fmt.Sprint(s.idOf(c, "Baani")))).wantInvalid(t, "yourself and your guests")
	devi.answer(c, path("", fmt.Sprint(s.idOf(c, "Baani")))).wantInvalid(t, "yourself and your guests")
	if states(omar.get(c)) != "waiting ready" {
		t.Errorf("something was saved: %+v", omar.get(c).Waiting)
	}

	devi.withdraw(c).claim(t)
	omar.nextRound(c, secondBet, baani2+","+mina).claim(t)
	got := omar.get(c)
	if states(got) != "ready ready waiting ready" || len(got.Participants) != 4 {
		t.Errorf("%+v", got)
	}
	// Who is left out keeps their numbers
	omar.answer(c, path("", "")).claim(t)
	if got := devi.get(c); states(got) != "ready ready waiting ready" {
		t.Errorf("%+v", got.Waiting)
	}
	wantHidden(t, "devi", devi.everything(c), "omar 2", "Baani 2", "eve")
	version := devi.get(c).Version
	ids := fmt.Sprintf("%d,%d", s.idOf(got, "Baani"), s.idOf(got, "Mina"))
	omar.answer(c, path("", ids)).claim(t)
	if after := devi.get(c); states(after) != "ready waiting" || len(after.Participants) != 3 || after.Version == version {
		t.Errorf("%+v", after)
	}
	omar.answer(c, path(baani2, "")).claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	if got := devi.get(c); len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 3 {
		t.Errorf("%+v", got)
	}
	wantShown(t, "devi", devi.everything(c), "omar 2", "Baani 2")
}

// Nobody has to be asked.
func TestALaterRoundWithGuestsOnlyStartsAtOnce(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith(baani))
	omar.nextRound(c, secondBet, "").wantInvalid(t, "2 to 8 people")
	omar.send("POST", "/api/claims/"+c.ID+"/rounds", `{"own":{`+secondBet+`}}`).wantError(t, 409, "has_round")
	got := omar.nextRound(c, secondBet, s.guestIn(c, "Baani", guestSecond)+`,{"name":"Mina",`+evesBet+`}`).claim(t)
	if got.Waiting != nil || len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 3 || got.AtRisk != 1357+3737 {
		t.Errorf("%+v", got)
	}
	omar.send("POST", "/api/claims/"+c.ID+"/rounds", fmt.Sprintf(`{"version":%d,"stakes":"cookies","own":{%s},"guests":[%s]}`,
		got.Version, secondBet, s.guestIn(c, "Baani", guestSecond))).wantInvalid(t, "the same unit")
	// Omar is much surer than both in the first round, and less so in the second one
	done := omar.setResult(got, 0)
	var sum int64
	for _, r := range done.Rounds {
		sum += *r.Participants[0].Payout
	}
	var paid int64
	for _, p := range done.Settlements {
		if p.To == done.Participants[0].ID {
			paid += p.Amount
		} else if p.From == done.Participants[0].ID {
			paid -= p.Amount
		}
	}
	if sum == 0 || paid != sum || len(done.Settlements) != 2 {
		t.Errorf("payouts %d, settlements %+v", sum, done.Settlements)
	}
	if list := omar.list("wagers", "finished"); *list[0].Payout != sum {
		t.Errorf("%+v", list)
	}
}

// Rounds at 08:00, 09:00 and 10:00, each with other people. The result was known at 09:30.
func TestScoresOverSeveralRounds(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi)
	s.wait(time.Hour)
	devi.nextRound(c, devisSecond, "", byLink("Chau")).claim(t)
	chau.join(token(devi.get(c), 0), chausBet).claim(t)
	omar.decline(c).claim(t)
	s.wait(time.Hour)
	chau.nextRound(c, evesBet, "").claim(t)
	omar.answer(c, own(secondBet)).claim(t)
	devi.decline(c).claim(t)
	c = chau.get(c)
	if len(c.Rounds) != 3 || c.AtRisk != 6262+5151 {
		t.Fatalf("%+v", c)
	}
	s.wait(30 * time.Hour)
	end := time.Date(2027, 1, 15, 9, 30, 0, 0, time.UTC).Unix()
	proposal := fmt.Sprintf(`{"kind":"result","result":{"outcome":%d,"knownOn":"2027-01-14","knownAt":%d}}`, c.Outcomes[0].ID, end)
	c = omar.propose(c, proposal).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	chau.vote(c, c.Proposals[0].ID, true).claim(t)
	c = chau.get(c)
	if c.Rounds[0].Counts != true || !c.Rounds[1].Counts || c.Rounds[2].Counts || c.AtRisk != 6262 {
		t.Fatalf("%+v", c)
	}
	// Payout = half of the difference of the scores × the lowest max bet
	brier := func(yes int64) float64 {
		return 2 * float64(certainly-yes) * float64(certainly-yes) / certainly / certainly
	}
	payout := func(most, mine, theirs int64) int64 {
		return int64(float64(most)*(brier(theirs)-brier(mine))/2+1000.5) - 1000
	}
	first, second := payout(2468, 8123, 3456), payout(6262, 4141, 1234)
	var got []string
	for i, r := range c.Rounds {
		for _, p := range r.Participants {
			text := "none"
			if p.Payout != nil {
				text = fmt.Sprint(*p.Payout)
			}
			got = append(got, fmt.Sprintf("%d:%s", i+1, text))
		}
	}
	want := []string{fmt.Sprintf("1:%d", first), fmt.Sprintf("1:%d", -first), fmt.Sprintf("2:%d", second), fmt.Sprintf("2:%d", -second),
		"3:none", "3:none"}
	if !slices.Equal(got, want) {
		t.Errorf("payouts %v, want %v", got, want)
	}
	for b, want := range map[*browser]int64{omar: first, devi: second - first, chau: -second} {
		if list := b.list("wagers", "finished"); *list[0].Payout != want {
			t.Errorf("%d, want %d", *list[0].Payout, want)
		}
	}
	// Omar: 8123 all the time. Devi: 3456 for an hour, then 4141 for half of one. Chau: 1234 from her first round on
	wantScore(t, omar.get(c).Score, brier(8123))
	wantScore(t, devi.get(c).Score, (2*brier(3456)+brier(4141))/3)
	wantScore(t, chau.get(c).Score, brier(1234))
}

const certainly = 10000

func TestOneRoundWaitsAtATime(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	version := c.Version
	body := func(b string) string { return fmt.Sprintf(`{"version":%d,"own":{%s}}`, version, b) }
	codes := atOnce(func(b *browser) response { return b.send("POST", "/api/claims/"+c.ID+"/rounds", body(evesBet)) }, omar, devi, chau)
	slices.Sort(codes)
	if !slices.Equal(codes, []int{200, 409, 409}) {
		t.Errorf("%v", codes)
	}
	if n := s.query(`SELECT count(*) FROM rounds`)[0]; n != "2" {
		t.Errorf("%s rounds", n)
	}
	devi.nextRound(c, devisSecond, "").wantError(t, 409, "round_waits")

	// The answer to a proposal can have been lost
	other := s.wagerOf(omar, devi)
	again := with(fmt.Sprintf(`{"version":%d,"own":{%s}}`, other.Version, secondBet), `"key":"k"`)
	first := omar.send("POST", "/api/claims/"+other.ID+"/rounds", again).claim(t)
	if second := omar.send("POST", "/api/claims/"+other.ID+"/rounds", again).claim(t); second.Version != first.Version {
		t.Errorf("proposed twice: %+v", second)
	}
}

// The last two answers at the same moment
func TestALaterRoundStartsOnce(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	for range 5 {
		c := s.wagerOf(omar, devi, chau)
		omar.nextRound(c, secondBet, "").claim(t)
		answers := map[*browser]string{}
		for _, b := range []*browser{devi, chau} {
			answers[b] = fmt.Sprintf(`{"version":%d,"own":{%s}}`, b.get(c).Version, evesBet)
		}
		codes := atOnce(func(b *browser) response { return b.send("PUT", "/api/claims/"+c.ID+"/rounds/2/answer", answers[b]) }, devi, chau)
		slices.Sort(codes)
		if !slices.Equal(codes, []int{200, 409}) { // the second one has to look first
			t.Fatalf("%v", codes)
		}
		for _, b := range []*browser{devi, chau} {
			if states(b.get(c)) != "none" {
				b.answer(c, own(evesBet))
			}
		}
		if got := omar.get(c); len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 3 {
			t.Errorf("%+v", got)
		}
	}
}

func TestAtMostEightPeopleInAllRounds(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerWithBaani(omar, devi)
	six := []string{byLink("A"), byLink("B"), byLink("C"), byLink("D"), byLink("E"), byLink("F")}
	devi.nextRound(c, devisSecond, "", six...).wantInvalid(t, "2 to 8 people")
	if got := devi.get(c); got.Waiting != nil {
		t.Errorf("%+v", got.Waiting)
	}
	devi.nextRound(c, devisSecond, "", six[1:]...).claim(t)
	devi.send("POST", "/api/claims/"+c.ID+"/invitations", byLink("G")).wantInvalid(t, "2 to 8 people")
	omar.answer(c, `{"own":{`+secondBet+`},"guests":[{"name":"Mina",`+evesBet+`}]}`).wantInvalid(t, "2 to 8 people")
	omar.send("POST", "/api/claims/"+c.ID+"/invitations", byLink("G")).wantError(t, 403, "not_allowed")
	devi.uninvite(devi.get(c), 4, "waits").claim(t)
	omar.answer(c, `{"own":{`+secondBet+`},"guests":[{"name":"Mina",`+evesBet+`}]}`).claim(t)
}

func TestWithdrawingAnInvitationToALaterRound(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	devi.nextRound(c, devisSecond, "", byLink("Chau"), byLink("Eve")).claim(t)
	devi.uninvite(devi.get(c), 1, "starts").wantError(t, 409, "conflict")
	devi.uninvite(devi.get(c), 1, "waits").claim(t)
	devi.uninvite(devi.get(c), 0, "waits").claim(t) // for omar
	devi.send("POST", "/api/claims/"+c.ID+"/invitations", byLink("Bo")).claim(t)
	omar.decline(c).claim(t)
	devi.uninvite(devi.get(c), 0, "starts").wantError(t, 409, "conflict")
	if got := devi.uninvite(devi.get(c), 0, "ends").claim(t); got.Waiting != nil || len(got.Rounds) != 1 {
		t.Errorf("%+v", got)
	}
}

func TestDeletingAnAccountWhileALaterRoundWaits(t *testing.T) {
	start := func(t *testing.T) (s *site, omar, devi, chau, eve *browser, c claims.View) {
		s = newSite(t)
		omar, devi, chau, eve = s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
		c = s.wagerWithBaani(omar, devi)
		devi.nextRound(c, devisSecond, "", byLink("Chau"), byLink("Eve")).claim(t)
		waiting := devi.get(c)
		chau.join(token(waiting, 0), chausBet).claim(t)
		omar.answer(c, `{"own":{`+secondBet+`},"guests":[`+s.guestIn(c, "Baani", guestSecond)+`]}`).claim(t)
		return s, omar, devi, chau, eve, waiting
	}
	t.Run("the owner", func(t *testing.T) {
		s, omar, devi, chau, eve, c := start(t)
		omar.deleteAccount("omar")
		got := devi.get(c)
		if states(got) != "ready ready" || len(got.Participants) != 4 || !got.May.Edit || !got.May.ManageRound {
			t.Errorf("%+v", got)
		}
		content := s.content()
		if strings.Contains(content, "omar") || strings.Contains(content, "guests second") {
			t.Errorf("still something of omar:\n%s", content)
		}
		wantHidden(t, "chau", chau.everything(c), "omar", "devi", "Baani", "devi 2")
		if got := eve.join(token(c, 1), evesBet).claim(t); len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 3 {
			t.Errorf("%+v", got)
		}
	})
	t.Run("whoever has proposed it", func(t *testing.T) {
		s, omar, devi, chau, eve, c := start(t)
		devi.deleteAccount("devi")
		got := omar.get(c)
		if states(got) != "ready ready ready" || got.Waiting.Proposer != nil || !got.May.ManageRound || !got.May.StartRound {
			t.Errorf("%+v, %+v", got.Waiting, got.May)
		}
		if chau.get(c).May.ManageRound {
			t.Error("chau manages it")
		}
		// The new manager can renew the links
		if got.Waiting.Invitations[0].Token == nil {
			t.Error("omar does not see the link")
		}
		if strings.Contains(s.content(), "devi") {
			t.Error("still something of devi")
		}
		if got := eve.join(token(c, 1), evesBet).claim(t); len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 4 {
			t.Errorf("%+v", got)
		}
	})
	t.Run("both", func(t *testing.T) {
		s, omar, devi, chau, eve, c := start(t)
		omar.deleteAccount("omar")
		devi.deleteAccount("devi")
		// Chau has never seen the bets of omar and devi, so there is nothing for her to take over
		chau.send("GET", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")
		s.isOver(t, eve.send("POST", "/api/invitations/lookup", token(c, 1)))
		if n := s.query(`SELECT count(*) FROM claims`)[0]; n != "0" {
			t.Errorf("%s claims", n)
		}
	})
	t.Run("the last one who is missing", func(t *testing.T) {
		s := newSite(t)
		omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
		c := s.wagerOf(omar, devi, chau)
		omar.nextRound(c, secondBet, "").claim(t)
		devi.answer(c, own(devisSecond)).claim(t)
		chau.deleteAccount("chau")
		if got := devi.get(c); len(got.Rounds) != 2 || len(got.Rounds[1].Participants) != 2 {
			t.Errorf("%+v", got)
		}
	})
	t.Run("somebody who has joined with it", func(t *testing.T) {
		s, _, devi, chau, _, c := start(t)
		chau.deleteAccount("chau")
		if got := devi.get(c); states(got) != "ready ready ready" || len(got.Participants) != 3 {
			t.Errorf("%+v", got)
		}
		if strings.Contains(s.content(), "chaus secret") {
			t.Error("still something of chau")
		}
	})
}

func TestMailsAboutALaterRound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	s.user("eve")
	omar.send("PATCH", "/api/me", `{"displayName":"Buy at evil.example"}`)
	c := s.wagerOf(omar, devi, chau)
	s.posted()
	omar.nextRound(c, secondBet, "", byName("eve")).claim(t)
	mails := s.wantPosted("chau", "devi", "eve")
	if !strings.HasPrefix(mails[2].Subject, "omar invites you") {
		t.Errorf("%+v", mails[2])
	}
	m := mails[1]
	if m.Subject != "omar proposes a new round of your wager" || !strings.Contains(m.Body, "/claims/"+c.ID+"\n") {
		t.Errorf("%+v", m)
	}
	for _, m := range mails {
		if strings.Contains(m.Body, "rains") || strings.Contains(m.Body, "evil") || strings.Contains(m.Body, "Yes") {
			t.Errorf("%s", m.Body)
		}
	}
	s.wantPosted()
	if export := devi.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"invitationMails":[{`) {
		t.Errorf("export %s", export)
	}

	omar.withdraw(c).claim(t)
	omar.nextRound(c, secondBet, "").claim(t)
	s.wantPosted() // one mail a day about one wager, or somebody could use up all mails of others
	end := func() {
		omar.withdraw(c).claim(t)
		s.wait(25 * time.Hour)
	}
	propose := func() { omar.nextRound(c, secondBet, "").claim(t) }
	// Whoever has answered needs none
	end()
	propose()
	devi.answer(c, own(devisSecond)).claim(t)
	s.wantPosted("chau")
	end()
	propose()
	chau.decline(c).claim(t)
	s.wantPosted("devi")
	// A round that is over
	end()
	propose()
	end()
	s.wantPosted()
	// The link in the mail turns them off, without a login
	_, link, _ := strings.Cut(m.Body, "/invitations#")
	s.browser().send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(link))).want(t, 204, "")
	chau.send("PUT", "/api/blocks/omar", "")
	propose()
	s.wantPosted()
	if got := devi.tasks(); len(got.Rounds) != 1 || !got.Rounds[0].Asked {
		t.Errorf("devi hears nothing: %+v", got)
	}
	if got := chau.get(c); states(got) != "ready waiting waiting" || !got.May.Answer {
		t.Errorf("a block ends the wager: %+v", got.Waiting)
	}
	// The limits of both sides
	end()
	chau.send("DELETE", "/api/blocks/omar", "")
	s.fiftyMailsOf("1")
	propose()
	s.wantPosted()
	end()
	s.tenMails("chau")
	propose()
	s.wantPosted()
	// Another try after the mail server was down
	end()
	propose()
	s.mailError = fmt.Errorf("down")
	if err := s.roundMails.SendDue(t.Context()); err == nil {
		t.Error("no error")
	}
	s.mailError = nil
	s.wantPosted("chau")
	// Without the account of the sender, nobody would know who asks
	end()
	propose()
	omar.deleteAccount("omar")
	s.wantPosted()
}

func TestTasksWithALaterRound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := omar.offer(omar.create(with(rain, `"expectedOn":"2027-01-15"`)), roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.nextRound(c, secondBet, "", byLink("Chau")).claim(t)
	chau.join(token(omar.get(c), 0), chausBet).claim(t)
	check := func(when string, b *browser, rounds, results int) {
		t.Helper()
		got := b.tasks()
		if len(got.Rounds) != rounds || len(got.Results) != results || len(got.Latest) != 0 {
			t.Errorf("%s: %+v", when, got)
		}
	}
	// The event may have happened, and whoever has a bet can say so. But first they answer.
	check("omar", omar, 0, 1)
	check("devi", devi, 1, 0)
	check("chau", chau, 1, 0)
	if !devi.tasks().Rounds[0].Asked || chau.tasks().Rounds[0].Asked {
		t.Error("only devi has not answered")
	}
	devi.decline(c)
	// Nobody is missing now, so it starts
	if got := devi.tasks(); len(got.Rounds) != 0 || len(got.Results) != 1 {
		t.Errorf("%+v", got)
	}

	// The reminder goes to the same people
	c = omar.offer(omar.create(with(rain, `"expectedOn":"2027-01-16"`)), roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.nextRound(c, secondBet, "", byLink("Chau")).claim(t)
	chau.join(token(omar.get(c), 0), chausBet).claim(t)
	s.wait(30 * time.Hour)
	before := len(s.mails)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	var to []string
	for _, m := range s.mails[before:] {
		if strings.Contains(m.Body, c.ID) {
			to = append(to, strings.TrimSuffix(m.To, "@example.org"))
		}
	}
	slices.Sort(to)
	if !slices.Equal(to, []string{"devi", "omar"}) {
		t.Errorf("reminders to %v", to)
	}
}

// Whoever has proposed a round may never come back. Then the others can end it, but not see anything.
func TestARoundThatWaitsForTooLong(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := s.wagerOf(omar, devi, chau)
	devi.nextRound(c, devisSecond, "", byLink("Eve"), byLink("Bo")).claim(t)
	eve.join(token(devi.get(c), 0), evesBet).claim(t)
	may := func(when string, b *browser, want bool) {
		t.Helper()
		if got := b.get(c).May; got.WithdrawRound != want || got.ManageRound || got.StartRound {
			t.Errorf("%s: %+v", when, got)
		}
	}
	s.wait(6 * day)
	devi.send("POST", fmt.Sprintf("/api/claims/%s/invitations/%d", c.ID, devi.get(c).Waiting.Invitations[0].ID), `{}`).claim(t)
	s.wait(7*day - time.Second)
	may("a renewed invitation", omar, false)
	omar.withdraw(c).wantError(t, 403, "not_allowed")
	s.wait(time.Second)
	may("a week later", omar, true)
	may("somebody new", eve, false)
	eve.withdraw(c).wantError(t, 403, "not_allowed")
	for _, i := range omar.get(c).Waiting.Invitations {
		if i.Token != nil {
			t.Error("omar sees the link")
		}
	}
	omar.withdraw(c).claim(t)
	wantHidden(t, "omar", omar.everything(c), "devi 2", "eve")
	wantShown(t, "devi", devi.everything(c), "devi 2")
	eve.send("GET", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")
	chau.nextRound(c, chausBet, "").claim(t)
	may("another round", omar, false)
}

// A round must not start as somebody withdraws a result, or while the others could not change their numbers.
func TestARoundDoesNotStartWithTheEndOfAProposal(t *testing.T) {
	start := func(t *testing.T, invitations ...string) (s *site, omar, devi, eve *browser, c claims.View) {
		s = newSite(t)
		omar, devi, eve = s.user("omar"), s.user("devi"), s.user("eve")
		c = s.wagerOf(omar, devi)
		omar.nextRound(c, secondBet, "", invitations...).claim(t)
		devi.answer(c, own(devisSecond)).claim(t)
		return s, omar, devi, eve, c
	}
	propose := func(s *site, b *browser, c claims.View) string {
		c = b.propose(b.get(c), s.happened(c, 0)).claim(s.t)
		return fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID)
	}
	waits := func(t *testing.T, s *site, omar, devi *browser, c claims.View) {
		t.Helper()
		s.concludeRounds()
		wantHidden(t, "devi", devi.everything(c), "omar 2")
		wantHidden(t, "omar", omar.everything(c), "devi 2")
		if omar.get(c).Waiting == nil {
			t.Fatal("started")
		}
	}
	t.Run("a link gets its time back", func(t *testing.T) {
		s, omar, devi, eve, c := start(t, byLink("Eve"), byLink("Bo"))
		link, second := token(omar.get(c), 0), token(omar.get(c), 1)
		eve.send("POST", "/api/invitations/decline", second).want(t, 204, "")
		s.wait(day)
		proposal := propose(s, devi, c)
		s.wait(20 * day)
		waits(t, s, omar, devi, c)
		i := omar.get(c).Waiting.Invitations[0]
		if i.State != "waiting" || *i.ExpiresAt != s.time().Add(6*day).Unix() {
			t.Errorf("%+v", i)
		}
		eve.join(link, evesBet).wantError(t, 409, "result_proposed")
		devi.send("DELETE", proposal, "").claim(t)
		waits(t, s, omar, devi, c)
		if after := omar.get(c).Waiting.Invitations; *after[0].ExpiresAt != *i.ExpiresAt || after[1].State != "out" {
			t.Errorf("%+v", after)
		}
		s.wait(3 * day)
		waits(t, s, omar, devi, c)
		if joined := eve.join(link, evesBet).claim(t); len(joined.Rounds) != 2 {
			t.Errorf("%+v", joined)
		}
	})
	t.Run("nobody is missing", func(t *testing.T) {
		s, omar, devi, eve, c := start(t, byLink("Eve"))
		proposal := propose(s, devi, c)
		eve.send("POST", "/api/invitations/decline", token(omar.get(c), 0)).want(t, 204, "")
		devi.send("DELETE", proposal, "").claim(t)
		waits(t, s, omar, devi, c)
		got := omar.get(c)
		if got.Waiting.StartsAfter == nil || *got.Waiting.StartsAfter != s.time().Add(2*day).Unix() || got.May.StartRound || !got.May.Answer {
			t.Errorf("%+v, %+v", got.Waiting, got.May)
		}
		omar.start(c).wantError(t, 409, "round_held")
		s.wait(2*day - time.Second)
		waits(t, s, omar, devi, c)
		omar.answer(c, own(evesBet)).claim(t)
		waits(t, s, omar, devi, c)
		s.wait(time.Second)
		s.concludeRounds()
		if got := devi.get(c); len(got.Rounds) != 2 {
			t.Errorf("%+v", got.Waiting)
		}
		wantShown(t, "devi", devi.everything(c), "eve")
	})
	t.Run("an account is deleted", func(t *testing.T) {
		s := newSite(t)
		omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
		c := s.wagerOf(omar, devi, chau)
		omar.nextRound(c, secondBet, "").claim(t)
		devi.answer(c, own(devisSecond)).claim(t)
		proposal := propose(s, devi, c)
		chau.deleteAccount("chau")
		waits(t, s, omar, devi, c)
		devi.send("DELETE", proposal, "").claim(t)
		waits(t, s, omar, devi, c)
	})
	t.Run("nobody declines without a way back", func(t *testing.T) {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := s.wagerOf(omar, devi)
		omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
		proposal := propose(s, omar, c)
		if devi.get(c).May.LeaveRound {
			t.Error("devi may leave")
		}
		devi.decline(c).wantError(t, 409, "result_proposed")
		omar.uninvite(omar.get(c), 0, "waits").claim(t)
		omar.send("DELETE", proposal, "").claim(t)
		devi.decline(c).claim(t)
	})
}

func TestNoRoundMailsWhileAResultIsProposed(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.wagerOf(omar, devi)
	s.posted()
	omar.nextRound(c, secondBet, "", byName("eve")).claim(t)
	c = omar.propose(omar.get(c), s.happened(c, 0)).claim(t)
	s.wantPosted()
	s.wait(day)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	s.wantPosted("devi", "eve")
	eve.join(token(omar.get(c), 0), evesBet).claim(t)

	c = s.wagerOf(omar, devi)
	s.posted()
	omar.nextRound(c, secondBet, "").claim(t)
	c = omar.propose(omar.get(c), s.happened(c, 0)).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	s.wantPosted()
}

// wantThawed wants the waiting round to go on, but not to start for two days.
func (s *site) wantThawed(t *testing.T, omar *browser, c claims.View) {
	t.Helper()
	c = omar.get(c)
	if c.Waiting == nil || c.Waiting.StartsAfter == nil || c.May.StartRound || len(c.Proposals) != 0 {
		t.Fatalf("waiting %+v, proposals %+v, may %+v", c.Waiting, c.Proposals, c.May)
	}
	omar.start(c).wantError(t, 409, "round_held")
	s.wait(8 * day)
	s.concludeRounds()
	if len(omar.get(c).Rounds) != 2 {
		t.Error("the round waits for ever")
	}
}

func TestNoRoundStaysFrozen(t *testing.T) {
	start := func(t *testing.T) (s *site, omar, devi *browser, c claims.View) {
		s = newSite(t)
		omar, devi = s.user("omar"), s.user("devi")
		eve := s.user("eve")
		c = s.wagerOf(omar, devi)
		omar.nextRound(c, secondBet, "", byLink("Eve"), byLink("Bo")).claim(t)
		eve.join(token(omar.get(c), 0), evesBet).claim(t)
		return s, omar, devi, devi.propose(c, s.happened(c, 0)).claim(t)
	}
	t.Run("a disputed proposal of a deleted account", func(t *testing.T) {
		s, omar, devi, c := start(t)
		omar.vote(c, c.Proposals[0].ID, false).claim(t)
		devi.deleteAccount("devi")
		s.wantThawed(t, omar, c)
	})
	t.Run("a no after the account is gone", func(t *testing.T) {
		s, omar, devi, c := start(t)
		devi.deleteAccount("devi")
		omar.vote(c, c.Proposals[0].ID, false).claim(t)
		s.wantThawed(t, omar, c)
	})
	t.Run("the only one left takes it away", func(t *testing.T) {
		s, omar, devi, c := start(t)
		devi.deleteAccount("devi")
		omar.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
		s.wantThawed(t, omar, c)
	})
}

func TestOthersWithdrawNoRoundWhoseLinksStandStill(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
	c = chau.propose(c, s.happened(c, 0)).claim(t)
	s.wait(6 * day)
	c = chau.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	s.wait(6 * day)
	if devi.get(c).May.WithdrawRound || devi.list("wagers", "open")[0].MayWithdraw {
		t.Error("the link still works")
	}
	s.wait(day)
	if !devi.get(c).May.WithdrawRound || !devi.list("wagers", "open")[0].MayWithdraw {
		t.Error("nobody can withdraw it")
	}
	if omar.list("wagers", "open")[0].MayWithdraw {
		t.Error("omar has proposed it: that is nothing new for him")
	}
}

func TestEachClaimHasOnePlaceOnTheStartPage(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(with(rain, `"expectedOn":"2027-01-15"`)), roundWith("", byLink("Devi")))
	c = devi.join(token(c, 0), devisBet).claim(t)
	places := func(b *browser) string {
		t.Helper()
		tasks := b.tasks()
		return fmt.Sprint(len(tasks.Proposals), len(tasks.Rounds), len(tasks.Results), len(tasks.Latest))
	}
	want := func(when, omars, devis string) {
		t.Helper()
		if got := [2]string{places(omar), places(devi)}; got != [2]string{omars, devis} {
			t.Errorf("%s: %v, want %s and %s", when, got, omars, devis)
		}
	}
	want("due", "0 0 1 0", "0 0 1 0")
	omar.nextRound(c, secondBet, "", byLink("Chau")).claim(t)
	want("devi is asked", "0 0 1 0", "0 1 0 0")
	c = omar.cancel(c, 1).claim(t)
	want("a round to cancel", "0 0 1 0", "1 0 0 0")
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	omar.propose(c, s.happened(c, 0)).claim(t)
	want("a proposed result", "1 0 0 0", "1 0 0 0")
}
