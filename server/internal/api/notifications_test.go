package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"
)

type notification struct {
	ID         int64
	Kind, Name string
	IsReminder bool
	IsNew      bool
	Claim      *struct{ Text string }
	Group      *string
}

func (b *browser) notifications() []notification {
	b.t.Helper()
	var got struct{ Notifications []notification }
	res := b.send("GET", "/api/notifications", "")
	if err := json.Unmarshal([]byte(res.body), &got); err != nil || res.status != 200 {
		b.t.Fatalf("%d %s", res.status, res.body)
	}
	return got.Notifications
}

// wantNotified compares lines such as "new result omar", the latest first.
func (b *browser) wantNotified(want ...string) {
	b.t.Helper()
	var got []string
	for _, n := range b.notifications() {
		line := n.Kind + " " + n.Name
		if n.IsReminder {
			line = "reminder of " + line
		}
		if n.IsNew {
			line = "new " + line
		}
		got = append(got, line)
	}
	if strings.Join(got, ", ") != strings.Join(want, ", ") {
		b.t.Errorf("notifications %q, want %q", got, want)
	}
}

func TestAnInvitationIsNotifiedUntilItIsAnswered(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	omar.wantNotified()
	devi.wantNotified("new invitation omar")

	read := fmt.Sprintf(`{"upTo":%d}`, devi.notifications()[0].ID)
	// Only one's own
	omar.send("POST", "/api/notifications/read", read).want(t, 204, "")
	devi.wantNotified("new invitation omar")
	devi.send("POST", "/api/notifications/read", read).want(t, 204, "")
	devi.wantNotified("invitation omar")

	invitation := fmt.Sprintf(`{"invitation":%d}`, devi.tasks().Invitations[0].ID)
	devi.send("POST", "/api/invitations/decline", invitation).want(t, 204, "")
	devi.wantNotified()
}

// A block stops only what is new. In a common wager silence can count as a yes, so the user has to hear of a proposal.
func TestABlockHidesInvitationsButNotProposals(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	omar.propose(c, s.happened(c, 0)).claim(t)
	omar.inviteTo(omar.newGroup("Climbers"), "devi")
	devi.wantNotified("new group_invitation omar", "new result omar")
	devi.send("PUT", "/api/blocks/omar", "")
	devi.wantNotified("new result omar")
}

func TestAnExpiredInvitationIsNotNotified(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	s.wait(7 * 24 * time.Hour)
	devi.wantNotified()
}

func TestAProposalIsNotifiedOnceAndThenAsAReminder(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	s.hourly()
	devi.send("POST", "/api/notifications/read", `{"upTo":1000}`).want(t, 204, "")
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	omar.wantNotified()
	devi.wantNotified("new result omar")
	s.pass(5*day + time.Hour)
	devi.wantNotified("new reminder of result omar")
	if claim := devi.notifications()[0].Claim; claim == nil || claim.Text != c.Text {
		t.Errorf("claim %+v", claim)
	}
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	devi.wantNotified()
}

// Mails can be turned off, notifications in the app cannot.
func TestAnExpectedResultIsNotifiedWithoutMails(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	omar.send("PATCH", "/api/me", `{"remindResult":false}`)
	omar.expect("It snows", "2027-01-16")
	omar.wantNotified()
	s.wait(time.Date(2027, 1, 16, 13, 0, 0, 0, time.UTC).Sub(s.time()))
	s.mails = nil
	s.hourly()
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if len(s.mails) != 0 {
		t.Errorf("mails %v", s.mails)
	}
	omar.wantNotified("new due ")
}

func TestAnInvitationToAGroupIsNotified(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := omar.newGroup("Climbers")
	omar.inviteTo(g, "devi")
	devi.wantNotified("new group_invitation omar")
	if name := devi.notifications()[0].Group; name == nil || *name != "Climbers" {
		t.Errorf("group %v", name)
	}
}
