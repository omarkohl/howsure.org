package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
)

func sharePath(c claims.View, g groups.View) string { return "/api/claims/" + c.ID + "/shares/" + g.ID }

func (b *browser) share(c claims.View, g groups.View) response {
	b.t.Helper()
	return b.send("PUT", sharePath(c, g), "")
}

func (b *browser) unshare(c claims.View, g groups.View) response {
	b.t.Helper()
	return b.send("DELETE", sharePath(c, g), "")
}

func toShare(g groups.View, withdraw bool) string {
	return fmt.Sprintf(`{"kind":"share","share":{"group":%q,"withdraw":%t}}`, g.ID, withdraw)
}

func (b *browser) wantGone(c claims.View) {
	b.t.Helper()
	b.send("GET", "/api/claims/"+c.ID, "").wantError(b.t, 404, "not_found")
}

// seenIn is what the member of a group can read there and of the claim.
func (b *browser) seenIn(g groups.View, c claims.View) string {
	b.t.Helper()
	return b.everything(c) + b.send("GET", "/api/groups/"+g.ID, "").body + b.send("GET", "/api/groups", "").body
}

// namesIn are the people in a claim, "?" for a deleted one.
func namesIn(c claims.View) string {
	var list []string
	for _, p := range c.Participants {
		if p.Name == nil {
			list = append(list, "?")
			continue
		}
		list = append(list, *p.Name)
	}
	return strings.Join(list, " ")
}

func yesOf(c claims.View) string {
	var list []string
	for _, e := range c.Entries {
		list = append(list, fmt.Sprint(e.Probabilities[0]))
	}
	return strings.Join(list, " ")
}

func groupsOf(list []claims.SharedGroup) string {
	var names []string
	for _, g := range list {
		names = append(names, g.Name)
	}
	return strings.Join(names, ", ")
}

// inGroup describes what a group shows of its claims: "text (whose log; who is in the wager)"
func inGroup(g groups.View) string {
	var list []string
	names := func(people []claims.Party) string {
		var all []string
		for _, p := range people {
			if p.Name == nil {
				all = append(all, "?")
			} else {
				all = append(all, *p.Name)
			}
		}
		return strings.Join(all, " ")
	}
	for _, s := range g.Shared {
		var owners []claims.Party
		for _, log := range s.Logs {
			owners = append(owners, log.Party)
		}
		text := s.Text + " (" + names(owners)
		if s.Wager != nil {
			text += "; " + names(s.Wager.People)
			if s.Wager.Waiting {
				text += ", waits"
			}
			if s.Wager.Disputed {
				text += ", disputed"
			}
		}
		list = append(list, text+")")
	}
	return strings.Join(list, ", ")
}

func want(t *testing.T, what, got, want string) {
	t.Helper()
	if got != want {
		t.Errorf("%s: %q, want %q", what, got, want)
	}
}

func TestASharedLog(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, devi)
	c := omar.create(strings.Replace(rain, "7000,3000]", `7000,3000],"note":"Clouds"`, 1))
	devi.wantGone(c)
	eve.wantGone(c)
	eve.share(c, g).wantError(t, 404, "not_found")
	devi.share(c, g).wantError(t, 404, "not_found")
	omar.share(c, unknownGroup("nothing")).wantError(t, 404, "not_found")
	others := eve.newGroup("Others")
	omar.share(c, others).wantError(t, 404, "not_found")

	shared := omar.share(c, g).claim(t)
	if shared.Version != c.Version || len(shared.LogGroups) != 1 || shared.LogGroups[0].ID != g.ID || !shared.LogGroups[0].Member ||
		shared.LogGroups[0].Members != 2 || shared.LogGroups[0].SharedAt != s.time().Unix() || len(shared.Groups) != 0 || !shared.TakesPart {
		t.Errorf("omar sees %+v", shared)
	}
	s.wait(time.Hour)
	if again := omar.share(c, g).claim(t); again.LogGroups[0].SharedAt != shared.LogGroups[0].SharedAt {
		t.Errorf("shared twice: %+v", again.LogGroups)
	}

	seen := devi.get(c)
	if seen.TakesPart || seen.May != (claims.Rights{}) || seen.Version != 0 || seen.AskAgain != nil || len(seen.LogGroups) != 0 ||
		len(seen.Logs) != 1 || seen.Logs[0].Participant != seen.Participants[0].ID || seen.Logs[0].Waits ||
		seen.Participants[0].Kind != "account" || seen.Entries[0].Note != "Clouds" || seen.Entries[0].MayDelete {
		t.Errorf("devi sees %+v", seen)
	}
	want(t, "the numbers", yesOf(seen), "7000")
	want(t, "the group", inGroup(devi.getGroup(g)), "It rains tomorrow (omar)")
	eve.wantGone(c)

	// What comes later, and the result
	omar.say(c, 6000).claim(t)
	want(t, "the numbers", yesOf(devi.get(c)), "7000 6000")
	s.wait(time.Hour)
	omar.setResult(c, 0)
	if seen := devi.get(c); seen.Result == nil || seen.Score != nil || seen.Logs[0].Score == nil {
		t.Errorf("after the result: %+v", seen)
	}
	// It is in no list of devi's own
	if n := len(devi.list("predictions", "")) + len(devi.list("wagers", "")) + len(devi.stats().Claims); n != 0 || devi.tasks().HasClaims {
		t.Errorf("devi has %d claims", n)
	}

	// Also whoever joins later sees it
	eve.send("POST", "/api/groups/join", omar.linkTo(g)).group(t)
	want(t, "eve", yesOf(eve.get(c)), "7000 6000")
}

// For the table with everything: one request, whatever the number of groups.
func TestWhatAllGroupsSee(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, devi)
	other := omar.newGroup("Others")
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	omar.share(c, other).claim(t)
	seen := func(b *browser) string {
		t.Helper()
		var body struct{ Groups []groups.View }
		if err := json.Unmarshal([]byte(b.send("GET", "/api/shared", "").body), &body); err != nil {
			t.Fatal(err)
		}
		var list []string
		for _, g := range body.Groups {
			list = append(list, g.Name+": "+inGroup(g))
		}
		return strings.Join(list, "; ")
	}
	want(t, "omar", seen(omar), g.Name+": It rains tomorrow (omar); Others: It rains tomorrow (omar)")
	want(t, "devi", seen(devi), g.Name+": It rains tomorrow (omar)")
	want(t, "eve", seen(eve), "")
	omar.unshare(c, g).claim(t)
	want(t, "devi", seen(devi), g.Name+": ")
}

func unknownGroup(id string) groups.View { return groups.View{ID: id} }

func TestAGroupCanOnlyRead(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, devi)
	c := s.wagerWithBaani(omar, chau)
	omar.say(c, 5000).claim(t)
	omar.propose(c, toShare(g, false)).claim(t)
	chau.vote(c, chau.get(c).Proposals[0].ID, true).claim(t)
	omar.share(c, g).claim(t)
	s.wait(time.Hour)
	c = omar.propose(c, s.happened(c, 1)).claim(t)
	waits := omar.offer(omar.create(rain), with(roundWith("", byLink("Eve")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	before := omar.send("GET", "/api/claims/"+c.ID, "").body
	path, waiting := "/api/claims/"+c.ID, "/api/claims/"+waits.ID
	for _, r := range [][3]string{
		{"PATCH", path, `{"text":"It snows"}`},
		{"DELETE", path, ""},
		{"POST", path + "/copy", `{"key":"a"}`},
		{"PUT", path + "/shares/" + g.ID, ""},
		{"DELETE", path + "/shares/" + g.ID, ""},
		{"POST", path + "/leave", `{}`},
		{"DELETE", path + "/leave", ""},
		{"POST", path + "/entries", `{"probabilities":[6000,4000]}`},
		{"DELETE", fmt.Sprintf("%s/entries/%d", path, c.Entries[0].ID), ""},
		{"POST", path + "/rounds", own(devisBet)},
		{"DELETE", waiting + "/rounds/1?version=0", ""},
		{"POST", waiting + "/rounds/1/start", `{"version":0}`},
		{"PUT", waiting + "/rounds/1/answer", with(own(devisBet), `"version":0`)},
		{"DELETE", waiting + "/rounds/1/answer?version=0", ""},
		{"POST", waiting + "/invitations", byName("devi")},
		{"POST", fmt.Sprintf("%s/invitations/%d", waiting, waits.Waiting.Invitations[0].ID), `{}`},
		{"DELETE", fmt.Sprintf("%s/invitations/%d?version=0&then=waits", waiting, waits.Waiting.Invitations[0].ID), ""},
		{"PUT", path + "/result", fmt.Sprintf(`{"outcome":%d,%s}`, c.Outcomes[0].ID, today)},
		{"DELETE", path + "/result", ""},
		{"POST", path + "/proposals", s.happened(c, 0)},
		{"PUT", fmt.Sprintf("%s/proposals/%d/vote", path, c.Proposals[0].ID), `{"agree":true}`},
		{"DELETE", fmt.Sprintf("%s/proposals/%d", path, c.Proposals[0].ID), ""},
		{"PUT", path + "/settlements/1/received", ""},
	} {
		if res := devi.send(r[0], r[1], r[2]); res.status != 403 || res.code() != "not_allowed" {
			t.Errorf("%s %s: %d %s", r[0], r[1], res.status, res.body)
		}
	}
	omar.send("GET", path, "").want(t, 200, before)
}

// The others in the wager have agreed to nothing.
func TestASharedLogShowsNothingOfTheWager(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, devi)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	c = omar.offer(c, roundWith(baani, byLink("Chau")))
	wantHidden(t, "the group", devi.seenIn(g, c), "omar", "Baani")
	if seen := devi.get(c); seen.Logs[0].Waits || seen.Waiting != nil || seen.Stakes != nil || seen.Version != 0 {
		t.Errorf("a round waits: %+v", seen)
	}
	chau.join(token(c, 0), chausBet).claim(t)

	c = omar.propose(c, s.happened(c, 0)).claim(t)
	noWager := func() {
		t.Helper()
		seen := devi.get(c)
		if seen.Stakes != nil || len(seen.Rounds)+len(seen.Settlements)+len(seen.Proposals)+len(seen.Groups)+len(seen.Versions) != 0 ||
			seen.Entries[1].Round != nil || seen.Logs[0].Waits {
			t.Errorf("devi sees %+v", seen)
		}
		want(t, "the people", namesIn(seen), "omar")
		want(t, "the numbers", yesOf(seen), "7000 8123") // a bet is part of the log
		want(t, "the group", inGroup(devi.getGroup(g)), "It rains tomorrow (omar)")
		all := devi.seenIn(g, c)
		wantHidden(t, "the group", all, "chau", "Baani")
		for _, secret := range []string{"chau", "Baani", "4321", "43.21", "eur"} {
			if strings.Contains(all, secret) {
				t.Errorf("devi hears of %s: %s", secret, all)
			}
		}
	}
	noWager()
	chau.vote(c, c.Proposals[0].ID, true).claim(t)
	noWager()

	// Chau hears nothing of the group
	if seen := chau.send("GET", "/api/claims/"+c.ID, "").body; strings.Contains(seen, g.ID) || strings.Contains(seen, "Friends") {
		t.Errorf("chau sees %s", seen)
	}
	wantHidden(t, "chau", strings.ReplaceAll(chau.everything(c), "devi", ""), "devi")
	want(t, "chau", yesOf(chau.get(c)), "8123 6111 1234") // without the 7000
}

func TestGroupsOfANewWager(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	g := s.groupOf(omar, devi)
	others := eve.newGroup("Others")
	draft := omar.create(rain)
	bet := with(roundWith(baani, byLink("Chau"), byLink("Eve")), fmt.Sprintf(`"groups":[%q]`, g.ID))
	omar.send("POST", "/api/claims/"+draft.ID+"/rounds", strings.Replace(bet, g.ID, others.ID, 1)).wantError(t, 404, "not_found")
	if len(omar.get(draft).Participants) != 1 {
		t.Error("half of it was saved")
	}
	c := omar.offer(draft, bet)
	want(t, "omar", groupsOf(c.Groups), "Friends")

	// Shown before anybody accepts
	offer := chau.offerOf(token(c, 0))
	if got := offer.Claim.Groups; len(got) != 1 || got[0] != (claims.OfferedGroup{Name: "Friends", Members: 2}) {
		t.Errorf("chau is shown %+v", got)
	}
	if got := s.browser().send("POST", "/api/invitations/lookup", token(c, 0)).body; strings.Contains(got, "Friends") {
		t.Errorf("somebody without a login sees %s", got)
	}

	// Until it starts, the group sees only that it waits
	chau.join(token(c, 0), chausBet).claim(t)
	waits := func() {
		t.Helper()
		wantHidden(t, "the group", devi.seenIn(g, c), "omar", "chau", "Baani")
		seen := devi.get(c)
		if w := seen.Waiting; w == nil || w.Number != 1 || len(w.People) != 0 || len(w.Invitations) != 0 {
			t.Errorf("waiting: %+v", w)
		}
		want(t, "the people", namesIn(seen), "omar")
		want(t, "the group", inGroup(devi.getGroup(g)), "It rains tomorrow (; omar, waits)")
	}
	waits()
	omar.say(c, 5555).claim(t)
	c = omar.start(c).claim(t)

	wantShown(t, "the group", devi.everything(c), "omar", "chau", "Baani")
	if all := devi.everything(c); strings.Contains(all, "5555") {
		t.Errorf("a private number: %s", all)
	}
	seen := devi.get(c)
	want(t, "the people", namesIn(seen), "omar Baani chau")
	if *seen.Stakes != "eur" || len(seen.Rounds) != 1 || seen.Rounds[0].MayCancel || *seen.Entries[0].Round != 1 || seen.AtRisk != 0 {
		t.Errorf("devi sees %+v", seen)
	}
	want(t, "chau", groupsOf(chau.get(c).Groups), "Friends") // is not in it
	if g := chau.get(c).Groups[0]; g.Member || g.Members != 2 {
		t.Errorf("chau sees %+v", g)
	}

	// Another wager is only for those who take part
	another := omar.offer(omar.create(rain), roundWith("", byLink("Chau")))
	devi.wantGone(another)
}

func TestWhatAGroupSeesOfAWager(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	g := s.groupOf(omar, devi)
	c := omar.offer(omar.create(rain), with(roundWith("", byLink("Chau"), byLink("Eve")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	chau.join(token(c, 0), chausBet).claim(t)
	c = eve.join(token(c, 1), evesBet).claim(t)

	// Not what is only proposed about the text or a round
	s.wait(time.Hour)
	c = omar.change(c).claim(t)
	if seen := devi.get(c); len(seen.Proposals) != 0 || strings.Contains(devi.seenIn(g, c), newText) {
		t.Errorf("devi sees a proposed text: %+v", seen.Proposals)
	}
	for _, b := range []*browser{chau, eve} {
		c = b.vote(c, c.Proposals[0].ID, true).claim(t)
	}
	if seen := devi.get(c); seen.Text != newText || len(seen.Versions) != 1 || seen.Versions[0].Text != oldText {
		t.Errorf("after the change: %+v", seen)
	}
	c = omar.cancel(c, 1).claim(t)
	if seen := devi.get(c); len(seen.Proposals) != 0 {
		t.Errorf("devi sees %+v", seen.Proposals)
	}
	eve.vote(c, c.Proposals[0].ID, false).claim(t)

	// Who has left, nobody but the others needs to know
	eve.leave(c).claim(t)
	if p := devi.get(c).Participants[2]; p.LeftAt != nil || *p.Name != "eve" {
		t.Errorf("eve: %+v", p)
	}

	// But who disputed
	c = omar.propose(omar.get(c), s.happened(c, 0)).claim(t)
	chau.vote(c, c.Proposals[0].ID, false).claim(t)
	seen := devi.get(c)
	if len(seen.Proposals) != 1 || *seen.Proposals[0].Voters[1].Agrees || seen.Proposals[0].Result == nil {
		t.Errorf("devi sees %+v", seen.Proposals)
	}
	want(t, "the group", inGroup(devi.getGroup(g)), newText+" (; omar chau eve, disputed)")
	chau.vote(c, c.Proposals[0].ID, true).claim(t)
	eve.vote(c, c.Proposals[0].ID, true).claim(t)
	seen = devi.get(c)
	if seen.Result == nil || len(seen.Settlements) == 0 || seen.Settlements[0].MayMark || seen.Rounds[0].Participants[0].Payout == nil {
		t.Errorf("devi sees %+v", seen)
	}

	// A deleted account is there without its name and note
	chau.deleteAccount("chau")
	seen = devi.get(c)
	want(t, "the people", namesIn(seen), "omar ? eve")
	if all := devi.seenIn(g, c); strings.Contains(all, "chau") {
		t.Errorf("still something of chau: %s", all)
	}
}

// Before a start, a group sees only who asks.
func TestTheOwnerIsGoneBeforeTheStart(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, devi, eve)
	offer := func() claims.View {
		c := omar.offer(omar.create(rain),
			with(roundWith("", byLink("Devi"), byLink("Chau")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
		return devi.join(token(c, 0), devisBet).claim(t)
	}
	withdrawn, waiting := offer(), offer()
	want(t, "the people", namesIn(eve.get(waiting)), "omar")
	omar.withdraw(withdrawn)
	omar.deleteAccount("omar")
	want(t, "the people", namesIn(eve.get(waiting)), "devi")
	for _, b := range []*browser{devi, eve} {
		b.wantGone(withdrawn)
	}
}

func TestOneNoKeepsAWagerFromAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	g := s.groupOf(omar, eve)
	c := s.wagerOf(omar, devi, chau)
	propose := func() int64 {
		t.Helper()
		return omar.propose(c, toShare(g, false)).claim(t).Proposals[0].ID
	}
	notShared := func(what string) {
		t.Helper()
		if after := omar.get(c); len(after.Proposals) != 0 || len(after.Groups) != 0 {
			t.Errorf("%s: %+v %+v", what, after.Proposals, after.Groups)
		}
		eve.wantGone(c)
	}

	devi.propose(c, toShare(g, false)).wantError(t, 404, "not_found") // is not in it
	eve.propose(c, toShare(g, false)).wantError(t, 404, "not_found")  // does not take part
	omar.propose(c, toShare(g, true)).wantInvalid(t, "The group does not see this wager.")
	devi.propose(c, toShare(unknownGroup("nothing"), true)).wantInvalid(t, "The group does not see this wager.")
	omar.propose(c, `{"kind":"share"}`).wantInvalid(t, "It is not known what you propose.")
	omar.propose(omar.create(rain), toShare(g, false)).wantInvalid(t, "This is not a wager.")

	id := propose()
	p := devi.get(c).Proposals[0]
	if p.Kind != "share" || len(p.Voters) != 3 || p.EndsAt != nil || p.Voters[2].SilentUntil == nil || p.Result != nil ||
		*p.Share != (claims.ProposedShare{SeenGroup: claims.SeenGroup{ID: g.ID, Name: "Friends", Members: 2}}) {
		t.Errorf("the proposal %+v %+v", p, p.Share)
	}
	eve.wantGone(c)
	devi.vote(c, id, true).claim(t)
	eve.wantGone(c)
	chau.vote(c, id, false).claim(t)
	notShared("after a no")

	// One question after the other
	propose()
	omar.propose(c, toShare(g, false)).wantError(t, 409, "share_proposed")
	devi.change(c).wantError(t, 409, "share_proposed")
	devi.cancel(c, 1).wantError(t, 409, "share_proposed")
	id = devi.get(c).Proposals[0].ID
	for _, b := range []*browser{chau, devi} {
		b.vote(c, id, true).claim(t)
	}
	after := devi.get(c)
	if len(after.Proposals) != 0 || groupsOf(after.Groups) != "Friends" || after.Groups[0].SharedAt != s.time().Unix() {
		t.Errorf("after the last yes %+v", after)
	}
	wantShown(t, "eve", eve.everything(c), "omar", "devi", "chau")
	if after.May.ProposeShare != true {
		t.Error("devi cannot propose to take it back")
	}
	omar.propose(c, toShare(g, false)).wantInvalid(t, "The group sees this wager already.")

	// To take it back, also those who are not in the group can ask, and all have to agree
	c = devi.propose(c, toShare(g, true)).claim(t)
	if !c.Proposals[0].Share.Withdraw {
		t.Errorf("%+v", c.Proposals[0].Share)
	}
	eve.get(c)
	omar.vote(c, c.Proposals[0].ID, true).claim(t)
	eve.get(c)
	chau.vote(c, c.Proposals[0].ID, true).claim(t)
	notShared("taken back")
	if got := eve.getGroup(g); len(got.Shared) != 0 || len(got.Withdrawn) != 0 {
		t.Errorf("the group %+v", got)
	}
}

func TestSilenceIsAYesToAGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, eve)
	c := omar.propose(s.wagerOf(omar, devi), toShare(g, false)).claim(t)
	s.mails = nil
	s.pass(6 * day)
	eve.wantGone(c)
	if len(s.mails) != 2 || s.mails[0].Subject != "Do you agree with who sees your wager?" {
		t.Errorf("mails %v", s.mails)
	}
	s.pass(day + time.Hour)
	if c = devi.get(c); len(c.Proposals) != 0 || groupsOf(c.Groups) != "Friends" {
		t.Errorf("after a week %+v %+v", c.Proposals, c.Groups)
	}
	eve.get(c)
}

func TestAProposedResultEndsAProposedShare(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar)
	c := s.wagerOf(omar, devi)
	omar.propose(c, toShare(g, false)).claim(t)
	c = devi.propose(c, s.happened(c, 0)).claim(t)
	if len(c.Proposals) != 1 || c.Proposals[0].Kind != "result" {
		t.Errorf("%+v", c.Proposals)
	}
	omar.propose(c, toShare(g, false)).wantError(t, 409, "result_proposed")
	omar.vote(c, c.Proposals[0].ID, true).claim(t)
	if c := omar.propose(c, toShare(g, false)).claim(t); len(c.Proposals) != 1 { // for the memory
		t.Errorf("%+v", c.Proposals)
	}
}

// To choose the people and the group of the next wager
func TestTheListsNameThePeople(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, devi)
	want(t, "before", fmt.Sprint(omar.groups()[0].LastWagerAt == nil), "true")
	c := omar.offer(omar.create(rain), roundWith(baani, byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	s.wait(time.Hour)
	devi.vote(c, omar.propose(c, toShare(g, false)).claim(t).Proposals[0].ID, true).claim(t)

	list := omar.list("wagers", "")[0]
	if len(list.Usernames) != 2 || *list.Others[0] != "Baani" || list.Usernames[0] != nil || *list.Usernames[1] != "devi" {
		t.Errorf("people %+v", list)
	}
	for _, b := range []*browser{omar, devi} {
		if got := b.groups()[0].LastWagerAt; got == nil || *got != s.time().Unix() {
			t.Errorf("the last wager in the group: %v", got)
		}
	}
	// Of others, it says nothing about the user
	link := omar.linkTo(g)
	eve.send("POST", "/api/groups/join", link).group(t)
	if got := eve.groups()[0]; got.LastWagerAt != nil || len(got.Usernames) != 2 {
		t.Errorf("eve sees %+v", got)
	}
}

func TestWithoutOthersAWagerIsSharedAtOnce(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, eve)
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi")))
	terms := devi.joining(token(c, 0), devisBet)
	c = omar.propose(c, toShare(g, false)).claim(t)
	want(t, "omar", groupsOf(c.Groups), "Friends")
	// Devi has seen a wager without the group
	devi.send("POST", "/api/invitations/join", terms).wantError(t, 409, "conflict")
	omar.send("PATCH", "/api/groups/"+g.ID, `{"name":"Good friends"}`).group(t)
	terms = devi.joining(token(c, 0), devisBet)
	omar.send("PATCH", "/api/groups/"+g.ID, `{"name":"Best friends"}`).group(t) // is still the same
	devi.send("POST", "/api/invitations/join", terms).claim(t)
	wantShown(t, "eve", eve.everything(c), "omar", "devi")
}

// Whoever joins while the others are still asked is asked too.
func TestWhoeverJoinsHasAVoteAboutTheGroup(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar)
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Chau")))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.propose(c, toShare(g, false)).claim(t)
	joined := chau.join(token(c, 1), chausBet).claim(t)
	if len(joined.Proposals) != 1 || len(joined.Proposals[0].Voters) != 3 {
		t.Fatalf("%+v", joined.Proposals)
	}
	devi.vote(c, joined.Proposals[0].ID, true).claim(t)
	want(t, "before chau has agreed", groupsOf(omar.get(c).Groups), "")
	chau.vote(c, joined.Proposals[0].ID, true).claim(t)
	want(t, "after", groupsOf(omar.get(c).Groups), "Friends")
}

func TestTheOwnLogOfAWagerWithOthers(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g := s.groupOf(omar, eve)
	c := s.wagerOf(omar, devi)
	omar.say(c, 5555).claim(t)
	devi.say(c, 4444).claim(t)
	if may := omar.get(c).May; may.ShareLogAnywhere || !may.ShareLog {
		t.Errorf("omar may %+v", may)
	}
	omar.share(c, g).wantError(t, 409, "wager_not_shared")
	devi.vote(c, omar.propose(c, toShare(g, false)).claim(t).Proposals[0].ID, true).claim(t)
	want(t, "eve", yesOf(eve.get(c)), "8123 3456")
	omar.share(c, g).claim(t)
	want(t, "eve", yesOf(eve.get(c)), "7000 8123 3456 5555")
	want(t, "the group", inGroup(eve.getGroup(g)), "It rains tomorrow (omar; omar devi)")
	want(t, "devi", yesOf(devi.get(c)), "8123 3456 4444") // is not in the group
	want(t, "devi in the export", fmt.Sprint(strings.Contains(devi.everything(c), "55.55")), "false")

	// The log can go alone, but does not stay alone
	omar.unshare(c, g).claim(t)
	want(t, "eve", yesOf(eve.get(c)), "8123 3456")
	omar.share(c, g).claim(t)
	devi.vote(c, omar.propose(c, toShare(g, true)).claim(t).Proposals[0].ID, true).claim(t)
	eve.wantGone(c)
	if got := eve.getGroup(g); len(got.Shared) != 0 || len(got.Withdrawn) != 2 {
		t.Errorf("the group %+v", got)
	}

	// With guests only, nobody else has a say
	alone := omar.offer(omar.create(rain), roundWith(baani))
	omar.share(alone, g).claim(t)
	omar.propose(alone, toShare(g, false)).claim(t)
	if after := omar.propose(alone, toShare(g, true)).claim(t); len(after.Groups) != 0 || len(after.LogGroups) != 1 {
		t.Errorf("%+v", after)
	}
}

func TestDeletedEntriesOfASharedLog(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	g, later := s.groupOf(omar, devi), s.groupOf(omar, eve)
	c := omar.create(rain)
	remove := func(at int) {
		t.Helper()
		omar.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", c.ID, omar.get(c).Entries[at].ID), "").claim(t)
	}
	say := func(note string) int64 {
		t.Helper()
		s.wait(time.Hour)
		omar.send("POST", "/api/claims/"+c.ID+"/entries", fmt.Sprintf(`{"probabilities":[5432,4568],"note":%q}`, note)).claim(t)
		return s.time().Unix()
	}
	say("before")
	remove(1)
	omar.share(c, g).claim(t)
	if n := len(omar.get(c).DeletedEntries) + len(devi.get(c).DeletedEntries); n != 0 {
		t.Errorf("%d entries from before", n)
	}

	at := say("after")
	s.wait(time.Hour)
	remove(1)
	for who, b := range map[string]*browser{"omar": omar, "devi": devi} {
		seen := b.get(c)
		if got := seen.DeletedEntries; len(got) != 1 || got[0].CreatedAt != at || got[0].MadeAt != nil || got[0].Participant != seen.Participants[0].ID {
			t.Errorf("%s sees %+v", who, got)
		}
		if all := b.everything(c); strings.Contains(all, "5432") || strings.Contains(all, "54.32") || strings.Contains(all, `"after"`) {
			t.Errorf("%s still sees it: %s", who, all)
		}
	}
	if content := s.content(); strings.Contains(content, "5432") || strings.Contains(content, "after") {
		t.Errorf("it is still stored:\n%s", content)
	}
	if got := omar.send("GET", "/api/me/export", "").body; !strings.Contains(got, `"deletedEntries":[{"participant":"omar","createdAt"`) ||
		!strings.Contains(got, `"logGroups":[{"name":"Friends"`) {
		t.Errorf("export %s", got)
	}

	// Other outcomes replace the numbers that the group has seen
	s.wait(time.Hour)
	change := fmt.Sprintf(`{"outcomes":[{"id":%d,"label":"Yes"},{"id":%d,"label":"No"},{"label":"Snow"}],"entry":{"probabilities":[1000,2000,7000]}}`,
		c.Outcomes[0].ID, c.Outcomes[1].ID)
	omar.send("PATCH", "/api/claims/"+c.ID, change).claim(t)
	if n := len(devi.get(c).DeletedEntries); n != 2 {
		t.Errorf("%d deleted entries", n)
	}

	// Another group hears nothing of what happened before
	omar.share(c, later).claim(t)
	if got := eve.get(c).DeletedEntries; len(got) != 0 {
		t.Errorf("eve sees %+v", got)
	}
	omar.unshare(c, g).claim(t)
	if n := len(omar.get(c).DeletedEntries); n != 2 { // the later group still sees the log
		t.Errorf("%d deleted entries", n)
	}
	omar.unshare(c, later).claim(t)
	if n := s.query(`SELECT count(*) FROM deleted_entries`)[0]; n != "0" {
		t.Errorf("%s traces of a log that nobody sees", n)
	}
}

func TestWithdrawingALog(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar, devi)
	c := omar.create(rain)
	shared := s.time().Unix()
	omar.share(c, g).claim(t)
	s.wait(time.Hour)
	if after := omar.unshare(c, g).claim(t); len(after.LogGroups) != 0 {
		t.Errorf("%+v", after.LogGroups)
	}
	devi.wantGone(c)
	line := fmt.Sprintf(`"shared":[],"withdrawn":[{"name":"omar","username":"omar","sharedAt":%d,"withdrawnAt":%d}]`, shared, s.time().Unix())
	if got := devi.send("GET", "/api/groups/"+g.ID, "").body; !strings.Contains(got, line) {
		t.Errorf("the group %s", got)
	}
	omar.unshare(c, g).claim(t) // a second time is no change
	omar.unshare(c, unknownGroup("nothing")).claim(t)

	// Its claim is deleted
	omar.share(c, g).claim(t)
	omar.send("DELETE", "/api/claims/"+c.ID, "").want(t, 204, "")
	if got := devi.getGroup(g); len(got.Shared) != 0 || len(got.Withdrawn) != 2 {
		t.Errorf("the group %+v", got)
	}
	if got := omar.send("GET", "/api/me/export", "").body; strings.Count(got, `"withdrawnAt"`) != 2 {
		t.Errorf("export %s", got)
	}
	if got := devi.send("GET", "/api/me/export", "").body; strings.Contains(got, `"withdrawnAt"`) {
		t.Errorf("export of devi %s", got)
	}

	// Or somebody does not take part after all
	wager := omar.offer(omar.create(rain), with(roundWith("", byLink("Devi"), byLink("Eve")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	joined := devi.join(token(wager, 0), devisBet).claim(t)
	devi.share(joined, g).claim(t)
	devi.decline(devi.get(joined)).want(t, 204, "")
	if got := omar.getGroup(g).Withdrawn; len(got) != 3 || *got[0].Name != "devi" {
		t.Errorf("the group %+v", got)
	}
}

func TestLeavingAGroupTakesTheLogsAlong(t *testing.T) {
	for how, leave := range map[string]func(*browser, *browser, groups.View){
		"left":    func(_, devi *browser, g groups.View) { devi.removeMember(g, "devi") },
		"removed": func(omar, _ *browser, g groups.View) { omar.removeMember(g, "devi") },
		"deleted": func(_, devi *browser, _ groups.View) { devi.deleteAccount("devi") },
	} {
		t.Run(how, func(t *testing.T) {
			s := newSite(t)
			omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
			g := s.groupOf(omar, devi, eve)
			group := fmt.Sprintf(`"groups":[%q]`, g.ID)
			omars := omar.create(strings.Replace(rain, "It rains", "It thaws", 1))
			omar.share(omars, g).claim(t)
			devi.get(omars)
			s.wait(time.Minute)
			log := devi.create(strings.Replace(rain, "It rains", "It hails", 1))
			devi.share(log, g).claim(t)
			devi.say(log, 6000).claim(t)
			devi.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", log.ID, devi.get(log).Entries[1].ID), "").claim(t)
			s.wait(time.Minute)
			gone := devi.create(rain)
			devi.share(gone, g).claim(t)
			devi.unshare(gone, g).claim(t)
			// One wager with omar, who stays, and one with chau, who is not in the group
			stays := omar.offer(omar.create(rain), with(roundWith("", byLink("Devi")), group))
			devi.join(token(stays, 0), devisBet).claim(t)
			devi.share(stays, g).claim(t)
			s.wait(time.Minute)
			goes := chau.offer(chau.create(strings.Replace(rain, "It rains", "It snows", 1)), roundWith("", byLink("Devi")))
			devi.join(token(goes, 0), devisBet).claim(t)
			chau.vote(goes, devi.propose(goes, toShare(g, false)).claim(t).Proposals[0].ID, true).claim(t)
			s.wait(time.Minute)
			asked := chau.offer(chau.create(rain), roundWith("", byLink("Devi")))
			devi.join(token(asked, 0), devisBet).claim(t)
			devi.propose(asked, toShare(g, false)).claim(t)
			want(t, "before", inGroup(eve.getGroup(g)),
				"It snows tomorrow (; chau devi), It rains tomorrow (devi; omar devi), It hails tomorrow (devi), It thaws tomorrow (omar)")

			leave(omar, devi, omar.getGroup(g))
			after := eve.getGroup(g)
			name := "devi"
			if how == "deleted" {
				name = "?"
			}
			want(t, "after", inGroup(after), "It rains tomorrow (; omar "+name+"), It thaws tomorrow (omar)")
			if len(after.Withdrawn) != 0 {
				t.Errorf("a line stays: %+v", after.Withdrawn)
			}
			eve.wantGone(log)
			eve.wantGone(goes)
			if how != "deleted" {
				devi.wantGone(omars)
			}
			wantShown(t, "eve", eve.everything(stays), "omar")
			if after := chau.get(goes); len(after.Groups) != 0 || len(chau.get(asked).Proposals) != 0 {
				t.Errorf("chau sees %+v %+v", after.Groups, chau.get(asked).Proposals)
			}
			if how == "deleted" {
				rows := s.query(`SELECT (SELECT count(*) FROM shares WHERE participant_id IS NOT NULL),
					(SELECT count(*) FROM deleted_entries), (SELECT count(*) FROM withdrawals)`)
				want(t, "logs, deleted entries, withdrawals", rows[0], "1 0 0") // the log of omar
				return
			}
			// Nothing comes back with the person
			devi.send("POST", "/api/groups/join", omar.linkTo(g)).group(t)
			want(t, "back again", inGroup(eve.getGroup(g)), "It rains tomorrow (; omar devi), It thaws tomorrow (omar)")
		})
	}
}

func TestTheLastMemberTakesAllShares(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	wager := s.wagerOf(omar, devi)
	devi.vote(wager, omar.propose(wager, toShare(g, false)).claim(t).Proposals[0].ID, true).claim(t)
	omar.removeMember(g, "omar").want(t, 204, "")
	for _, table := range []string{"groups", "shares", "withdrawals"} {
		if n := s.query("SELECT count(*) FROM " + table)[0]; n != "0" {
			t.Errorf("%s in %s", n, table)
		}
	}
	if after := devi.get(wager); len(after.Groups) != 0 {
		t.Errorf("%+v", after.Groups)
	}
	want(t, "omar", groupsOf(omar.get(c).LogGroups), "")
}

// A wager that never starts is a prediction again.
func TestAWagerThatEndsIsNotShared(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, chau)
	c := omar.offer(omar.create(rain), with(roundWith("", byLink("Devi")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	chau.get(c)
	devi.send("POST", "/api/invitations/decline", token(c, 0)).want(t, 204, "")
	chau.wantGone(c)
	if after := omar.get(c); len(after.Groups) != 0 || after.Stakes != nil {
		t.Errorf("%+v", after)
	}

	// The only one in the group does not take part after all
	other := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	joined := devi.join(token(other, 0), devisBet).claim(t)
	mine := devi.newGroup("Mine")
	omar.vote(other, devi.propose(other, toShare(mine, false)).claim(t).Proposals[0].ID, true).claim(t)
	want(t, "omar", groupsOf(omar.get(other).Groups), "Mine")
	devi.decline(devi.get(joined)).want(t, 204, "")
	want(t, "omar", groupsOf(omar.get(other).Groups), "")
}

// The log goes on in the copy, and so the groups see it there.
func TestTheGroupsFollowALog(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, chau)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	shared := s.time().Unix()
	s.wait(time.Hour)
	omar.say(c, 6000).claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", c.ID, omar.get(c).Entries[1].ID), "").claim(t)
	c = omar.offer(c, roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	copied := omar.copy(c)
	if after := omar.get(c); len(after.LogGroups) != 0 || after.May.ShareLog || after.May.ShareLogAnywhere {
		t.Errorf("the original %+v", after)
	}
	omar.share(c, g).wantError(t, 409, "log_moved")
	chau.wantGone(c)
	seen := chau.get(copied)
	want(t, "the copy", yesOf(seen), "7000 8123")
	if len(seen.DeletedEntries) != 1 || copied.LogGroups[0].SharedAt != shared || seen.CopyOf != nil || seen.LogMovedTo != nil ||
		len(chau.getGroup(g).Withdrawn) != 0 {
		t.Errorf("chau sees %+v", seen)
	}
	// The entries are older than the copy, which would tell that they come from elsewhere
	if seen.CreatedAt != nil || copied.CreatedAt == nil || *copied.CreatedAt <= seen.Entries[0].CreatedAt {
		t.Errorf("created %v, for chau %v", copied.CreatedAt, seen.CreatedAt)
	}
	if all := chau.seenIn(g, copied); strings.Contains(all, c.ID) || strings.Contains(all, "devi") {
		t.Errorf("chau hears of the original: %s", all)
	}

	// Without the copy, the log is private again
	omar.send("DELETE", "/api/claims/"+copied.ID, "").want(t, 204, "")
	omar.wantSaid(t, c, "7000, 8123 in 1")
	chau.wantGone(c)
	if after := omar.get(c); len(after.LogGroups) != 0 || len(after.DeletedEntries) != 0 {
		t.Errorf("%+v", after)
	}
	if got := chau.getGroup(g); len(got.Shared) != 0 || len(got.Withdrawn) != 1 {
		t.Errorf("the group %+v", got)
	}
}

// The group does not hear of a text that was changed before.
func TestAGroupSeesOnlyTheTextsOfItsTime(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, chau)
	c := s.wagerOf(omar, devi)
	devi.vote(c, omar.change(c).claim(t).Proposals[0].ID, true).claim(t)
	s.wait(time.Hour)
	devi.vote(c, omar.propose(c, toShare(g, false)).claim(t).Proposals[0].ID, true).claim(t)
	if all := chau.seenIn(g, c); strings.Contains(all, oldText) || !strings.Contains(all, newText) {
		t.Errorf("chau sees %s", all)
	}
	if n := len(devi.get(c).Versions); n != 1 {
		t.Errorf("devi sees %d", n)
	}
}

// What a round that never started leaves behind is in the log like everything else.
func TestTheNumbersOfAnEndedRoundAreInTheSharedLog(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar, devi)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	c = omar.offer(c, roundWith("", byLink("Chau")))
	want(t, "while it waits", yesOf(devi.get(c)), "7000")
	omar.withdraw(c).claim(t)
	want(t, "after that", yesOf(devi.get(c)), "7000 8123")
}

func TestTheExportSaysWhoSeesAWager(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g, other := s.groupOf(omar), omar.newGroup("Family")
	c := omar.offer(omar.create(rain), with(roundWith("", byLink("Devi")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	devi.join(token(c, 0), devisBet).claim(t)
	omar.propose(c, toShare(other, false)).claim(t)
	var file struct{ Claims []json.RawMessage }
	if err := json.Unmarshal([]byte(devi.send("GET", "/api/me/export", "").body), &file); err != nil {
		t.Fatal(err)
	}
	for _, text := range []string{`"groups":[{"name":"Friends","sharedAt":"`, `"group":"Family","withdraw":false`} {
		if !strings.Contains(string(file.Claims[0]), text) {
			t.Errorf("no %s in %s", text, file.Claims[0])
		}
	}
	if strings.Contains(string(file.Claims[0]), g.ID) {
		t.Error("an id of a group")
	}
}

func TestAGroupHearsNothingOfTheOthers(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g, family := s.groupOf(omar, devi), omar.newGroup("Family")
	c := s.wagerOf(omar, chau)
	for _, group := range []groups.View{g, family} {
		chau.vote(c, omar.propose(c, toShare(group, false)).claim(t).Proposals[0].ID, true).claim(t)
	}
	want(t, "chau", groupsOf(chau.get(c).Groups), "Friends, Family")
	want(t, "devi", groupsOf(devi.get(c).Groups), "Friends")
	if all := devi.seenIn(g, c); strings.Contains(all, "Family") || strings.Contains(all, family.ID) {
		t.Errorf("devi hears of another group: %s", all)
	}
}

// Nobody has agreed to share a prediction.
func TestTheProposalEndsWithTheWager(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, chau)
	c := omar.offer(omar.create(rain), roundWith("", byLink("Devi"), byLink("Eve")))
	devi.join(token(c, 0), devisBet).claim(t)
	c = omar.propose(c, toShare(g, false)).claim(t)
	after := omar.withdraw(c).claim(t)
	if len(after.Proposals) != 0 || len(after.Groups) != 0 {
		t.Errorf("%+v %+v", after.Proposals, after.Groups)
	}
	chau.wantGone(c)
}

func TestWhoeverSeesALogHearsThroughWhichOfTheirGroups(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g, family := s.groupOf(omar, devi, chau), omar.newGroup("Family")
	c := omar.create(rain)
	omar.share(c, family).claim(t)
	omar.share(c, g).claim(t)
	via := func(b *browser) string {
		t.Helper()
		logs := b.get(c).Logs
		if len(logs) != 1 {
			t.Fatalf("logs: %+v", logs)
		}
		return groupsOf(logs[0].Groups)
	}
	want(t, "devi", via(devi), "Friends")
	c = omar.offer(c, roundWith("", byLink("Devi")))
	devi.join(token(c, 0), devisBet).claim(t)
	want(t, "devi, who takes part", via(devi), "Friends")
	want(t, "chau", via(chau), "Friends")
	for _, b := range []*browser{devi, chau} {
		if all := b.seenIn(g, c); strings.Contains(all, "Family") || strings.Contains(all, family.ID) {
			t.Errorf("hears of another group: %s", all)
		}
	}
}

// The last one who has not agreed deletes the account, which decides it. Their log in the group must not stop that.
func TestADeletedAccountDecidesWhatIsProposed(t *testing.T) {
	for kind, propose := range map[string]func(*site, *browser, claims.View, groups.View, groups.View) response{
		"withdraw": func(_ *site, omar *browser, c claims.View, g, _ groups.View) response {
			return omar.propose(c, toShare(g, true))
		},
		"share": func(_ *site, omar *browser, c claims.View, _, other groups.View) response {
			return omar.propose(c, toShare(other, false))
		},
		"change": func(_ *site, omar *browser, c claims.View, _, _ groups.View) response { return omar.change(c) },
		"cancel": func(_ *site, omar *browser, c claims.View, _, _ groups.View) response { return omar.cancel(c, 1) },
		"result": func(s *site, omar *browser, c claims.View, _, _ groups.View) response {
			return omar.propose(c, s.happened(c, 0))
		},
	} {
		t.Run(kind, func(t *testing.T) {
			s := newSite(t)
			omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
			g := s.groupOf(omar, devi, eve)
			other := s.groupOf(omar)
			c := omar.offer(omar.create(rain), with(roundWith("", byLink("Devi"), byLink("Chau")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
			devi.join(token(c, 0), devisBet).claim(t)
			c = chau.join(token(c, 1), chausBet).claim(t)
			for _, b := range []*browser{omar, devi} {
				b.share(c, g).claim(t)
				b.say(c, 5000).claim(t)
				entries := b.get(c).Entries
				b.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", c.ID, entries[len(entries)-1].ID), "").claim(t)
			}
			c = propose(s, omar, omar.get(c), g, other).claim(t)
			chau.vote(c, c.Proposals[0].ID, true).claim(t)

			devi.deleteAccount("devi")
			after := omar.get(c)
			if len(after.Proposals) != 0 {
				t.Errorf("not decided: %+v", after.Proposals)
			}
			want(t, "the people", namesIn(after), "omar ? chau")
			groups, line, log := "Friends", "", "Friends"
			switch kind {
			case "withdraw":
				groups, line, log = "", "omar", "" // as the group sees no log in it without the wager
			case "share":
				groups = "Friends, Friends"
			case "change":
				want(t, "the text", after.Text, newText)
			case "cancel":
				if after.Rounds[0].CancelledAt == nil {
					t.Error("not cancelled")
				}
			case "result":
				if after.Result == nil {
					t.Error("no result")
				}
			}
			want(t, "the wager", groupsOf(after.Groups), groups)
			want(t, "omar's log", groupsOf(after.LogGroups), log)
			var lines []string
			for _, w := range eve.getGroup(g).Withdrawn {
				lines = append(lines, *w.Name)
			}
			want(t, "withdrawn", strings.Join(lines, " "), line)
			if kind == "withdraw" {
				eve.wantGone(c)
			} else {
				want(t, "the logs", fmt.Sprint(len(eve.get(c).Logs)), "1")
			}
			want(t, "logs of nobody", s.query(`SELECT count(*) FROM shares
				JOIN participants ON participants.id = participant_id WHERE user_id IS NULL`)[0], "0")
		})
	}
}

func TestASharedLogDoesNotTellThatARoundWaits(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, devi)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	before := devi.seenIn(g, c)
	same := func(what string) {
		t.Helper()
		want(t, what, devi.seenIn(g, c), before)
	}
	s.wait(time.Minute)
	c = omar.offer(c, roundWith(baani, byLink("Chau"), byLink("Eve")))
	same("a round waits")
	s.wait(time.Minute)
	omar.answer(c, own(devisSecond)).claim(t)
	same("another answer")
	chau.join(token(c, 0), chausBet).claim(t)
	same("somebody has joined")

	// But whoever sees the wager sees whose numbers are missing
	seen := omar.offer(omar.create(rain), with(roundWith("", byLink("Eve")), fmt.Sprintf(`"groups":[%q]`, g.ID)))
	omar.share(seen, g).claim(t)
	if logs := devi.get(seen).Logs; len(logs) != 1 || !logs[0].Waits {
		t.Errorf("%+v", logs)
	}
}

// A group must not show somebody what they have to wait for as a participant.
func TestWhoeverWaitsForTheStartSeesNoLogs(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	g := s.groupOf(omar, devi)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	omar.say(c, 5555).claim(t)
	omar.say(c, 6666).claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", c.ID, omar.get(c).Entries[2].ID), "").claim(t)
	want(t, "devi before", yesOf(devi.get(c)), "7000 5555")
	c = omar.offer(c, roundWith("", byLink("Devi"), byLink("Chau")))
	devi.join(token(c, 0), devisBet).claim(t)

	seen := devi.get(c)
	want(t, "devi while it waits", yesOf(seen), "3456")
	if len(seen.Logs) != 0 || len(seen.DeletedEntries) != 0 {
		t.Errorf("devi sees %+v %+v", seen.Logs, seen.DeletedEntries)
	}
	if all := devi.seenIn(g, c); strings.Contains(all, "5555") || strings.Contains(all, "55.55") {
		t.Errorf("a private number: %s", all)
	}

	chau.join(token(c, 1), chausBet).claim(t)
	if after := devi.get(c); len(after.Logs) != 1 || !strings.Contains(yesOf(after), "5555") {
		t.Errorf("devi after the start: %s, %+v", yesOf(after), after.Logs)
	}
}
