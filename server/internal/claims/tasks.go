package claims

import (
	"context"
	"slices"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// next is how many claims the start page gets whose day has not come yet.
const next = 3

// Tasks are what waits for a user.
type Tasks struct {
	// Results are the open claims whose result is expected, the soonest first: those of today and before,
	// and the next few. Only the browser knows which day it is where the user is.
	Results []Summary `json:"results"`
	// HasClaims tells a new account from one in which there is nothing to do.
	HasClaims bool `json:"hasClaims"`
}

func (c *Claims) Tasks(ctx context.Context, user int64) (tasks Tasks, err error) {
	latest := c.now().Add(farthestZone).UTC().Format(time.DateOnly) // where it is the next day already
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		predictions, err := listOf(tx, user, false, false)
		if err != nil {
			return err
		}
		wagers, err := listOf(tx, user, true, false)
		if err != nil {
			return err
		}
		expected := slices.DeleteFunc(append(predictions, wagers...), func(s Summary) bool { return s.ExpectedOn == nil })
		slices.SortStableFunc(expected, func(a, b Summary) int { return strings.Compare(*a.ExpectedOn, *b.ExpectedOn) })
		due := 0
		for due < len(expected) && *expected[due].ExpectedOn <= latest {
			due++
		}
		tasks.Results = expected[:min(due+next, len(expected))]
		tasks.HasClaims, err = tx.HasClaims(user)
		return err
	})
	return tasks, err
}
