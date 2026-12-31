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

func (b *browser) readOnes() (kinds string) {
	b.t.Helper()
	var got struct{ Notifications []notification }
	res := b.send("GET", "/api/notifications/read", "")
	if err := json.Unmarshal([]byte(res.body), &got); err != nil || res.status != 200 {
		b.t.Fatalf("%d %s", res.status, res.body)
	}
	for _, n := range got.Notifications {
		kinds += n.Kind + " "
	}
	return strings.TrimSpace(kinds)
}

// markRead marks all that are listed, as the given user.
func (b *browser) markRead(of *browser) {
	b.t.Helper()
	var ids []string
	for _, n := range of.notifications() {
		ids = append(ids, fmt.Sprint(n.ID))
	}
	b.send("POST", "/api/notifications/read", `{"ids":[`+strings.Join(ids, ",")+`]}`).want(b.t, 204, "")
}

// wantNotified compares lines such as "result omar", the latest first.
func (b *browser) wantNotified(want ...string) {
	b.t.Helper()
	var got []string
	for _, n := range b.notifications() {
		line := n.Kind + " " + n.Name
		if n.IsReminder {
			line = "reminder of " + line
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
	devi.wantNotified("invitation omar")

	// Only one's own
	omar.markRead(devi)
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
	devi.wantNotified("group_invitation omar", "result omar")
	devi.send("PUT", "/api/blocks/omar", "")
	devi.wantNotified("result omar")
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
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	omar.wantNotified()
	devi.wantNotified("result omar")
	s.pass(5*day + time.Hour)
	devi.wantNotified("reminder of result omar")
	if claim := devi.notifications()[0].Claim; claim == nil || claim.Text != c.Text {
		t.Errorf("claim %+v", claim)
	}
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	devi.wantNotified()
}

// What is read stays for 30 days, also when there is nothing left to do about it.
func TestAReadNotificationIsKeptFor30Days(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	omar.send("POST", "/api/notifications/read", `{"ids":[]}`).want(t, 204, "")
	devi.markRead(devi)
	before := devi.readOnes()
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	devi.markRead(devi)
	devi.wantNotified()
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	want := strings.TrimSpace("result " + before)
	if got := devi.readOnes(); got != want {
		t.Errorf("read %q, want %q", got, want)
	}
	if got := omar.readOnes(); got != "" {
		t.Errorf("read by another %q", got)
	}
	s.wait(30 * day)
	devi.logIn("devi@example.org")
	if got := devi.readOnes(); got != "" {
		t.Errorf("read after 30 days %q", got)
	}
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
	omar.wantNotified("due ")
}

func TestAnInvitationToAGroupIsNotified(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := omar.newGroup("Climbers")
	omar.inviteTo(g, "devi")
	devi.wantNotified("group_invitation omar")
	if name := devi.notifications()[0].Group; name == nil || *name != "Climbers" {
		t.Errorf("group %v", name)
	}
}
