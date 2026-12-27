package api

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// cancel proposes to cancel a round of the wager as the user sees it now.
func (b *browser) cancel(c claims.View, round int) response {
	b.t.Helper()
	return b.propose(c, fmt.Sprintf(`{"kind":"cancel","round":%d,"version":%d}`, round, b.get(c).Version))
}

func wantCancelled(t *testing.T, c claims.View, round int, is bool) {
	t.Helper()
	r := c.Rounds[round-1]
	if (r.CancelledAt != nil) != is || r.Counts == is || len(c.Proposals) != 0 {
		t.Errorf("round %+v, proposals %+v", r, c.Proposals)
	}
	for _, p := range r.Participants {
		if is && (p.Payout != nil || p.Brier != nil) {
			t.Errorf("payout in a cancelled round: %+v", p)
		}
	}
}

func TestCancellingARound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := s.wagerOf(omar, devi, chau)
	all := c.AtRisk

	eve.propose(c, `{"kind":"cancel","round":1,"version":1}`).wantError(t, 404, "not_found")
	omar.propose(c, `{"kind":"cancel","round":1}`).wantInvalid(t, "It is not known what you have seen.")
	omar.propose(c, `{"kind":"cancel","round":1,"version":1}`).wantError(t, 409, "conflict")
	omar.cancel(c, 2).wantInvalid(t, "There is no such round.")

	c = omar.cancel(c, 1).claim(t)
	p := c.Proposals[0]
	if p.Kind != "cancel" || *p.Round != 1 || p.Result != nil || len(p.Voters) != 3 || *p.EndsAt != p.CreatedAt+7*24*3600 ||
		p.Voters[1].Agrees != nil || p.Voters[1].SilentUntil != nil {
		t.Errorf("proposal %+v", p)
	}
	devi.cancel(c, 1).wantError(t, 409, "cancel_proposed")
	c = devi.vote(c, p.ID, true).claim(t)
	if !c.Rounds[0].Counts || c.AtRisk != all {
		t.Errorf("cancelled without chau: %+v", c)
	}

	c = chau.vote(c, p.ID, true).claim(t)
	wantCancelled(t, c, 1, true)
	if c.AtRisk != 0 || all == 0 {
		t.Errorf("at risk %d, before %d", c.AtRisk, all)
	}
	wantShown(t, "a cancelled round", chau.everything(c), "omar", "devi")
	devi.cancel(c, 1).wantInvalid(t, "This round cannot be cancelled.")
	if len(s.mails) > 0 && strings.Contains(s.mails[len(s.mails)-1].Body, "cancel") {
		t.Errorf("a mail: %v", s.mails)
	}

	// The result pays nothing
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	c = chau.vote(c, c.Proposals[0].ID, true).claim(t)
	wantDecided(t, c, 0)
	wantCancelled(t, c, 1, true)
	if len(c.Settlements) != 0 {
		t.Errorf("settlements %+v", c.Settlements)
	}
}

func TestOneNoKeepsARound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.cancel(c, 1).claim(t)
	old := c.Proposals[0].ID
	devi.vote(c, old, true).claim(t)
	wantCancelled(t, chau.vote(c, old, false).claim(t), 1, false)
	devi.vote(c, old, true).wantError(t, 410, "proposal_over")

	// Only whoever has proposed it can withdraw it
	c = omar.cancel(c, 1).claim(t)
	path := fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID)
	devi.send("DELETE", path, "").wantError(t, 403, "not_allowed")
	wantCancelled(t, omar.send("DELETE", path, "").claim(t), 1, false)

	// An answer about a round says nothing about how somebody follows a result
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	for _, v := range c.Proposals[0].Voters[1:] {
		if v.SilentUntil == nil {
			t.Errorf("silence does not count: %+v", v)
		}
	}
}

func TestSilenceNeverCancels(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.cancel(c, 1).claim(t)
	s.mails = nil
	s.pass(7*day - time.Hour)
	if got := devi.get(c); len(got.Proposals) != 1 || got.Rounds[0].CancelledAt != nil {
		t.Errorf("before the end: %+v", got)
	}
	s.pass(2 * time.Hour)
	wantCancelled(t, devi.get(c), 1, false)
	devi.vote(c, c.Proposals[0].ID, true).wantError(t, 410, "proposal_over")
	if len(s.mails) != 0 {
		t.Errorf("mails %v", s.mails)
	}
}

func TestCancellingWithGuestsOnly(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith(baani))
	s.wait(time.Hour)
	c = omar.setResult(c, 0)
	if len(c.Settlements) != 1 || c.Score == nil {
		t.Fatalf("no payout: %+v", c)
	}
	score := *c.Score
	c = omar.cancel(c, 1).claim(t)
	wantCancelled(t, c, 1, true)
	// It is still a wager, and the user's numbers still count for the own score
	if len(c.Settlements) != 0 || c.Stakes == nil || c.Score == nil || *c.Score != score || c.AtRisk != 0 {
		t.Errorf("after it: %+v", c)
	}
	wagers := omar.send("GET", "/api/claims?kind=wagers", "").body
	if !strings.Contains(wagers, `"payout":null`) {
		t.Errorf("list %s", wagers)
	}
}

func TestCancellingAndAResult(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	agree := func(c claims.View) claims.View {
		t.Helper()
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
		return chau.vote(c, c.Proposals[0].ID, true).claim(t)
	}

	// A proposed result ends the question
	c = omar.cancel(c, 1).claim(t)
	old := c.Proposals[0].ID
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	if len(c.Proposals) != 1 || c.Proposals[0].Kind != "result" {
		t.Errorf("proposals %+v", c.Proposals)
	}
	devi.vote(c, old, true).wantError(t, 410, "proposal_over")
	devi.cancel(c, 1).wantError(t, 409, "result_proposed")
	c = agree(c)
	wantDecided(t, c, 0)
	if len(c.Settlements) == 0 {
		t.Error("nobody pays: this test checks nothing")
	}

	// It is still possible after the result
	c = omar.cancel(c, 1).claim(t)
	if chau.get(c).Rounds[0].Participants[0].Payout == nil {
		t.Error("the payout is gone before all agree")
	}
	c = agree(c)
	wantDecided(t, c, 0)
	wantCancelled(t, c, 1, true)
	if len(c.Settlements) != 0 {
		t.Errorf("settlements %+v", c.Settlements)
	}

	// A correction does not bring it back
	c = agree(omar.propose(c, s.happened(c, 1)).claim(t))
	wantDecided(t, c, 1)
	wantCancelled(t, c, 1, true)
}

func TestTheOnlyRoundIsCancelled(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	c = omar.cancel(c, 1).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantCancelled(t, c, 1, true)
	if !c.May.ProposeResult || c.May.AddRound || c.AtRisk != 0 {
		t.Errorf("devi %+v, at risk %d", c.May, c.AtRisk)
	}
	s.wait(time.Hour)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	if len(c.Proposals[0].Voters) != 2 {
		t.Errorf("voters %+v", c.Proposals[0].Voters)
	}
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	if c.Result == nil || len(c.Settlements) != 0 || c.Score == nil {
		t.Errorf("result %+v, settlements %v, score %v", c.Result, c.Settlements, c.Score)
	}
}

func TestDeletingAnAccountWhileARoundIsUpForCancelling(t *testing.T) {
	start := func(t *testing.T) (omar, devi, chau *browser, c claims.View) {
		s := newSite(t)
		omar, devi, chau = s.user("omar"), s.user("devi"), s.user("chau")
		c = s.wagerOf(omar, devi, chau)
		c = omar.cancel(c, 1).claim(t)
		return omar, devi, chau, devi.vote(c, c.Proposals[0].ID, true).claim(t)
	}
	t.Run("the last who was missing", func(t *testing.T) {
		omar, _, chau, c := start(t)
		chau.deleteAccount("chau")
		wantCancelled(t, omar.get(c), 1, true)
	})
	t.Run("the one who proposes", func(t *testing.T) {
		omar, _, chau, c := start(t)
		omar.deleteAccount("omar")
		c = chau.get(c)
		if len(c.Proposals) != 1 || c.Proposals[0].Proposer != nil || c.Rounds[0].CancelledAt != nil {
			t.Errorf("proposals %+v", c.Proposals)
		}
		wantCancelled(t, chau.vote(c, c.Proposals[0].ID, true).claim(t), 1, true)
	})
	t.Run("all in the round", func(t *testing.T) {
		s := newSite(t)
		omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
		c := s.wagerOf(omar, devi, chau)
		c = omar.cancel(c, 1).claim(t)
		chau.vote(c, c.Proposals[0].ID, true).claim(t)
		// Devi's end leaves only those who have said yes
		devi.deleteAccount("devi")
		wantCancelled(t, chau.get(c), 1, true)
	})
}

func TestTheTasksWithARoundToCancel(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	omar.cancel(c, 1).claim(t)
	for b, want := range map[*browser]string{omar: "[{cancel false true}]", devi: "[{cancel false false}]"} {
		tasks := b.tasks()
		if len(tasks.Proposals) != 1 || fmt.Sprint(tasks.Proposals[0].Proposals) != want || len(tasks.Latest) != 0 {
			t.Errorf("tasks %+v", tasks)
		}
	}
	export := devi.send("GET", "/api/me/export", "").body
	if want := `"round":1,"outcome":null,"knownOn":null,"knownAt":null,"allRounds":null,"change":null,"group":null,"withdraw":null}]`; !strings.Contains(export, want) {
		t.Errorf("export %s", export)
	}
}

func TestTheLastTwoWhoAgreeToCancel(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.cancel(c, 1).claim(t)
	for _, status := range atOnce(func(b *browser) response { return b.vote(c, c.Proposals[0].ID, true) }, devi, chau) {
		if status != 200 {
			t.Errorf("status %d", status)
		}
	}
	wantCancelled(t, omar.get(c), 1, true)
}

func TestCancellingARoundThatDoesNotCount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	s.wait(time.Hour)
	c = omar.propose(c, s.knownBefore(c, 0, "")).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	c = omar.cancel(c, 1).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantCancelled(t, c, 1, true)
	if len(c.Settlements) != 0 || c.Rounds[0].Participants[0].Payout != nil {
		t.Errorf("settlements %+v", c.Settlements)
	}
}

func TestAnOldYesCancelsNothing(t *testing.T) {
	// The hourly work is late: the server was stopped
	t.Run("the last yes comes too late", func(t *testing.T) {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := s.wagerOf(omar, devi)
		c = omar.cancel(c, 1).claim(t)
		s.wait(7 * day)
		wantCancelled(t, devi.get(c), 1, false)
		if tasks := devi.tasks(); len(tasks.Proposals) != 0 || len(devi.list("wagers", "open")[0].Proposals) != 0 {
			t.Errorf("tasks %+v", tasks)
		}
		devi.vote(c, c.Proposals[0].ID, true).wantError(t, 410, "proposal_over")
		wantCancelled(t, devi.get(c), 1, false)
		c = devi.cancel(c, 1).claim(t) // takes its place
		wantCancelled(t, omar.vote(c, c.Proposals[0].ID, true).claim(t), 1, true)
	})
	t.Run("the last one who was missing deletes the account", func(t *testing.T) {
		s := newSite(t)
		omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
		c := s.wagerOf(omar, devi, chau)
		c = omar.cancel(c, 1).claim(t)
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
		s.wait(8 * day)
		chau.deleteAccount("chau")
		wantCancelled(t, omar.get(c), 1, false)
	})
	t.Run("a result", func(t *testing.T) {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := s.wagerOf(omar, devi)
		omar.cancel(c, 1).claim(t)
		s.wait(8 * day)
		c = omar.propose(c, s.happened(c, 0)).claim(t)
		wantDecided(t, devi.vote(c, c.Proposals[0].ID, true).claim(t), 0)
	})
}

func payoutsIn(c claims.View, round int) (list []int64) {
	for _, p := range c.Rounds[round-1].Participants {
		list = append(list, *p.Payout)
	}
	return list
}
