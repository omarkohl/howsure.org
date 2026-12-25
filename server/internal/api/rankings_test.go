package api

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// All expected scores are worked out by hand from the requirements. For yes and no, whoever gives what happens the
// probability p has the Brier score 2 x (1-p)²:
//
//	99%: 0.0002  90%: 0.02  80%: 0.08  60%: 0.32  50%: 0.50  40%: 0.72  30%: 0.98  20%: 1.28  70%: 0.18
//
// The advantage in a round is the average of the others minus the own one.

type player struct {
	*browser
	yes int // percent
}

func says(yes int) string {
	return fmt.Sprintf(`"probabilities":[%d,%d],"maxBet":1000`, yes*100, 10_000-yes*100)
}

// play starts a wager that these groups see.
func (s *site) play(seenBy []groups.View, guests string, omar player, others ...player) claims.View {
	s.t.Helper()
	var ids, invitations []string
	for _, g := range seenBy {
		ids = append(ids, fmt.Sprintf("%q", g.ID))
	}
	for i := range others {
		invitations = append(invitations, byLink(fmt.Sprintf("Friend %d", i)))
	}
	c := omar.offer(omar.create(rain), fmt.Sprintf(`{"stakes":"eur","own":{%s},"guests":[%s],"invitations":[%s],"groups":[%s]}`,
		says(omar.yes), guests, strings.Join(invitations, ","), strings.Join(ids, ",")))
	for i, p := range others {
		p.join(token(c, i), says(p.yes)).claim(s.t)
	}
	return omar.get(c)
}

// again is another round of omar with devi. All others do not take part.
func (s *site) again(c claims.View, omar, devi player, others ...*browser) claims.View {
	s.t.Helper()
	omar.nextRound(c, says(omar.yes), "").claim(s.t)
	for _, b := range others {
		b.decline(c).claim(s.t)
	}
	return devi.answer(c, own(says(devi.yes))).claim(s.t)
}

// scores are those of each claim, such as "omar 0.24, devi -0.24".
func (s *site) scores(g groups.View, of func(*store.Tx, string) ([]claims.Score, error)) string {
	s.t.Helper()
	var list []string
	if err := s.store.Read(s.t.Context(), func(tx *store.Tx) error {
		all, err := of(tx, g.ID)
		for _, score := range all {
			u, err := tx.User(score.User)
			if err != nil {
				return err
			}
			list = append(list, fmt.Sprintf("%s %.4g", u.Username, score.Value))
		}
		return err
	}); err != nil {
		s.t.Fatal(err)
	}
	return strings.Join(list, ", ")
}

func (s *site) wantWagers(t *testing.T, g groups.View, want string) {
	t.Helper()
	if got := s.scores(g, claims.WagerScores); got != want {
		t.Errorf("got  %s\nwant %s", got, want)
	}
}

func (s *site) wantPredictions(t *testing.T, g groups.View, want string) {
	t.Helper()
	if got := s.scores(g, claims.PredictionScores); got != want {
		t.Errorf("got  %s\nwant %s", got, want)
	}
}

func TestScoresOfWagers(t *testing.T) {
	// 80%, 60% and 30%. omar: (0.32 + 0.98)/2 - 0.08 = 0.57; devi: (0.08 + 0.98)/2 - 0.32 = 0.21;
	// chau: (0.08 + 0.32)/2 - 0.98 = -0.78
	const three = "omar 0.57, devi 0.21, chau -0.78"
	start := func(t *testing.T) (s *site, omar, devi, chau *browser, g groups.View) {
		s = newSite(t)
		omar, devi, chau = s.user("omar"), s.user("devi"), s.user("chau")
		return s, omar, devi, chau, s.groupOf(omar, devi, chau)
	}
	all := func(s *site, g groups.View, omar, devi, chau *browser) claims.View {
		c := s.play([]groups.View{g}, "", player{omar, 80}, player{devi, 60}, player{chau, 30})
		s.wait(time.Hour)
		return c
	}
	t.Run("everybody against the average of the others", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := all(s, g, omar, devi, chau)
		s.wantWagers(t, g, "") // no result yet
		s.agree(c, 0, omar, devi, chau)
		s.wantWagers(t, g, three)
	})
	t.Run("guests are nobody", func(t *testing.T) {
		s, omar, devi, _, g := start(t)
		const guest = `{"name":"Baani","probabilities":[9900,100],"maxBet":1000}`
		c := s.play([]groups.View{g}, guest, player{omar, 80}, player{devi, 60})
		alone := s.play([]groups.View{g}, guest, player{omar, 80})
		s.wait(time.Hour)
		s.agree(c, 0, omar, devi)
		omar.setResult(alone, 0) // there is nobody to compare with
		s.wantWagers(t, g, "omar 0.24, devi -0.24")
	})
	t.Run("rounds of different size count the same", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := all(s, g, omar, devi, chau)
		// omar 50%, devi 90%: 0.02 - 0.50 = -0.48 and 0.48. With the first round: (0.57 - 0.48)/2 and (0.21 + 0.48)/2
		c = s.again(c, player{omar, 50}, player{devi, 90}, chau)
		s.wait(time.Hour)
		s.agree(c, 0, omar, devi, chau)
		s.wantWagers(t, g, "omar 0.045, devi 0.345, chau -0.78")
	})
	t.Run("not a cancelled round", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := s.again(all(s, g, omar, devi, chau), player{omar, 50}, player{devi, 90}, chau)
		c = omar.cancel(c, 2).claim(t)
		c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
		wantCancelled(t, c, 2, true)
		s.wait(time.Hour)
		s.agree(c, 0, omar, devi, chau)
		s.wantWagers(t, g, three)
	})
	t.Run("not a round that has started too late", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := all(s, g, omar, devi, chau)
		s.wait(4 * day)
		c = s.again(c, player{omar, 50}, player{devi, 90}, chau)
		c = omar.propose(c, s.knownBefore(c, 0, "")).claim(t)
		for _, b := range []*browser{devi, chau} {
			b.vote(c, c.Proposals[0].ID, true).claim(t)
		}
		if c = omar.get(c); c.Result == nil || c.Rounds[1].Counts {
			t.Fatalf("%+v", c)
		}
		s.wantWagers(t, g, three)
	})
	t.Run("no valid result, a correction, and none again", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := all(s, g, omar, devi, chau)
		c = s.agree(c, -1, omar, devi, chau)
		s.wantWagers(t, g, "")
		// It was no: 80% scores 1.28, 60% 0.72 and 30% 0.18.
		// omar: 0.45 - 1.28; devi: (1.28 + 0.18)/2 - 0.72 = 0.73 - 0.72; chau: (1.28 + 0.72)/2 - 0.18
		c = s.agree(c, 1, omar, devi, chau)
		s.wantWagers(t, g, "omar -0.83, devi 0.01, chau 0.82")
		s.agree(c, -1, omar, devi, chau)
		s.wantWagers(t, g, "")
	})
	t.Run("a deleted account is one of the others", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		s.agree(all(s, g, omar, devi, chau), 0, omar, devi, chau)
		chau.deleteAccount("chau")
		s.wantWagers(t, g, "omar 0.57, devi 0.21")
	})
	t.Run("whoever leaves keeps the score", func(t *testing.T) {
		s, omar, devi, chau, g := start(t)
		c := all(s, g, omar, devi, chau)
		chau.leave(c).claim(t)
		c = omar.propose(c, s.happened(c, 0)).claim(t)
		for _, b := range []*browser{devi, chau} {
			b.vote(c, c.Proposals[0].ID, true)
		}
		s.pass(8 * day)
		s.wantWagers(t, g, three)
	})
}

func TestOnlyWagersThatAreSharedBeforeTheResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g, late := s.groupOf(omar, devi), s.groupOf(omar, devi)
	const scores = "omar 0.24, devi -0.24"
	share := func(c claims.View, g groups.View, withdraw bool) {
		t.Helper()
		c = omar.propose(c, toShare(g, withdraw)).claim(t)
		devi.vote(c, c.Proposals[0].ID, true).claim(t)
	}
	c := s.play([]groups.View{g}, "", player{omar, 80}, player{devi, 60})
	s.wait(time.Hour)
	share(c, g, true)
	s.wait(time.Hour)
	share(c, g, false)
	s.wait(time.Hour)
	c = s.agree(c, 0, omar, devi)
	s.wantWagers(t, g, scores) // shared again in time
	s.wait(time.Hour)
	share(c, late, false)
	s.wantWagers(t, late, "")
	share(c, g, true)
	s.wantWagers(t, g, "")
	share(c, g, false)
	s.wantWagers(t, g, "") // to take a wager back takes it out for good

	// What counts is when the result was known, not when somebody has said it
	c = s.play(nil, "", player{omar, 80}, player{devi, 60})
	s.wait(4 * day)
	share(c, g, false)
	c = omar.propose(c, s.knownBefore(c, 0, "")).claim(t)
	devi.vote(c, c.Proposals[0].ID, true).claim(t)
	s.wantWagers(t, g, "")

	// Both groups
	c = s.play([]groups.View{g, late}, "", player{omar, 80}, player{devi, 60})
	s.wait(time.Hour)
	s.agree(c, 0, omar, devi)
	s.wantWagers(t, g, scores)
	s.wantWagers(t, late, scores)
}

func TestScoresOfPredictions(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar, devi)
	say := func(b *browser, c claims.View, yes int) { t.Helper(); b.say(c, yes*100).claim(t) }

	// 70% for 2 hours, then 90% for 6: (2 x 0.18 + 6 x 0.02)/8 = 0.06. The time before the sharing counts too
	c := omar.create(rain)
	s.wait(2 * time.Hour)
	say(omar, c, 90)
	s.wait(4 * time.Hour)
	omar.share(c, g).claim(t)
	s.wait(2 * time.Hour)
	c = omar.setResult(c, 0)
	s.wantPredictions(t, g, "omar 0.06")
	// It was no: (2 x 0.98 + 6 x 1.62)/8 = 1.46
	c = omar.setResult(c, 1)
	s.wantPredictions(t, g, "omar 1.46")
	omar.send("PUT", "/api/claims/"+c.ID+"/result", `{"outcome":null,`+today+`}`).claim(t)
	s.wantPredictions(t, g, "")
	c = omar.setResult(c, 0)

	// Taken back, and shared again after the result
	s.wait(time.Hour)
	omar.unshare(c, g).claim(t)
	omar.share(c, g).claim(t)
	s.wantPredictions(t, g, "")

	// The numbers of a bet are part of the log: devi has 60% for an hour, and 90% for 3: (0.32 + 3 x 0.02)/4 = 0.095.
	// omar does not share his. A copy takes the log along
	c = s.play([]groups.View{g}, "", player{omar, 80}, player{devi, 60})
	devi.share(c, g).claim(t)
	s.wait(time.Hour)
	copied := devi.copy(c)
	say(devi, copied, 90)
	s.wait(3 * time.Hour)
	s.agree(c, 0, omar, devi)
	s.wantPredictions(t, g, "")
	devi.setResult(copied, 0)
	s.wantPredictions(t, g, "devi 0.095")
	s.wantWagers(t, g, "omar 0.24, devi -0.24")
}

func (b *browser) rankings(g groups.View) (r groups.Rankings) {
	b.t.Helper()
	res := b.send("GET", "/api/groups/"+g.ID+"/rankings", "")
	if err := json.Unmarshal([]byte(res.body), &r); err != nil || res.status != 200 {
		b.t.Fatalf("no rankings: %d %s", res.status, res.body)
	}
	return r
}

// places are such as "1. omar 0.24 (5), devi (4)", with the count in brackets, and a star for the viewer.
func places(table groups.Table) string {
	var list []string
	for _, p := range table.Places {
		text := *p.Username
		if p.You {
			text += "*"
		}
		if (p.Rank == nil) != (p.Score == nil) {
			text += " ?"
		} else if p.Rank != nil {
			text = fmt.Sprintf("%d. %s %v", *p.Rank, text, *p.Score)
		}
		list = append(list, fmt.Sprintf("%s (%d)", text, p.Count))
	}
	return strings.Join(list, ", ")
}

func TestRankings(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	g := s.groupOf(omar, devi, chau)
	path := "/api/groups/" + g.ID + "/rankings"
	want(t, "nothing yet", places(devi.rankings(g).AllTime.Wagers), "omar (0), devi* (0), chau (0)")
	eve.send("GET", path, "").wantError(t, 404, "not_found")
	s.browser().send("GET", path, "").wantError(t, 401, "not_logged_in")

	// Four with all of them, and one of omar and devi: -0.24 for omar, as he says 60% and she 80%.
	// omar: (4 x 0.57 - 0.24)/5 = 0.408; devi: (4 x 0.21 + 0.24)/5 = 0.216; chau has only 4
	for range 4 {
		c := s.play([]groups.View{g}, "", player{omar, 80}, player{devi, 60}, player{chau, 30})
		s.wait(time.Minute)
		s.agree(c, 0, omar, devi, chau)
	}
	want(t, "all below the minimum", places(omar.rankings(g).ThisYear.Wagers), "omar* (4), devi (4), chau (4)")
	c := s.play([]groups.View{g}, "", player{omar, 60}, player{devi, 80})
	s.wait(time.Minute)
	s.agree(c, 0, omar, devi)
	r := chau.rankings(g)
	want(t, "wagers", places(r.ThisYear.Wagers), "1. omar 0.41 (5), 2. devi 0.22 (5), chau* (4)")
	want(t, "all time", places(r.AllTime.Wagers), places(r.ThisYear.Wagers))
	if r.Year != 2027 || r.AllTime.Wagers.Minimum != 5 || r.AllTime.Predictions.Minimum != 10 {
		t.Errorf("%+v", r)
	}

	// Ten predictions with 70% and 80% score 0.18 and 0.08: less is better. omar and chau have the same
	predict := func(b *browser, n, yes int) {
		t.Helper()
		for range n {
			p := b.create(strings.Replace(rain, "[7000,3000]", fmt.Sprintf("[%d,%d]", yes*100, 10_000-yes*100), 1))
			b.share(p, g).claim(t)
			s.wait(time.Minute)
			b.setResult(p, 0)
		}
	}
	predict(omar, 10, 70)
	predict(devi, 9, 90)
	predict(chau, 10, 70)
	want(t, "9 are too few", places(devi.rankings(g).ThisYear.Predictions), "1. omar 0.18 (10), 1. chau 0.18 (10), devi* (9)")
	predict(devi, 1, 60) // (9 x 0.02 + 0.32)/10 = 0.05
	const all = "1. devi 0.05 (10), 2. omar 0.18 (10), 2. chau 0.18 (10)"
	want(t, "predictions", places(eveIn(s, g, omar, eve).rankings(g).ThisYear.Predictions), all+", eve* (0)")

	// Whoever leaves is not listed, but stays one of the others. Coming back brings the wagers back, and no predictions
	omar.removeMember(omar.getGroup(g), "eve").group(t)
	omar.removeMember(omar.getGroup(g), "devi").group(t)
	r = omar.rankings(g)
	want(t, "without devi", places(r.AllTime.Wagers), "1. omar* 0.41 (5), chau (4)")
	want(t, "without devi", places(r.AllTime.Predictions), "1. omar* 0.18 (10), 1. chau 0.18 (10)")
	eveIn(s, g, omar, devi)
	r = omar.rankings(g)
	want(t, "with devi", places(r.AllTime.Wagers), "1. omar* 0.41 (5), 2. devi 0.22 (5), chau (4)")
	want(t, "with devi", places(r.AllTime.Predictions), "1. omar* 0.18 (10), 1. chau 0.18 (10), devi (0)")

	// The next year, all begin anew
	s.wait(365 * day)
	omar.logIn("omar@example.org")
	r = omar.rankings(g)
	want(t, "the next year", places(r.ThisYear.Wagers), "omar* (0), chau (0), devi (0)")
	want(t, "all time", places(r.AllTime.Wagers), "1. omar* 0.41 (5), 2. devi 0.22 (5), chau (4)")
	if r.Year != 2028 {
		t.Errorf("year %d", r.Year)
	}
}

// eveIn lets somebody join.
func eveIn(s *site, g groups.View, omar, eve *browser) *browser {
	eve.send("POST", "/api/groups/join", omar.linkTo(g)).group(s.t)
	return eve
}

// The day of the result decides, not when somebody has said it.
func TestTheYearOfARanking(t *testing.T) {
	s := newSite(t)
	s.wait(-15*day + time.Hour) // 2026-12-31 09:00 UTC
	omar := s.user("omar")
	g := s.groupOf(omar)
	c := omar.create(rain)
	omar.share(c, g).claim(t)
	s.wait(2 * day)
	omar.send("PUT", "/api/claims/"+c.ID+"/result", fmt.Sprintf(`{"outcome":%d,"knownOn":"2026-12-31","knownAt":%d}`,
		c.Outcomes[0].ID, time.Date(2027, 1, 1, 0, 0, 0, 0, time.UTC).Unix())).claim(t)
	r := omar.rankings(g)
	want(t, "this year", places(r.ThisYear.Predictions), "omar* (0)")
	want(t, "all time", places(r.AllTime.Predictions), "omar* (1)")
}

// All that counts is in the list that every member sees.
func TestARankingCountsOnlyWhatTheGroupSees(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	g := s.groupOf(omar, devi)
	open := omar.create(rain)
	private := omar.create(rain)
	secret := s.play(nil, "", player{omar, 80}, player{devi, 60})
	omar.share(open, g).claim(t)
	// The log was shared before it became a wager, which the group does not see
	log := omar.create(rain)
	omar.share(log, g).claim(t)
	log = omar.offer(log, `{"stakes":"eur","own":{`+says(80)+`},"invitations":[`+byLink("Devi")+`]}`)
	devi.join(token(log, 0), says(60)).claim(t)
	s.wait(time.Hour)
	omar.setResult(open, 0)
	omar.setResult(private, 0)
	s.agree(secret, 0, omar, devi)
	s.agree(log, 0, omar, devi)
	r := devi.rankings(g)
	want(t, "wagers", places(r.AllTime.Wagers), "omar (0), devi* (0)")
	want(t, "predictions", places(r.AllTime.Predictions), "omar (2), devi* (0)")
	if ids := s.query(`SELECT claim_id FROM shares`); len(ids) != 2 || slices.Contains(ids, secret.ID) || slices.Contains(ids, private.ID) {
		t.Errorf("%v", ids)
	}
}
