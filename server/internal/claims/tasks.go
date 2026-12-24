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
	// Results are the open claims whose result is expected, the soonest first: those of today and before,
	// and the next few. Only the browser knows which day it is where the user is.
	Results []Summary `json:"results"`
	// Latest are the open claims for which the user entered numbers last, without those in Results.
	Latest []Summary `json:"latest"`
	// HasClaims tells a new account from one in which there is nothing to do.
	HasClaims bool `json:"hasClaims"`
}

func (c *Claims) Tasks(ctx context.Context, user int64) (tasks Tasks, err error) {
	lastDay := c.now().Add(farthestZone).UTC().Format(time.DateOnly) // where it is the next day already
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		predictions, err := listOf(tx, user, false)
		if err != nil {
			return err
		}
		wagers, err := listOf(tx, user, true)
		if err != nil {
			return err
		}
		open := slices.DeleteFunc(append(predictions, wagers...), func(s Summary) bool { return s.Result != nil })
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
		tasks.HasClaims, err = tx.HasClaims(user)
		return err
	})
	return tasks, err
}
