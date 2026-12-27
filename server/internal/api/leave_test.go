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

func TestLeavingAWager(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := s.wagerOf(omar, devi, chau)
	if !devi.get(c).May.Leave || !omar.get(c).May.Leave {
		t.Error("nobody may leave")
	}
	eve.send("POST", "/api/claims/"+c.ID+"/leave", `{}`).wantError(t, 404, "not_found")
	eve.comeBack(c).wantError(t, 404, "not_found")

	left := devi.leave(c).claim(t)
	if may := left.May; may.Leave || !may.ProposeResult || !may.AddEntry || !may.Copy || !may.ProposeChange {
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

	if tasks := devi.tasks(); len(tasks.Rounds)+len(tasks.Results)+len(tasks.Latest)+len(tasks.Proposals) != 0 || !tasks.HasClaims {
		t.Errorf("tasks %+v", tasks)
	}

	back := devi.comeBack(c).claim(t)
	if s.hasLeft(back, "devi") || !back.May.Leave {
		t.Errorf("back %+v", back.May)
	}
	devi.comeBack(c).claim(t)
}

func TestTheOwnerLeaves(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerWithBaani(omar, devi)
	omar.leave(c).claim(t)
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

// The bet stays valid.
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
}
