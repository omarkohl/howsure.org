package api

import (
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// notices are what the start page says, such as "declined devi".
func (b *browser) notices() (all []string) {
	b.t.Helper()
	for _, n := range b.tasks().Notices {
		all = append(all, n.Kind+" "+n.Name)
	}
	return all
}

func (b *browser) wantNotices(want ...string) {
	b.t.Helper()
	if got := b.notices(); strings.Join(got, ", ") != strings.Join(want, ", ") {
		b.t.Errorf("notices %q, want %q", got, want)
	}
}

// invitedTo returns who can still join the only wager in the list of the user.
func (b *browser) invitedTo() (names []string) {
	b.t.Helper()
	for _, i := range b.tasks().Rounds[0].Invited {
		name := i.Name
		if i.Username != nil {
			name = "@" + *i.Username
		}
		names = append(names, name)
	}
	return names
}

func TestTheListSaysWhoIsInvited(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("chau")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi"), byName("chau"), byLink("chau 2"), byMail("chau@example.org")))
	// An address must not lead to the account, and a name in a link is no username
	if got := fmt.Sprint(omar.invitedTo()); got != "[@devi @chau chau 2 Invited by email]" {
		t.Errorf("invited: %s", got)
	}
	devi.join(token(c, 0), devisBet).claim(t)
	s.browser().send("POST", "/api/invitations/decline", token(c, 2)).want(t, 204, "")
	for _, b := range []*browser{omar, devi} {
		if got := fmt.Sprint(b.invitedTo()); got != "[@chau Invited by email]" {
			t.Errorf("invited after two answers: %s", got)
		}
	}
	s.wait(7 * 24 * time.Hour)
	if got := omar.invitedTo(); len(got) != 0 {
		t.Errorf("invited after a week: %s", got)
	}
}

func TestTheOwnerHearsWhoDoesNotTakePart(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := omar.offer(omar.create(rain), roundWith("", byName("devi")))
	omar.wantNotices()
	invitation := fmt.Sprintf(`{"invitation":%d}`, devi.tasks().Invitations[0].ID)
	devi.send("POST", "/api/invitations/decline", invitation).want(t, 204, "")
	omar.wantNotices("declined devi")
	devi.wantNotices()
	notice := omar.tasks().Notices[0]
	if *notice.Claim != (claims.NoticeClaim{ID: c.ID, Text: c.Text, IsWager: false}) || *notice.Username != "devi" {
		t.Errorf("notice %+v", notice)
	}

	// Only the user closes it, also twice
	path := fmt.Sprintf("/api/notices/%d", notice.ID)
	devi.send("DELETE", path, "").want(t, 204, "")
	omar.wantNotices("declined devi")
	for range 2 {
		omar.send("DELETE", path, "").want(t, 204, "")
		omar.wantNotices()
	}

	// To join and leave again is a no too, and to be invited again closes the notice
	c = omar.offer(omar.get(c), roundWith("", byName("devi"), byName("chau")))
	devi.join(token(c, 0), devisBet).claim(t)
	c = omar.get(c)
	devi.send("DELETE", fmt.Sprintf("/api/claims/%s/rounds/1/answer?version=%d", c.ID, devi.get(c).Version), "").want(t, 204, "")
	omar.wantNotices("declined devi")
	if !omar.tasks().Notices[0].Claim.IsWager {
		t.Error("it still waits for chau")
	}
	omar.send("POST", fmt.Sprintf("/api/claims/%s/invitations/%d", c.ID, omar.get(c).Waiting.Invitations[0].ID), `{}`).claim(t)
	omar.wantNotices()
	chau.wantNotices()
}

// The owner must not find out that they are blocked.
func TestABlockLooksAsIfNobodyHadAnswered(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	s.user("chau")
	omar.offer(omar.create(rain), roundWith("", byName("devi"), byName("chau")))
	s.wait(time.Hour)
	later := omar.offer(omar.create(rain), roundWith("", byLink("Eve")))
	devi.send("PUT", "/api/blocks/omar", "").want(t, 200, `{"people":[{"name":"omar","username":"omar"}]}`)
	s.concludeRounds()
	omar.wantNotices()
	s.wait(7*24*time.Hour - time.Hour)
	for range 2 {
		s.concludeRounds()
		omar.wantNotices("expired chau", "expired devi")
	}
	s.wait(time.Hour)
	s.concludeRounds()
	omar.wantNotices("expired Eve", "expired chau", "expired devi")

	if export := omar.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"notices":[{"kind":"expired","name":"Eve","username":null,"claim":"`) {
		t.Errorf("export: %s", export)
	}
	omar.send("DELETE", "/api/claims/"+later.ID, "").want(t, 204, "")
	omar.wantNotices("expired chau", "expired devi")
}

// One is late while the round still waits for somebody else.
func TestOneOfTwoInvitationsExpires(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	s.wait(time.Hour)
	omar.send("POST", fmt.Sprintf("/api/claims/%s/invitations/%d", c.ID, c.Waiting.Invitations[1].ID), `{}`).claim(t)
	s.wait(7*24*time.Hour - time.Hour)
	s.concludeRounds()
	omar.wantNotices("expired Devi")
	s.wait(time.Hour)
	s.concludeRounds()
	omar.wantNotices("expired Eve", "expired Devi")
}
