package groups

import (
	"cmp"
	"context"
	"slices"
	"strconv"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/scoring"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// With fewer, a score says more about luck.
const (
	minWagers      = 5
	minPredictions = 10
)

// Rankings compare the members. They have nothing that a member cannot work out from what the group sees.
type Rankings struct {
	Year     int    `json:"year"` // the present one, in UTC
	ThisYear Tables `json:"thisYear"`
	AllTime  Tables `json:"allTime"`
}

type Tables struct {
	Wagers      Table `json:"wagers"`      // more is better
	Predictions Table `json:"predictions"` // less is better
}

type Table struct {
	Minimum int     `json:"minimum"`
	Places  []Place `json:"places"` // of all members, those with a rank first
}

type Place struct {
	Member int64 `json:"member"`
	claims.Person
	You   bool     `json:"you"`
	Count int      `json:"count"` // how many wagers or predictions count
	Rank  *int     `json:"rank"`  // null below the minimum, as the score
	Score *float64 `json:"score"` // in hundredths, as it is shown
}

func (g *Groups) Rankings(ctx context.Context, user int64, id string) (r Rankings, err error) {
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		found, _, err := readAs(tx, user, id)
		if err != nil {
			return err
		}
		wagers, err := claims.WagerScores(tx, id)
		if err != nil {
			return err
		}
		predictions, err := claims.PredictionScores(tx, id)
		if err != nil {
			return err
		}
		r.Year = g.now().UTC().Year()
		inYear := func(all []claims.Score) (list []claims.Score) {
			for _, s := range all {
				if strings.HasPrefix(s.KnownOn, strconv.Itoa(r.Year)+"-") {
					list = append(list, s)
				}
			}
			return list
		}
		tables := func(wagers, predictions []claims.Score) Tables {
			return Tables{found.rank(user, wagers, minWagers, true), found.rank(user, predictions, minPredictions, false)}
		}
		r.ThisYear, r.AllTime = tables(inYear(wagers), inYear(predictions)), tables(wagers, predictions)
		return nil
	})
	return r, err
}

func (g group) rank(user int64, all []claims.Score, minimum int, moreIsBetter bool) Table {
	values := map[int64][]float64{}
	for _, s := range all {
		values[s.User] = append(values[s.User], s.Value)
	}
	table := Table{minimum, []Place{}}
	var scores []float64
	for _, m := range g.members {
		p := Place{Member: m.ID, Person: claims.PersonOf(m.Known), You: m.UserID == user, Count: len(values[m.UserID])}
		if p.Count >= minimum {
			score := scoring.AsShown(scoring.Average(values[m.UserID]))
			p.Score = &score
			scores = append(scores, score)
		}
		table.Places = append(table.Places, p)
	}
	ranks := scoring.Ranks(scores, moreIsBetter)
	for i := range table.Places {
		if table.Places[i].Score != nil {
			table.Places[i].Rank = &ranks[0]
			ranks = ranks[1:]
		}
	}
	// The members are in the order of joining, which stays where nothing else decides
	slices.SortStableFunc(table.Places, func(a, b Place) int {
		switch {
		case a.Rank != nil && b.Rank != nil:
			return cmp.Compare(*a.Rank, *b.Rank)
		case a.Rank != nil:
			return -1
		case b.Rank != nil:
			return 1
		}
		return cmp.Compare(b.Count, a.Count)
	})
	return table
}
