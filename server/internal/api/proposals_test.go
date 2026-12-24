package api

import (
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/mail"
)

const day = 24 * time.Hour

// wagerOf is one of omar with the others, which has started.
func (s *site) wagerOf(omar *browser, others ...*browser) claims.View {
	s.t.Helper()
	var invitations []string
	for i := range others {
		invitations = append(invitations, byLink(fmt.Sprintf("Friend %d", i)))
	}
	c := omar.offer(omar.create(rain), roundWith("", invitations...))
	for i, b := range others {
		b.join(token(c, i), []string{devisBet, chausBet}[i]).claim(s.t)
	}
	c = omar.get(c)
	if len(c.Rounds) != 1 {
		s.t.Fatalf("not started: %+v", c.Waiting)
	}
	return c
}

// happened is a proposal for the outcome at a position (-1: no valid result), known today.
func (s *site) happened(c claims.View, outcome int) string {
	id := "null"
	if outcome >= 0 {
		id = fmt.Sprint(c.Outcomes[outcome].ID)
	}
	return fmt.Sprintf(`{"kind":"result","result":{"outcome":%s,"knownOn":%q}}`, id, s.time().UTC().Format(time.DateOnly))
}

// knownBefore is known since the end of the day before yesterday, in UTC.
func (s *site) knownBefore(c claims.View, outcome int, extra string) string {
	end := s.time().UTC().Truncate(day).Add(-day)
	return fmt.Sprintf(`{"kind":"result","result":{"outcome":%d,"knownOn":%q,"knownAt":%d%s}}`,
		c.Outcomes[outcome].ID, end.Add(-day).Format(time.DateOnly), end.Unix(), extra)
}

func (b *browser) propose(c claims.View, body string) response {
	return b.send("POST", "/api/claims/"+c.ID+"/proposals", body)
}

func (b *browser) vote(c claims.View, proposal int64, agree bool) response {
	return b.send("PUT", fmt.Sprintf("/api/claims/%s/proposals/%d/vote", c.ID, proposal), fmt.Sprintf(`{"agree":%t}`, agree))
}

// hourly does what the server does every hour.
func (s *site) hourly() {
	s.t.Helper()
	if err := claims.New(s.store, s.time).CheckProposals(s.t.Context(), s.time(), s.time()); err != nil {
		s.t.Fatal(err)
	}
	if err := s.resultMails.SendDue(s.t.Context()); err != nil && s.mailError == nil {
		s.t.Fatal(err)
	}
}

// pass lets the time go by, with the hourly work after the first hour, then twice a day, and at the end.
func (s *site) pass(d time.Duration) {
	for step := time.Hour; d > 0; step = day / 2 {
		s.wait(min(step, d))
		s.hourly()
		d -= step
	}
}

func (s *site) wantOpen(t *testing.T, c claims.View) {
	t.Helper()
	if c.Result != nil || c.Score != nil || len(c.Settlements) != 0 || len(c.Proposals) != 1 {
		t.Errorf("not open: result %+v, score %v, settlements %v, proposals %+v", c.Result, c.Score, c.Settlements, c.Proposals)
	}
	for _, p := range c.Rounds[0].Participants {
		if p.Payout != nil || p.Brier != nil {
			t.Errorf("payout before the result: %+v", p)
		}
	}
}

func wantDecided(t *testing.T, c claims.View, outcome int) {
	t.Helper()
	if c.Result == nil || c.Result.Outcome == nil || *c.Result.Outcome != c.Outcomes[outcome].ID || len(c.Proposals) != 0 {
		t.Errorf("result %+v, proposals %+v", c.Result, c.Proposals)
		return
	}
	if len(c.Settlements) == 0 || c.Rounds[0].Participants[0].Payout == nil {
		t.Errorf("nothing is paid: %+v", c)
	}
}

func TestAResultNeedsAllOthers(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	s.wait(time.Hour)
	if may := devi.get(c).May; !may.ProposeResult || may.SetResult {
		t.Errorf("devi may %+v", may)
	}

	// Anybody can propose, not only the owner
	c = devi.propose(c, s.happened(c, 0)).claim(t)
	s.wantOpen(t, c)
	p := c.Proposals[0]
	deviID, chauID := c.Participants[1].ID, c.Participants[2].ID
	if *p.Proposer != deviID || p.Kind != "result" || *p.Result.Outcome != c.Outcomes[0].ID || p.Result.AllRounds ||
		len(p.Voters) != 3 || p.Voters[0].Agrees != nil || !*p.Voters[1].Agrees || p.Voters[1].SilentUntil != nil ||
		*p.Voters[0].SilentUntil != s.time().Add(7*day).Unix() {
		t.Errorf("proposal %+v", p)
	}
	if c.May.ProposeResult {
		t.Error("may propose another one")
	}
	omar.propose(c, s.happened(c, 1)).wantError(t, 409, "result_proposed")
	omar.send("PUT", "/api/claims/"+c.ID+"/result", `{"outcome":null,`+today+`}`).wantError(t, 409, "needs_others")

	s.wait(time.Hour)
	c = omar.vote(c, p.ID, true).claim(t)
	s.wantOpen(t, c)
	c = chau.vote(c, p.ID, true).claim(t)
	wantDecided(t, c, 0)
	if c.Result.KnownAt != 1_800_003_600 || c.Result.SetAt != 1_800_003_600 || c.Participants[2].ID != chauID {
		t.Errorf("result %+v", c.Result)
	}
	wantScore(t, omar.get(c).Rounds[0].Participants[0].Brier, 2*0.1877*0.1877)

	// A late no is about nothing any more
	chau.vote(c, p.ID, false).wantError(t, 410, "proposal_over")
	wantDecided(t, omar.get(c), 0)
}

func TestADispute(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	first := c.Proposals[0].ID
	devi.vote(c, first, false).claim(t)
	c = chau.vote(c, first, true).claim(t)
	s.wantOpen(t, c)
	if list := chau.list("wagers", "open"); !list[0].Proposals[0].Disputed || !list[0].Proposals[0].Voted {
		t.Errorf("in the list: %+v", list)
	}
	s.pass(8 * day)
	s.wantOpen(t, omar.get(c))

	t.Run("a new proposal starts new votes", func(t *testing.T) {
		c := devi.propose(c, s.happened(c, 1)).claim(t)
		p := c.Proposals[0]
		if len(c.Proposals) != 1 || p.ID == first || p.Voters[0].Agrees != nil || p.Voters[2].Agrees != nil {
			t.Errorf("proposals %+v", c.Proposals)
		}
		// Omar and chau have not said no to anything
		if u := p.Voters[0].SilentUntil; u == nil || *u != s.time().Add(7*day).Unix() || p.Voters[2].SilentUntil == nil {
			t.Errorf("silence: %+v", p.Voters)
		}
		omar.vote(c, p.ID, true).claim(t)
		s.pass(6 * day)
		s.wantOpen(t, omar.get(c))                                   // chau has 7 new days
		omar.vote(c, first, true).wantError(t, 410, "proposal_over") // a late yes to the old one
		s.wantOpen(t, omar.get(c))
		devi.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, p.ID), "").claim(t)
	})
	t.Run("changing the no ends it", func(t *testing.T) {
		c := omar.propose(c, s.happened(c, 0)).claim(t)
		p := c.Proposals[0]
		if p.Voters[1].SilentUntil != nil {
			t.Error("the silence of somebody who has disputed counts")
		}
		chau.vote(c, p.ID, true).claim(t)
		s.pass(9 * day)
		s.wantOpen(t, omar.get(c)) // devi is silent
		devi.vote(c, p.ID, false).claim(t)
		wantDecided(t, devi.vote(c, p.ID, true).claim(t), 0)
	})
}

func TestWithdrawingAProposal(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	path := fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID)
	devi.send("DELETE", path, "").wantError(t, 403, "not_allowed")
	if c = omar.send("DELETE", path, "").claim(t); len(c.Proposals) != 0 || c.Result != nil || !c.May.ProposeResult {
		t.Errorf("after: %+v", c)
	}
	omar.send("DELETE", path, "").wantError(t, 410, "proposal_over")
	devi.vote(c, 1, true).wantError(t, 410, "proposal_over")
	next := devi.propose(c, s.happened(c, 1)).claim(t).Proposals[0]
	if strings.HasSuffix(path, fmt.Sprintf("/%d", next.ID)) {
		t.Error("the id is used again: a late vote would count for another result")
	}
}

func TestSilenceIsAYesAfterTheReminder(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	s.hourly()
	chau.vote(c, c.Proposals[0].ID, true).claim(t)
	s.mails = nil

	s.pass(5*day - time.Hour)
	if len(s.mails) != 0 {
		t.Errorf("mails too early: %v", s.mails)
	}
	s.pass(2*day - time.Hour)
	if len(s.mails) != 1 || s.mails[0].To != "devi@example.org" {
		t.Errorf("mails %v, want one reminder to devi", s.mails)
	}
	s.wantOpen(t, omar.get(c))
	s.pass(2 * time.Hour)
	wantDecided(t, omar.get(c), 0)
	s.pass(day)
	if len(s.mails) != 1 {
		t.Errorf("mails %v, want only the reminder", s.mails)
	}
}

// The first run after a stop finds everything overdue at once.
func TestNobodyIsSilentWithoutTheReminder(t *testing.T) {
	start := func(t *testing.T) (*site, *browser, claims.View) {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := s.wagerOf(omar, devi)
		c = omar.propose(c, s.happened(c, 0)).claim(t)
		s.hourly()
		s.wait(30 * day)
		return s, omar, c
	}
	t.Run("after a stop", func(t *testing.T) {
		s, omar, c := start(t)
		s.hourly()
		if until := omar.get(c).Proposals[0].Voters[1].SilentUntil; *until != s.time().Add(2*day).Unix() {
			t.Errorf("silent until %d", *until)
		}
		s.pass(2*day - time.Hour)
		s.wantOpen(t, omar.get(c))
		s.pass(time.Hour)
		wantDecided(t, omar.get(c), 0)
	})
	t.Run("without a mail server", func(t *testing.T) {
		s, omar, c := start(t)
		s.mailError = fmt.Errorf("no connection")
		s.pass(4 * day)
		s.wantOpen(t, omar.get(c))
		s.mailError = nil
		s.pass(2 * day)
		s.wantOpen(t, omar.get(c))
		s.pass(time.Hour)
		wantDecided(t, omar.get(c), 0)
	})
	t.Run("with too many mails of the day", func(t *testing.T) {
		s, omar, c := start(t)
		s.tenMails("devi")
		s.pass(day - time.Hour)
		s.pass(day)
		s.wantOpen(t, omar.get(c)) // the reminder went out only when there was room again
		s.pass(day + time.Hour)
		wantDecided(t, omar.get(c), 0)
	})
	t.Run("who wants no mails", func(t *testing.T) {
		s, omar, c := start(t)
		s.query(`UPDATE users SET mail_result = 0 RETURNING id`)
		s.mails = nil
		s.pass(2*day + time.Hour)
		wantDecided(t, omar.get(c), 0)
		if len(s.mails) != 0 {
			t.Errorf("mails %v", s.mails)
		}
	})
}

func TestACorrectionNeedsAYesOfAll(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	before := c.Settlements[0]

	omar.propose(c, s.happened(c, 0)).wantInvalid(t, "This is the result already.")
	c = omar.propose(c, s.happened(c, 1)).claim(t)
	if c.Proposals[0].Voters[1].SilentUntil != nil {
		t.Error("silence counts")
	}
	s.pass(10 * day)
	// Until all agree, the first one counts, also if somebody disputes the correction
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	if c = omar.get(c); c.Result == nil || *c.Result.Outcome != c.Outcomes[0].ID || c.Settlements[0] != before || len(c.Proposals) != 1 {
		t.Errorf("before all agree: %+v", c)
	}
	if tasks := omar.tasks(); len(tasks.Proposals) != 1 {
		t.Errorf("tasks %+v", tasks)
	}
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantDecided(t, c, 1)
	if len(c.Settlements) != 1 || c.Settlements[0].From != before.To || c.Settlements[0].To != before.From {
		t.Errorf("settlements %+v, before %+v", c.Settlements, before)
	}

	// "No valid result": nobody pays, and nothing counts
	c = devi.propose(c, s.happened(c, -1)).claim(t)
	c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
	if c.Result == nil || c.Result.Outcome != nil || c.Score != nil || len(c.Settlements) != 0 || c.Rounds[0].Participants[0].Payout != nil {
		t.Errorf("no valid result: %+v", c)
	}
}

func TestARoundThatStartedAfterTheResultWasKnown(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	start := func() claims.View { return s.wagerOf(omar, devi) }

	c := start()
	s.wait(time.Hour)
	c = omar.propose(c, s.knownBefore(c, 0, "")).claim(t)
	if c.Proposals[0].Voters[1].SilentUntil == nil {
		t.Error("silence does not take the round out of the bet")
	}
	s.pass(6 * day)
	s.wantOpen(t, omar.get(c))
	s.pass(day + time.Hour)
	c = omar.get(c)
	if r := c.Rounds[0]; r.Counts || r.Participants[0].Payout != nil || r.Participants[0].Brier != nil || len(c.Settlements) != 0 ||
		*c.Result.Outcome != c.Outcomes[0].ID {
		t.Errorf("counts: %+v", c)
	}
	// A correction can let it count
	c = omar.propose(c, s.knownBefore(c, 0, `,"allRounds":true`)).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantDecided(t, c, 0)
	if !c.Rounds[0].Counts {
		t.Error("does not count")
	}

	c = start()
	c = omar.propose(c, s.knownBefore(c, 0, `,"allRounds":true`)).claim(t)
	if c.Proposals[0].Voters[1].SilentUntil != nil {
		t.Error("silence lets a late round count")
	}
	s.pass(10 * day)
	s.wantOpen(t, omar.get(c)) // silence is no yes to that
	wantDecided(t, devi.vote(c, c.Proposals[0].ID, true).claim(t), 0)

	// Without a late round the choice means nothing
	c = start()
	c = omar.propose(c, strings.Replace(s.happened(c, 0), `"knownOn"`, `"allRounds":true,"knownOn"`, 1)).claim(t)
	if c.Proposals[0].Voters[1].SilentUntil == nil {
		t.Error("silence does not count, although no round is late")
	}
}

func TestDaysOfAProposedResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	body := func(fields string) string {
		return fmt.Sprintf(`{"kind":"result","result":{"outcome":%d,%s}}`, c.Outcomes[0].ID, fields)
	}
	for fields, message := range map[string]string{
		`"knownOn":"2027-01-16"`:                      "The day of the result is in the future.",
		`"knownOn":"2027-01-14","knownAt":1800000001`: "The day of the result is in the future.",
		`"knownOn":"2027-01-10","knownAt":1799990000`: "The day of the result and its end do not fit together.",
		`"knownOn":"2027-01-10"`:                      "The day of the result is over, but its end is missing.",
		`"knownOn":"x"`:                               "The day of the result is not a date.",
	} {
		omar.propose(c, body(fields)).wantInvalid(t, message)
	}
	other := omar.create(rain)
	omar.propose(c, s.happened(other, 0)).wantInvalid(t, "This outcome does not belong to the claim.")
	omar.propose(c, `{"kind":"result","result":{"knownOn":"2027-01-15"}}`).wantInvalid(t, "This outcome does not belong to the claim.")
	omar.propose(c, `{"kind":"cancel"}`).wantInvalid(t, "It is not known what you propose.")
	devi.send("PUT", "/api/claims/"+c.ID+"/proposals/1/vote", `{}`).wantInvalid(t, "Say whether you agree.")

	// It had to wait for a connection: known since the user has said it
	s.wait(time.Hour)
	c = omar.propose(c, with(s.happened(c, 0), `"waited":1800`)).claim(t)
	if p := c.Proposals[0]; p.Result.KnownAt != s.time().Unix()-1800 || *p.MadeAt != p.Result.KnownAt || p.CreatedAt != s.time().Unix() {
		t.Errorf("proposal %+v", p)
	}
}

func TestAResultWithoutOthersIsAcceptedAtOnce(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), bet)
	s.wait(time.Hour)
	if c.May.ProposeResult || !c.May.SetResult {
		t.Errorf("may %+v", c.May)
	}
	wantDecided(t, omar.propose(c, s.happened(c, 0)).claim(t), 0)
	// All rounds count, also if the result was known before
	d := omar.offer(omar.create(rain), bet)
	wantDecided(t, omar.send("PUT", "/api/claims/"+d.ID+"/result",
		fmt.Sprintf(`{"outcome":%d,"knownOn":"2027-01-10","knownAt":1799625600}`, d.Outcomes[1].ID)).claim(t), 1)
	if got := s.query(`SELECT count(*) FROM proposals`)[0]; got != "0" {
		t.Errorf("%s proposals", got)
	}
}

func TestVotesAreSentOnce(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	proposal := with(s.happened(c, 0), `"key":"p"`)
	c = omar.propose(c, proposal).claim(t)
	vote := func(body string) response {
		return devi.send("PUT", fmt.Sprintf("/api/claims/%s/proposals/%d/vote", c.ID, c.Proposals[0].ID), body)
	}
	if again := omar.propose(c, proposal).claim(t); again.Version != c.Version || len(again.Proposals) != 1 {
		t.Errorf("proposed twice: %+v", again)
	}
	for range 2 { // the first answer was lost
		wantDecided(t, vote(`{"agree":true,"key":"v"}`).claim(t), 0)
	}
	old := omar.get(c).Version - 1
	omar.propose(c, with(s.happened(c, 1), fmt.Sprintf(`"version":%d`, old))).wantError(t, 409, "conflict")
}

func TestAtTheSameMoment(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	for range 5 {
		c := s.wagerOf(omar, devi, chau)
		if got := atOnce(func(b *browser) response { return b.propose(c, s.happened(c, 0)) }, omar, devi, chau); !slices.Equal(
			slices.Sorted(slices.Values(got)), []int{200, 409, 409}) {
			t.Errorf("proposals: %v", got)
		}
		c = omar.get(c)
		var others []*browser
		for i, b := range []*browser{omar, devi, chau} {
			if c.Proposals[0].Voters[i].Agrees == nil {
				others = append(others, b)
			}
		}
		before := omar.get(c).Version
		if got := atOnce(func(b *browser) response { return b.vote(c, c.Proposals[0].ID, true) }, others...); !slices.Equal(got, []int{200, 200}) {
			t.Errorf("votes: %v", got)
		}
		wantDecided(t, omar.get(c), 0)
		// Two votes and one result
		if after := omar.get(c).Version; after != before+3 {
			t.Errorf("version %d after %d: accepted twice?", after, before)
		}
	}
	// The last vote and the hourly job
	for i := range 5 {
		c := s.wagerOf(omar, devi)
		c = omar.propose(c, s.happened(c, 0)).claim(t)
		s.pass(7*day - time.Hour)
		s.wait(time.Hour)
		agree := i%2 == 0
		status := atOnce(func(b *browser) response {
			if b == devi {
				return devi.vote(c, c.Proposals[0].ID, agree)
			}
			s.hourly()
			return response{status: 200}
		}, devi, omar)[0]
		after := omar.get(c)
		if disputed := !agree && status == 200; disputed != (after.Result == nil) {
			t.Errorf("vote %t: %d, then %+v", agree, status, after.Result)
		}
	}
}

func TestTheFirstRoundMustStartBeforeAResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.propose(c, s.happened(c, 0)).wantError(t, 409, "round_waits")
	devi.propose(c, s.happened(c, 0)).wantError(t, 403, "not_allowed") // they have no bet yet
	if omar.get(c).May.ProposeResult || devi.get(c).May.ProposeResult {
		t.Error("may propose")
	}
}

// laterRound adds what comes in a later step: a second round that waits for chau, in which omar has answered.
func (s *site) laterRound(c claims.View) {
	s.t.Helper()
	omar := c.Participants[0].ID
	s.query(fmt.Sprintf(`INSERT INTO rounds (id, claim_id, number, created_at) VALUES (77, '%s', 2, %d) RETURNING id`, c.ID, s.time().Unix()))
	s.query(fmt.Sprintf(`INSERT INTO round_participants (round_id, participant_id, max_bet) VALUES (77, %d, 99) RETURNING round_id`, omar))
	s.query(fmt.Sprintf(`INSERT INTO entries (id, participant_id, round_id, created_at) VALUES (77, %d, 77, %d) RETURNING id`, omar, s.time().Unix()))
	s.query(fmt.Sprintf(`INSERT INTO entry_values (entry_id, outcome_id, probability) VALUES (77, %d, 2222), (77, %d, 7778) RETURNING entry_id`,
		c.Outcomes[0].ID, c.Outcomes[1].ID))
	s.query(fmt.Sprintf(`INSERT INTO invitations (round_id, label, token, inviter_id, created_at, expires_at)
		VALUES (77, 'Chau', 'LATER', 1, 0, %d) RETURNING id`, s.time().Add(day).Unix()))
}

func TestAWaitingRoundWhileAResultIsProposed(t *testing.T) {
	const later = `{"token":"LATER"}`
	start := func(t *testing.T) (s *site, omar, devi, chau *browser, c claims.View) {
		s = newSite(t)
		omar, devi, chau = s.user("omar"), s.user("devi"), s.user("chau")
		c = s.wagerOf(omar, devi)
		s.laterRound(c)
		return s, omar, devi, chau, devi.propose(c, s.happened(c, 0)).claim(t)
	}
	t.Run("nothing goes on", func(t *testing.T) {
		s, omar, devi, chau, c := start(t)
		version := fmt.Sprintf(`"version":%d`, omar.get(c).Version)
		path := "/api/claims/" + c.ID
		chau.join(later, chausBet).wantError(t, 409, "result_proposed")
		omar.send("PUT", path+"/rounds/2/answer", `{`+version+`,"own":{`+omarsBet+`}}`).wantError(t, 409, "result_proposed")
		omar.send("POST", path+"/rounds/2/start", `{`+version+`}`).wantError(t, 409, "result_proposed")
		omar.send("POST", path+"/invitations", byLink("Bo")).wantError(t, 409, "result_proposed")
		omar.send("POST", path+"/invitations/"+s.query(`SELECT max(id) FROM invitations`)[0], `{}`).wantError(t, 409, "result_proposed")
		if may := omar.get(c).May; may.Answer || may.StartRound {
			t.Errorf("omar may %+v", may)
		}
		// Not even when nobody is missing any more
		devi.vote(c, c.Proposals[0].ID, false).claim(t)
		s.wait(2 * day)
		s.concludeRounds()
		if text := devi.everything(c); strings.Contains(text, "2222") || strings.Contains(text, "22.22") {
			t.Error("the numbers of the round are visible")
		}
		if devi.get(c).Waiting == nil {
			t.Error("the round is over")
		}
	})
	t.Run("a result ends it", func(t *testing.T) {
		_, omar, devi, _, c := start(t)
		c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
		wantDecided(t, c, 0)
		if c.Waiting != nil || len(c.Rounds) != 1 || *c.Stakes != "eur" || len(c.Participants) != 2 {
			t.Errorf("after the result: %+v", c)
		}
		if e := c.Entries[len(c.Entries)-1]; e.Round != nil || e.Probabilities[0] != 2222 { // private from now on
			t.Errorf("entries %+v", c.Entries)
		}
		if text := devi.everything(c); strings.Contains(text, "2222") || strings.Contains(text, "22.22") {
			t.Error("devi sees them")
		}
	})
	t.Run("without a proposal it goes on", func(t *testing.T) {
		s, _, devi, chau, c := start(t)
		devi.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
		if devi.get(c).Waiting == nil {
			t.Fatal("the round is over")
		}
		chau.join(later, chausBet).claim(t)
		if c = devi.get(c); len(c.Rounds) != 2 {
			t.Errorf("not started: %+v", c.Waiting)
		}
		// Chau votes from now on
		c = devi.propose(c, s.happened(c, 0)).claim(t)
		if len(c.Proposals[0].Voters) != 3 {
			t.Errorf("voters %+v", c.Proposals[0].Voters)
		}
	})
}

func TestDeletingAnAccountDuringAVote(t *testing.T) {
	start := func(t *testing.T) (s *site, omar, devi, chau *browser, c claims.View) {
		s = newSite(t)
		omar, devi, chau = s.user("omar"), s.user("devi"), s.user("chau")
		c = s.wagerOf(omar, devi, chau)
		return s, omar, devi, chau, omar.propose(c, s.happened(c, 0)).claim(t)
	}
	t.Run("the last who was missing", func(t *testing.T) {
		_, omar, devi, chau, c := start(t)
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
		chau.deleteAccount("chau")
		wantDecided(t, omar.get(c), 0)
	})
	t.Run("the one who disputes", func(t *testing.T) {
		_, omar, devi, chau, c := start(t)
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
		chau.vote(c, c.Proposals[0].ID, false).claim(t)
		chau.deleteAccount("chau")
		wantDecided(t, omar.get(c), 0)
	})
	t.Run("the one who proposes", func(t *testing.T) {
		s, omar, devi, chau, c := start(t)
		omar.deleteAccount("omar")
		c = chau.get(c)
		s.wantOpen(t, c)
		if p := c.Proposals[0]; p.Proposer != nil || len(p.Voters) != 2 {
			t.Errorf("proposal %+v", p)
		}
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
		s.mails = nil
		s.pass(7*day + time.Hour)
		wantDecided(t, chau.get(c), 0)
		if len(s.mails) != 2 || !strings.HasPrefix(s.mails[1].Body, "Somebody has said") {
			t.Errorf("mails %v", s.mails)
		}
	})
	t.Run("all others", func(t *testing.T) {
		_, omar, devi, chau, c := start(t)
		omar.deleteAccount("omar")
		chau.deleteAccount("chau")
		c = devi.get(c)
		if !c.May.SetResult || len(c.Proposals) != 1 {
			t.Errorf("devi alone: %+v", c)
		}
		wantDecided(t, devi.setResult(c, 1), 1) // instead of what is proposed
	})
}

func TestWithdrawingForgetsNoNo(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	c = devi.propose(c, s.happened(c, 1)).claim(t)
	if v := c.Proposals[0].Voters; v[0].SilentUntil == nil || v[2].SilentUntil == nil {
		t.Errorf("voters %+v", v) // neither has said no
	}
	path := fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID)
	devi.send("DELETE", path, "").claim(t)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	if v := c.Proposals[0].Voters; v[1].SilentUntil != nil || v[2].SilentUntil == nil {
		t.Errorf("voters %+v", v)
	}
	s.pass(9 * day)
	s.wantOpen(t, omar.get(c))
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	s.hourly()
	wantDecided(t, omar.get(c), 0) // chau was silent all the time
}

func TestADisputeThatEndsLateLeavesTimeToAnswer(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	proposal := c.Proposals[0].ID
	s.pass(5*day + time.Hour) // all are reminded
	devi.vote(c, proposal, false).claim(t)
	s.pass(24 * day)
	s.mails = nil
	c = devi.vote(c, proposal, true).claim(t)
	if until := c.Proposals[0].Voters[2].SilentUntil; *until != s.time().Add(2*day).Unix() {
		t.Errorf("silent until %d", *until)
	}
	s.hourly()
	if len(s.mails) != 1 || s.mails[0].To != "chau@example.org" {
		t.Errorf("mails %v, want a new reminder to chau", s.mails)
	}
	s.wait(2*day - time.Hour)
	s.hourly()
	s.wantOpen(t, chau.get(c))
	s.wait(time.Hour)
	s.hourly()
	wantDecided(t, chau.get(c), 0)
}

func TestAReminderThatMayNotHaveArrived(t *testing.T) {
	for name, err := range map[string]error{"refused": mail.ErrNoMailbox, "no clear answer": mail.ErrMaybeSent} {
		t.Run(name, func(t *testing.T) {
			s := newSite(t)
			omar, devi := s.user("omar"), s.user("devi")
			c := s.wagerOf(omar, devi)
			c = omar.propose(c, s.happened(c, 0)).claim(t)
			s.hourly()
			s.wait(5 * day)
			s.mailError = err
			for range 2 {
				s.hourly()
				s.wait(day)
			}
			s.wait(20 * day)
			if s.query(`SELECT count(*) FROM proposal_mails WHERE is_reminder AND done_at IS NULL`)[0] != "1" {
				t.Error("the reminder does not wait")
			}
			s.wantOpen(t, omar.get(c))
			s.hourly() // the third time is the last
			s.wait(2*day - time.Hour)
			s.hourly()
			s.wantOpen(t, omar.get(c))
			s.wait(time.Hour)
			s.hourly()
			wantDecided(t, omar.get(c), 0)
		})
	}
}

func TestTheResultKeepsWhenItWasSaid(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	s.wait(time.Hour)
	c = omar.propose(c, with(s.happened(c, 0), `"waited":1800`)).claim(t)
	said, got := s.time().Unix()-1800, s.time().Unix()
	s.wait(day)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	if r := c.Result; r.KnownAt != said || r.MadeAt == nil || *r.MadeAt != said || r.SetAt != got {
		t.Errorf("result %+v", r)
	}
}

func TestNobodyElseHasABet(t *testing.T) {
	for _, way := range []string{"result", "proposals"} {
		s := newSite(t)
		omar := s.user("omar")
		c := omar.offer(omar.create(rain), bet)
		s.laterRound(c) // chau is only invited
		if may := omar.get(c).May; !may.SetResult || may.ProposeResult {
			t.Errorf("may %+v", may)
		}
		if way == "result" {
			c = omar.setResult(c, 0)
		} else {
			c = omar.propose(c, s.happened(c, 0)).claim(t)
		}
		wantDecided(t, c, 0)
		if c.Waiting != nil {
			t.Errorf("%s: the later round goes on", way)
		}
	}
}

func TestTheTasksWithAProposal(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.send("PATCH", "/api/claims/"+c.ID, `{"expectedOn":"2027-01-15"}`).claim(t)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	for b, voted := range map[*browser]bool{omar: true, devi: false} {
		tasks := b.tasks()
		if len(tasks.Results) != 0 || len(tasks.Latest) != 0 || len(tasks.Proposals) != 1 {
			t.Fatalf("tasks %+v", tasks)
		}
		if p := tasks.Proposals[0].Proposals[0]; p.Voted != voted || p.Disputed || p.Kind != "result" {
			t.Errorf("%+v", p)
		}
	}
	// No reminder of the expected day either: somebody has said what happened
	s.wait(8 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"omar", "devi"} {
		if strings.Contains(s.lastText(name+"@example.org"), "expected") {
			t.Errorf("a reminder to %s", name)
		}
	}
	export := devi.send("GET", "/api/me/export", "").body
	if want := `"proposals":[{"kind":"result","proposer":"omar","createdAt":"2027-01-15T08:00:00Z","madeAt":null,"voters":[` +
		`{"name":"omar","agrees":true,"silentUntil":null},{"name":"devi","agrees":null,"silentUntil":"2027-01-22T08:00:00Z"}],` +
		`"outcome":"Yes","knownOn":"2027-01-15","knownAt":"2027-01-15T08:00:00Z","allRounds":false}]`; !strings.Contains(export, want) {
		t.Errorf("export %s", export)
	}
}

func TestMailsAboutAProposedResult(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	omar.send("PATCH", "/api/me", `{"displayName":"Buy my pills"}`)
	posted := func() (mails []mail.Message) {
		t.Helper()
		before := len(s.mails)
		s.hourly()
		return s.mails[before:]
	}
	c := s.wagerOf(omar, devi, chau)
	posted()
	devi.send("PUT", "/api/blocks/omar", "")
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	mails := posted() // devi has blocked omar
	if len(mails) != 1 || mails[0].To != "chau@example.org" {
		t.Fatalf("mails %v", mails)
	}
	text := mails[0].Subject + "\n" + mails[0].Body
	want := "Do you agree with the result of your wager?\n" +
		"The user omar has said on HowSure what happened in a wager with you.\n\n" +
		"See it, and say whether you agree:\n" + s.url + "/claims/" + c.ID + "\n\n" +
		"If you do not answer within 7 days, that counts as a yes.\n\n" +
		"To get no more mails about proposed results, open this link:\n" + s.url + "/results#"
	if !strings.HasPrefix(text, want) {
		t.Errorf("mail %q, want %q", text, want)
	}
	for _, secret := range []string{"rains", "Yes", "pills", "secret"} {
		if strings.Contains(text, secret) {
			t.Errorf("the mail has %q", secret)
		}
	}
	if again := posted(); len(again) != 0 {
		t.Errorf("again: %v", again)
	}
	s.pass(5 * day)
	reminder := s.mails[len(s.mails)-1]
	if reminder.To != "chau@example.org" || !strings.Contains(reminder.Body, "If you do not answer within 2 days, that counts as a yes.") {
		t.Errorf("reminder %v", reminder)
	}

	// The link turns only these mails off
	_, secret, _ := strings.Cut(reminder.Body, "/results#")
	off := fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(secret))
	s.browser().send("POST", "/api/invitations/off", off).wantError(t, 410, "link_over")
	s.browser().send("POST", "/api/results/off", off).want(t, 204, "")
	if me := chau.me(); me.MailResult || !me.MailInvitation || !me.RemindResult {
		t.Errorf("me %+v", me)
	}
	chau.send("PATCH", "/api/me", `{"mailResult":true}`)
	if !chau.me().MailResult {
		t.Error("still off")
	}
	if export := chau.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"resultMails":[{"sentAt":"2027-01-15T`) ||
		!strings.Contains(export, `"invitationMails":[]`) {
		t.Errorf("export %s", export)
	}

	// Where silence does not count, the mail says so
	c = s.wagerOf(omar, chau)
	c = omar.propose(c, s.knownBefore(c, 0, `,"allRounds":true`)).claim(t)
	if mails := posted(); len(mails) != 1 || !strings.Contains(mails[0].Body, "Nothing is decided without your answer.") {
		t.Errorf("mails %v", mails)
	}

	// The limit of the sender
	c = s.wagerOf(eve, chau)
	eveID := s.query(`SELECT id FROM users WHERE username = 'eve'`)[0]
	s.fiftyMailsOf(eveID)
	eve.propose(c, s.happened(c, 0)).claim(t)
	if mails := posted(); len(mails) != 0 {
		t.Errorf("mails %v", mails)
	}
	s.wait(day)
	if mails := posted(); len(mails) != 0 { // the first one does not wait for another day
		t.Errorf("mails %v", mails)
	}
}

// Somebody must not use up the 10 mails that another person can get in a day, so that no other wager reminds them.
func TestOneMailADayAboutTheResultOfAWager(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.wagerOf(omar, eve)
	mails := func(want int, when string) {
		t.Helper()
		if got := len(s.mails); got != want {
			t.Errorf("%s: %d mails, want %d: %v", when, got, want, s.mails)
		}
		s.mails = nil
	}
	s.mails = nil
	for range 12 {
		c = eve.propose(c, s.happened(c, 0)).claim(t)
		s.hourly()
		eve.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	}
	mails(1, "proposed and withdrawn")
	other := s.wagerOf(devi, omar)
	s.mails = nil
	devi.propose(other, s.happened(other, 0)).claim(t)
	s.hourly()
	mails(1, "another wager")

	// Neither with the reminders, which start again after a dispute
	chau := s.user("chau")
	three := s.wagerOf(omar, eve, chau)
	three = omar.propose(three, s.happened(three, 0)).claim(t)
	proposal := three.Proposals[0].ID
	s.pass(5*day + time.Hour)
	s.mails = nil
	for range 12 {
		eve.vote(three, proposal, false).claim(t)
		eve.vote(three, proposal, true).claim(t)
		s.hourly()
	}
	mails(0, "chau has got the reminder an hour ago")
	s.wait(day)
	s.hourly()
	mails(1, "the next day")
}
