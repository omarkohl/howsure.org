package claims

import (
	"cmp"
	"context"
	"slices"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// next is how many claims the start page gets whose day has not come yet.
const next = 3

// latest is how many other open claims it gets.
const latest = 5

// Tasks are what waits for a user.
type Tasks struct {
	// Invitations are those that the user has not answered yet, the oldest first.
	Invitations []Received `json:"invitations"`
	// Rounds are the wagers in which a round waits, the newest first, also those in which the user has answered. They
	// are in Results too if the day has come and the user has a bet in an earlier round.
	Rounds []Summary `json:"rounds"`
	// Proposals are the claims in which something waits for somebody's consent, the newest first. They are in none of
	// the lists below: first the others have to agree.
	Proposals []Summary `json:"proposals"`
	// Results are the open claims whose result is expected, the soonest first: those of today and before,
	// and the next few. Only the browser knows which day it is where the user is.
	Results []Summary `json:"results"`
	// Latest are the open claims for which the user entered numbers last, without those in Results.
	Latest []Summary `json:"latest"`
	// HasClaims tells a new account from one in which there is nothing to do.
	HasClaims bool `json:"hasClaims"`
}

func (c *Claims) Tasks(ctx context.Context, user int64) (tasks Tasks, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		predictions, wagers, err := listsOf(tx, user)
		if err != nil {
			return err
		}
		tasks, err = c.tasksOf(tx, user, predictions, wagers)
		return err
	})
	return tasks, err
}

func listsOf(tx *store.Tx, user int64) (predictions, wagers []Summary, err error) {
	if predictions, err = listOf(tx, user, false); err != nil {
		return nil, nil, err
	}
	wagers, err = listOf(tx, user, true)
	return predictions, wagers, err
}

func (c *Claims) tasksOf(tx *store.Tx, user int64, predictions, wagers []Summary) (tasks Tasks, err error) {
	if tasks.Invitations, err = c.openInvitationsTo(tx, user); err != nil {
		return tasks, err
	}
	lastDay := c.now().Add(farthestZone).UTC().Format(time.DateOnly) // where it is the next day already
	all := append(append([]Summary{}, predictions...), wagers...)    // [] and not null, if there is nothing
	tasks.HasClaims = len(all) > 0
	tasks.Proposals = slices.DeleteFunc(slices.Clone(all), func(s Summary) bool { return len(s.Proposals) == 0 })
	open := slices.DeleteFunc(all, func(s Summary) bool { return s.Result != nil || len(s.Proposals) > 0 })
	tasks.Rounds = slices.DeleteFunc(slices.Clone(open), func(s Summary) bool { return !s.Waiting })
	open = slices.DeleteFunc(open, func(s Summary) bool {
		return s.Waiting && (!s.hasBet || s.ExpectedOn == nil || *s.ExpectedOn > lastDay)
	})
	expected := slices.DeleteFunc(slices.Clone(open), func(s Summary) bool { return s.ExpectedOn == nil })
	slices.SortStableFunc(expected, func(a, b Summary) int { return strings.Compare(*a.ExpectedOn, *b.ExpectedOn) })
	due := 0
	for due < len(expected) && *expected[due].ExpectedOn <= lastDay {
		due++
	}
	tasks.Results = expected[:min(due+next, len(expected))]
	others := slices.DeleteFunc(open, func(s Summary) bool {
		return slices.ContainsFunc(tasks.Results, func(r Summary) bool { return r.ID == s.ID })
	})
	slices.SortStableFunc(others, func(a, b Summary) int { return cmp.Compare(b.UpdatedAt, a.UpdatedAt) })
	tasks.Latest = others[:min(latest, len(others))]
	return tasks, nil
}

// Offline is what the browser keeps for the time without a connection, also of claims that the user has
// not opened there.
type Offline struct {
	Open        []View    `json:"open"` // the claims without a result, or with a proposal
	Predictions []Summary `json:"predictions"`
	Wagers      []Summary `json:"wagers"`
	Tasks       Tasks     `json:"tasks"`
}

func (c *Claims) Offline(ctx context.Context, user int64) (Offline, error) {
	all := Offline{Open: []View{}}
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		if all.Predictions, all.Wagers, err = listsOf(tx, user); err != nil {
			return err
		}
		if all.Tasks, err = c.tasksOf(tx, user, all.Predictions, all.Wagers); err != nil {
			return err
		}
		for _, s := range slices.Concat(all.Predictions, all.Wagers) {
			if s.Result != nil && len(s.Proposals) == 0 {
				continue
			}
			found, may, err := c.load(tx, user, s.ID)
			if err != nil {
				return err
			}
			all.Open = append(all.Open, found.view(user, may, c.now()))
		}
		return nil
	})
	return all, err
}
