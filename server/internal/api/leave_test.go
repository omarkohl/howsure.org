package api

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

func (b *browser) leave(c claims.View) response {
	b.t.Helper()
	return b.send("POST", "/api/claims/"+c.ID+"/leave", fmt.Sprintf(`{"version":%d}`, b.get(c).Version))
}

func (b *browser) comeBack(c claims.View) response {
	b.t.Helper()
	return b.send("DELETE", "/api/claims/"+c.ID+"/leave", "")
}

func (s *site) hasLeft(c claims.View, name string) bool {
	s.t.Helper()
	id := s.idOf(c, name)
	for _, p := range c.Participants {
		if p.ID == id {
			return p.LeftAt != nil
		}
	}
	return false
}

func TestWhoeverLeavesIsNotAskedToJoinAnotherRound(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := s.wagerOf(omar, devi, chau)
	if !devi.get(c).May.Leave || !omar.get(c).May.Leave {
		t.Error("nobody may leave")
	}
	eve.send("POST", "/api/claims/"+c.ID+"/leave", `{}`).wantError(t, 404, "not_found")
	eve.comeBack(c).wantError(t, 404, "not_found")

	left := devi.leave(c).claim(t)
	if may := left.May; may.Leave || may.ProposeRound || !may.ProposeResult || !may.AddEntry || !may.Copy || !may.ProposeChange {
		t.Errorf("devi may %+v", may)
	}
	if !s.hasLeft(left, "devi") || !s.hasLeft(omar.get(c), "devi") || s.hasLeft(omar.get(c), "chau") {
		t.Error("who has left?")
	}
	if list := devi.list("wagers", "open"); len(list) != 1 || !list[0].Left {
		t.Errorf("list %+v", list)
	}
	if omar.list("wagers", "open")[0].Left {
		t.Error("omar has not left")
	}
	// A second time is no change
	version := omar.get(c).Version
	devi.send("POST", "/api/claims/"+c.ID+"/leave", `{"version":1}`).claim(t)
	if omar.get(c).Version != version {
		t.Error("another version")
	}

	s.mails = nil
	c = omar.nextRound(c, secondBet, "").claim(t)
	if states(c) != "ready out waiting" || devi.get(c).May.Answer {
		t.Errorf("states %s", states(c))
	}
	if err := s.roundMails.SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if len(s.mails) != 1 || s.mails[0].To != "chau@example.org" {
		t.Errorf("mails %+v", s.mails)
	}
	if tasks := devi.tasks(); len(tasks.Rounds)+len(tasks.Results)+len(tasks.Latest)+len(tasks.Proposals) != 0 || !tasks.HasClaims {
		t.Errorf("tasks %+v", tasks)
	}

	// Back again, in time for the round
	back := devi.comeBack(c).claim(t)
	if s.hasLeft(back, "devi") || !back.May.Answer || !back.May.Leave {
		t.Errorf("back %+v", back.May)
	}
	devi.comeBack(c).claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	if c = chau.answer(c, own(chausBet)).claim(t); len(c.Rounds) != 2 || len(c.Rounds[1].Participants) != 3 {
		t.Errorf("rounds %+v", c.Rounds)
	}
}

func TestARoundGoesOnWithoutWhoeverLeaves(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")

	// It starts, as nobody else is missing
	c := s.wagerOf(omar, devi, chau)
	c = omar.nextRound(c, secondBet, "").claim(t)
	omar.leave(c).wantError(t, 409, "round_waits")
	devi.answer(c, own(devisSecond)).claim(t)
	chau.leave(c).claim(t)
	if c = omar.get(c); len(c.Rounds) != 2 || len(c.Rounds[1].Participants) != 2 {
		t.Errorf("not started: %+v", c)
	}

	// It ends, as only one is left. What devi has entered stays with her
	c = s.wagerOf(omar, devi, chau)
	c = omar.nextRound(c, secondBet, "").claim(t)
	devi.answer(c, own(devisSecond)).claim(t)
	devi.leave(c).claim(t)
	wantHidden(t, "omar", omar.send("GET", "/api/claims/"+c.ID, "").body, "devi 2")
	if c = omar.get(c); c.Waiting == nil || states(c) != "ready out waiting" {
		t.Errorf("not waiting: %+v", c.Waiting)
	}
	chau.leave(c).claim(t)
	if c = omar.get(c); c.Waiting != nil || len(c.Rounds) != 1 {
		t.Errorf("not over: %+v", c)
	}
	devi.wantSaid(t, c, "3456 in 1, 4141")

	// Nobody is left to ask
	omar.nextRound(c, secondBet, "").wantInvalid(t, "2 to")
	started := omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
	if states(started) != "ready out out" {
		t.Errorf("states %s", states(started))
	}
}

func TestTheOwnerLeavesWithTheGuests(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerWithBaani(omar, devi)
	c = devi.nextRound(c, devisSecond, "", byLink("Chau")).claim(t)
	omar.answer(c, `{"own":{`+secondBet+`},"guests":[`+s.guestIn(c, "Baani", guestSecond)+`]}`).claim(t)
	omar.leave(c).claim(t)
	if c = devi.get(c); len(c.Waiting.People) != 2 || states(c) != "out ready" {
		t.Errorf("waiting %+v", c.Waiting)
	}
	// Still the owner: only omar can edit the day and speak for Baani
	if may := omar.get(c).May; !may.Edit || !may.AddGuests || devi.get(c).May.Edit {
		t.Errorf("omar may %+v", may)
	}

	// Whoever is still here comes first if the account goes
	chau := s.user("chau")
	c = s.wagerOf(omar, devi, chau)
	devi.leave(c).claim(t)
	omar.deleteAccount("omar")
	if !chau.get(c).May.Edit || devi.get(c).May.Edit {
		t.Error("the wrong owner")
	}
}

// The rounds that have started stay valid.
func TestWhoeverHasLeftStillHasASay(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	devi.leave(c).claim(t)
	wantAsked := func(kind string, is bool) {
		t.Helper()
		tasks := devi.tasks()
		if got := len(tasks.Proposals) == 1 && tasks.Proposals[0].Proposals[0].Kind == kind; got != is {
			t.Errorf("%s: %+v", kind, tasks.Proposals)
		}
	}

	c = omar.cancel(c, 1).claim(t)
	wantAsked("cancel", true)
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	c = omar.change(c).claim(t)
	wantAsked("change", true)
	devi.vote(c, c.Proposals[0].ID, false).claim(t)

	s.mails = nil
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	wantAsked("result", true)
	if err := s.resultMails.SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if len(s.mails) != 1 || s.mails[0].To != "devi@example.org" {
		t.Errorf("mails %+v", s.mails)
	}
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantAsked("result", false)
	if len(devi.payments()) != 1 || devi.tasks().Payments.ToPay != 1 || len(devi.stats().Claims) != 1 {
		t.Error("devi has nothing to pay, or no score")
	}
	if !devi.list("wagers", "finished")[0].Left {
		t.Error("back in the list")
	}
	if text := devi.send("GET", "/api/me/export", "").body; !strings.Contains(text, `"leftAt":"`) {
		t.Errorf("export %s", text)
	}
}

func TestNoReminderAfterLeaving(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.expect("It snows", "2027-01-16"), roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	devi.leave(c).claim(t)
	s.mails = nil
	s.wait(28 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if len(s.mails) != 1 || s.mails[0].To != "omar@example.org" {
		t.Errorf("mails %+v", s.mails)
	}
	if tasks := devi.tasks(); len(tasks.Results) != 0 {
		t.Errorf("due %+v", tasks.Results)
	}

	// Nor at once after coming back: the start page has it
	s.wait(24 * time.Hour)
	devi.comeBack(c).claim(t)
	s.mails = nil
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if tasks := devi.tasks(); len(s.mails) != 0 || len(tasks.Results) != 1 {
		t.Errorf("mails %+v, due %+v", s.mails, tasks.Results)
	}
}

func TestWhenNobodyCanLeave(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	alone := omar.offer(omar.create(rain), roundWith(baani))
	omar.leave(alone).wantError(t, 403, "not_allowed") // delete it
	first := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau")))
	devi.join(token(first, 0), devisBet).claim(t)
	devi.leave(first).wantError(t, 403, "not_allowed") // leave the round
	omar.leave(first).wantError(t, 403, "not_allowed") // withdraw it

	c := s.wagerOf(omar, devi, chau)
	devi.send("POST", "/api/claims/"+c.ID+"/leave", `{"version":1}`).wantError(t, 409, "conflict")
	c = omar.nextRound(c, secondBet, "").claim(t)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	if devi.get(c).May.Leave {
		t.Error("devi could not come back into the round")
	}
	devi.leave(c).wantError(t, 409, "result_proposed")
	omar.leave(c).wantError(t, 409, "round_waits")
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	devi.leave(c).claim(t)
}
