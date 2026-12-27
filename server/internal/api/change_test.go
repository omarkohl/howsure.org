package api

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// other is a proposal for another text, with "Yes" renamed.
func other(c claims.View, text, details string) string {
	return fmt.Sprintf(`{"kind":"change","version":%d,"change":{"text":%q,"details":%q,"outcomes":[{"id":%d,"label":"Rain"},{"id":%d,"label":"No"}]}}`,
		c.Version, text, details, c.Outcomes[0].ID, c.Outcomes[1].ID)
}

const (
	oldText = "It rains tomorrow"
	newText = "It rains in Berlin"
)

func (b *browser) change(c claims.View) response {
	b.t.Helper()
	return b.propose(c, other(b.get(c), newText, "More than a drop"))
}

func wantText(t *testing.T, c claims.View, changed bool) {
	t.Helper()
	want := []string{oldText, "", "Yes"}
	if changed {
		want = []string{newText, "More than a drop", "Rain"}
	}
	if got := []string{c.Text, c.Details, c.Outcomes[0].Label}; fmt.Sprintf("%q", got) != fmt.Sprintf("%q", want) || len(c.Proposals) != 0 {
		t.Errorf("text %q, not %q, proposals %+v", got, want, c.Proposals)
	}
	if !changed && len(c.Versions) != 0 {
		t.Errorf("versions %+v", c.Versions)
	}
}

func TestChangingTheTextNeedsAll(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	c := s.wagerOf(omar, devi, chau)
	s.wait(time.Hour)
	if !omar.get(c).May.ProposeChange || !devi.get(c).May.ProposeChange || omar.get(c).May.ChangeText {
		t.Errorf("rights %+v", omar.get(c).May)
	}

	// Anybody can propose, not only the owner
	c = devi.change(c).claim(t)
	p := c.Proposals[0]
	if c.Text != oldText || p.Kind != "change" || p.Change == nil || p.Change.Text != newText || p.Change.Details != "More than a drop" ||
		p.Change.Outcomes[0].Label != "Rain" || p.Result != nil || p.Round != nil || len(p.Voters) != 3 ||
		p.Voters[0].Agrees != nil || *p.Voters[0].SilentUntil != p.CreatedAt+7*24*3600 || p.EndsAt != nil {
		t.Errorf("proposal %+v", p)
	}
	if c.May.ProposeChange || c.Rounds[0].MayCancel {
		t.Error("a second proposal is possible")
	}
	omar.change(c).wantError(t, 409, "change_proposed")
	omar.cancel(c, 1).wantError(t, 409, "change_proposed")
	eve.vote(c, p.ID, true).wantError(t, 404, "not_found")
	eve.propose(c, other(c, "x", "")).wantError(t, 404, "not_found")

	omar.vote(c, p.ID, true).claim(t)
	before := omar.get(c)
	if before.Text != oldText || len(before.Versions) != 0 {
		t.Errorf("changed without chau: %+v", before)
	}
	s.wait(time.Hour)
	c = chau.vote(c, p.ID, true).claim(t)
	wantText(t, c, true)
	now := s.time().Unix()
	if len(c.Versions) != 1 || fmt.Sprint(c.Versions[0]) != fmt.Sprint(claims.OldText{Text: oldText, Labels: []string{"Yes", "No"}, ReplacedAt: now}) {
		t.Errorf("versions %+v", c.Versions)
	}
	if *c.EditedAt != now || c.EditedMadeAt != nil || c.Outcomes[0].ID != before.Outcomes[0].ID ||
		c.Rounds[0].RevealedAt != before.Rounds[0].RevealedAt {
		t.Errorf("after it %+v", c)
	}
	if strings.Contains(fmt.Sprint(s.mails), "Berlin") {
		t.Errorf("a text in a mail, which can say anything: %v", s.mails)
	}
	omar.vote(c, p.ID, false).wantError(t, 410, "proposal_over")
	export := chau.send("GET", "/api/me/export", "").body
	if want := `"versions":[{"text":"It rains tomorrow","details":"","outcomes":["Yes","No"],"replacedAt":`; !strings.Contains(export, want) {
		t.Errorf("export %s", export)
	}
}

func TestWhatIsNoChange(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	alone := omar.create(rain)
	omar.propose(alone, other(alone, newText, "")).wantInvalid(t, "You can change the text without asking anybody.")

	c := s.wagerOf(omar, devi)
	yes, no := c.Outcomes[0].ID, c.Outcomes[1].ID
	change := func(text, outcomes string) string {
		return fmt.Sprintf(`{"kind":"change","version":%d,"change":{"text":%q,"details":"","outcomes":[%s]}}`, omar.get(c).Version, text, outcomes)
	}
	outcome := func(id int64, label string) string { return fmt.Sprintf(`{"id":%d,"label":%q}`, id, label) }
	same := outcome(yes, "Yes") + "," + outcome(no, "No")
	for body, want := range map[string]string{
		`{"kind":"change"}`: "It is not known what you propose.",
		`{"kind":"change","change":{"text":"x","details":"","outcomes":[` + same + `]}}`: "It is not known what you have seen.",
		change(oldText, same): "This is the text already.",
		change(" ", same):     "The claim is empty.",
		change("x", outcome(yes, "Same")+","+outcome(no, "Same")): "Two outcomes have the same name.",
		change("x", outcome(yes, "Yes")):                          "The outcomes stay the same, only their names can change.",
		change("x", outcome(no, "No")+","+outcome(yes, "Yes")):    "The outcomes stay the same, only their names can change.",
		change("x", same+`,{"id":0,"label":"Snow"}`):              "The outcomes stay the same, only their names can change.",
	} {
		omar.propose(c, body).wantInvalid(t, want)
	}
	omar.propose(c, strings.Replace(change("x", same), `"version":`, `"version":9`, 1)).wantError(t, 409, "conflict")
	wantText(t, omar.get(c), false)
}

func TestOneNoKeepsTheText(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.change(c).claim(t)
	old := c.Proposals[0].ID
	wantText(t, chau.vote(c, old, false).claim(t), false)
	devi.vote(c, old, true).wantError(t, 410, "proposal_over")

	c = omar.change(c).claim(t)
	path := fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID)
	devi.send("DELETE", path, "").wantError(t, 403, "not_allowed")
	wantText(t, omar.send("DELETE", path, "").claim(t), false)

}

func TestSilenceIsAYesToAnotherText(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	// Whoever has said no to a result once is asked about each result, but this is another question
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	chau.vote(c, c.Proposals[0].ID, false).claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	s.pass(day + time.Hour) // a mail a day about one wager
	s.mails = nil

	c = omar.change(c).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	s.pass(day)
	if len(s.mails) != 1 || s.mails[0].To != "chau@example.org" || s.mails[0].Subject != "Do you agree with another text for your wager?" ||
		!strings.Contains(s.mails[0].Body, "The user omar wants to change the text of a wager with you on HowSure.") ||
		!strings.Contains(s.mails[0].Body, "within 7 days, that counts as a yes") {
		t.Errorf("mails %v", s.mails)
	}
	s.mails = nil
	s.pass(5 * day)
	if len(s.mails) != 1 || !strings.HasPrefix(s.mails[0].Subject, "Reminder: do you agree with another text") {
		t.Errorf("reminders %v", s.mails)
	}
	if len(omar.get(c).Proposals) != 1 {
		t.Error("too early")
	}
	s.pass(2 * day)
	wantText(t, chau.get(c), true)
	chau.vote(c, c.Proposals[0].ID, false).wantError(t, 410, "proposal_over")
}

func TestNoYesBySilenceToAnotherTextWithoutTheReminder(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.change(s.wagerOf(omar, devi)).claim(t)
	s.mailError = fmt.Errorf("no connection")
	s.pass(20 * day)
	if c = omar.get(c); len(c.Proposals) != 1 || c.Text != oldText {
		t.Errorf("decided without a mail: %+v", c)
	}
	if len(devi.tasks().Proposals) != 1 {
		t.Error("devi does not see the question any more")
	}
	s.mailError = nil
	s.pass(2*day + 2*time.Hour)
	wantText(t, omar.get(c), true)
}

func TestTheOwnerAloneAndTheDay(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")

	// Drafts from before anybody has agreed to a text are not for the others
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi")))
	path := "/api/claims/" + c.ID
	c = omar.send("PATCH", path, `{"text":"A secret draft"}`).claim(t)
	c = omar.send("PATCH", path, `{"text":"It rains tomorrow"}`).claim(t)
	c = devi.join(token(c, 0), devisBet).claim(t)
	wantText(t, c, false)
	if strings.Contains(devi.everything(c), "secret draft") {
		t.Error("devi sees a draft")
	}

	c = devi.change(c).claim(t)
	omar.send("PATCH", path, `{"text":"Mine"}`).wantError(t, 409, "needs_others")
	c = omar.send("PATCH", path, `{"expectedOn":"2030-01-01"}`).claim(t)
	if len(c.Proposals) != 1 {
		t.Error("the day has ended the proposal")
	}
	c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
	wantText(t, c, true)
	if *c.ExpectedOn != "2030-01-01" {
		t.Errorf("day %v", *c.ExpectedOn)
	}

	// An edit from before the change does not undo it
	omar.send("PATCH", path, fmt.Sprintf(`{"version":%d,"text":"It rains tomorrow","expectedOn":null}`, c.Version-1)).wantError(t, 409, "conflict")
	wantText(t, omar.get(c), true)
}

func TestAChangeWhileARoundWaits(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")

	// The first round: all who have answered agree, and whoever joins agrees to the text that they have seen
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau"), byLink("Eve")))
	links := []string{token(c, 0), token(c, 1), token(c, 2)}
	if c.May.ProposeChange || !c.May.ChangeText {
		t.Errorf("rights %+v", c.May)
	}
	devi.join(links[0], devisBet).claim(t)
	joining := eve.joining(links[2], evesBet)
	c = omar.change(c).claim(t)
	id := c.Proposals[0].ID
	got := chau.join(links[1], chausBet).claim(t) // who has to agree too now
	if len(got.Proposals) != 1 || len(got.Proposals[0].Voters) != 3 || got.Waiting == nil {
		t.Errorf("chau sees %+v", got)
	}
	devi.vote(c, id, true).claim(t)
	c = chau.vote(c, id, true).claim(t)
	wantText(t, c, true)
	eve.send("POST", "/api/invitations/join", joining).wantError(t, 409, "conflict")
	c = eve.join(links[2], evesBet).claim(t)
	wantText(t, c, true)
	if len(c.Rounds) != 1 {
		t.Errorf("not started: %+v", c.Waiting)
	}
}

func TestAChangeWhileALaterRoundWaits(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.wagerOf(omar, devi)
	c = omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
	eve.join(token(c, 0), evesBet).claim(t)

	// Eve has a bet on this text, although she sees nothing of the earlier round
	c = omar.change(c).claim(t)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	if c.Text != oldText || len(eve.tasks().Proposals) != 1 {
		t.Errorf("without eve: %+v", c)
	}
	wantHidden(t, "eve", eve.everything(c), "omar", "devi")

	// Nor does she find out that a round is to be cancelled of which she sees nothing
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	c = omar.cancel(c, 1).claim(t)
	if eve.get(c).May.ProposeChange {
		t.Error("eve may propose a change")
	}
	eve.change(c).wantError(t, 409, "conflict")
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	c = omar.change(c).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)

	// It does not hold the round up
	c = devi.answer(c, own(devisSecond)).claim(t)
	if len(c.Rounds) != 2 {
		t.Errorf("not started: %+v", c.Waiting)
	}
	wantText(t, eve.vote(c, c.Proposals[0].ID, true).claim(t), true)
}

// Whoever came only for a round that ends has no say any more.
func TestAChangeWhenThoseWhoWaitedLeave(t *testing.T) {
	start := func(t *testing.T) (omar, devi, eve *browser, c claims.View) {
		s := newSite(t)
		omar, devi, eve = s.user("omar"), s.user("devi"), s.user("eve")
		c = s.wagerOf(omar, devi)
		c = omar.nextRound(c, secondBet, "", byLink("Eve")).claim(t)
		eve.join(token(c, 0), evesBet).claim(t)
		c = omar.change(c).claim(t)
		return omar, devi, eve, devi.vote(c, c.Proposals[0].ID, true).claim(t)
	}
	t.Run("the round is withdrawn", func(t *testing.T) {
		omar, _, _, c := start(t)
		wantText(t, omar.withdraw(c).claim(t), true)
	})
	t.Run("she leaves", func(t *testing.T) {
		omar, _, eve, c := start(t)
		eve.decline(c)
		wantText(t, omar.get(c), true)
	})
	t.Run("she deletes the account", func(t *testing.T) {
		omar, _, eve, c := start(t)
		eve.deleteAccount("eve")
		wantText(t, omar.get(c), true)
	})
	t.Run("only the owner is left, who has not agreed", func(t *testing.T) {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau")))
		devi.join(token(c, 0), devisBet).claim(t)
		devi.change(c).claim(t)
		devi.decline(c)
		c = omar.get(c)
		wantText(t, c, false)
		if !c.May.ChangeText {
			t.Errorf("rights %+v", c.May)
		}
	})
}

// Nobody else has agreed to anything then.
func TestAYesOfTheOnlyOneLeftChangesNothing(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau")))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.change(c).claim(t)
	wantText(t, omar.withdraw(c).claim(t), false)
}

func TestAChangeAndAnAccountThatIsDeleted(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = devi.change(c).claim(t)
	devi.deleteAccount("devi")
	c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
	if c.Proposals[0].Proposer != nil || c.Text != oldText {
		t.Errorf("proposals %+v", c.Proposals)
	}
	wantText(t, chau.vote(c, c.Proposals[0].ID, true).claim(t), true)
}

func TestAChangeAndAResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)

	// A proposed result ends the question: it is about the present text
	c = omar.change(c).claim(t)
	old := c.Proposals[0].ID
	c = devi.propose(c, s.happened(c, 0)).claim(t)
	if len(c.Proposals) != 1 || c.Proposals[0].Kind != "result" || c.May.ProposeChange {
		t.Errorf("proposals %+v", c.Proposals)
	}
	devi.vote(c, old, true).wantError(t, 410, "proposal_over")
	devi.change(c).wantError(t, 409, "result_proposed")
	c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
	wantDecided(t, c, 0)

	// And while it is proposed to cancel a round, that comes first
	c = omar.cancel(c, 1).claim(t)
	devi.change(c).wantError(t, 409, "cancel_proposed")
	c = devi.vote(c, c.Proposals[0].ID, false).claim(t)

	c = devi.change(c).claim(t)
	c = omar.vote(c, c.Proposals[0].ID, true).claim(t)
	wantDecided(t, c, 0)
	wantText(t, c, true)
}

// The text decides who gets the cent that is left over.
func TestAChangeLeavesThePayoutsAlone(t *testing.T) {
	const wrong = `"probabilities":[0,10000],"maxBet":1`
	matters := false
	for i := range 8 {
		s := newSite(t)
		omar, devi := s.user("omar"), s.user("devi")
		c := omar.offer(omar.create(rain), `{"stakes":"eur","own":{"probabilities":[10000,0],"maxBet":1},"guests":[{"name":"Baani",`+
			wrong+`}],"invitations":[`+byLink("Devi")+`]}`)
		c = devi.join(token(c, 0), wrong).claim(t)
		decide := func(b, other *browser, body string) {
			c = b.propose(c, body).claim(t)
			c = other.vote(c, c.Proposals[0].ID, true).claim(t)
		}
		decide(omar, devi, s.happened(c, 0))
		before, settlements := fmt.Sprint(payoutsIn(c, 1)), fmt.Sprint(omar.get(c).Settlements)
		decide(devi, omar, other(devi.get(c), fmt.Sprintf("It rains %d", i), ""))
		if got := fmt.Sprint(payoutsIn(c, 1)); got != before || len(c.Versions) != 1 {
			t.Errorf("payouts %s, before %s", got, before)
		}
		if got := fmt.Sprint(omar.get(c).Settlements); got != settlements {
			t.Errorf("settlements %s, before %s", got, settlements)
		}
		// A correction and back: all agree to it, with the present text
		decide(omar, devi, s.happened(c, -1))
		decide(omar, devi, s.happened(c, 0))
		matters = matters || fmt.Sprint(payoutsIn(c, 1)) != before
	}
	if !matters {
		t.Error("the text never matters: this test checks nothing")
	}
}

func TestTheTasksWithAChange(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	omar.change(c).claim(t)
	for b, want := range map[*browser]string{omar: "[{change false true}]", devi: "[{change false false}]"} {
		tasks := b.tasks()
		if len(tasks.Proposals) != 1 || fmt.Sprint(tasks.Proposals[0].Proposals) != want || len(tasks.Latest) != 0 {
			t.Errorf("tasks %+v", tasks)
		}
	}
	export := devi.send("GET", "/api/me/export", "").body
	if want := `"change":{"text":"It rains in Berlin","details":"More than a drop","outcomes":["Rain","No"]}`; !strings.Contains(export, want) {
		t.Errorf("export %s", export)
	}
}

func TestTheLastTwoWhoAgreeToAChange(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.wagerOf(omar, devi, chau)
	c = omar.change(c).claim(t)
	for _, status := range atOnce(func(b *browser) response { return b.vote(c, c.Proposals[0].ID, true) }, devi, chau) {
		if status != 200 {
			t.Errorf("status %d", status)
		}
	}
	c = omar.get(c)
	wantText(t, c, true)
	if len(c.Versions) != 1 {
		t.Errorf("versions %+v", c.Versions)
	}
}
