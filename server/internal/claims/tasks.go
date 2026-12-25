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
	// Rounds are the wagers in which a round waits, the newest first, also those in which the user has answered. If the
	// day has come and the round does not wait for the user, who has a bet in an earlier one, they are in Results.
	Rounds []Summary `json:"rounds"`
	// Proposals are the claims in which something waits for somebody's consent, the newest first. If the user has agreed
	// to something else than a result and can do something else in the claim, it is there.
	Proposals []Summary `json:"proposals"`
	// Results are the open claims whose result is expected, the soonest first: those of today and before,
	// and the next few. Only the browser knows which day it is where the user is.
	Results []Summary `json:"results"`
	// Latest are the open claims for which the user entered numbers last, without those in Results.
	Latest []Summary `json:"latest"`
	// Payments are those that nobody has marked as received.
	Payments Unpaid `json:"payments"`
	// HasClaims tells a new account from one in which there is nothing to do.
	HasClaims bool `json:"hasClaims"`
}

func (c *Claims) Tasks(ctx context.Context, user int64) (tasks Tasks, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		predictions, wagers, err := c.listsOf(tx, user)
		if err != nil {
			return err
		}
		tasks, err = c.tasksOf(tx, user, predictions, wagers)
		return err
	})
	return tasks, err
}

func (c *Claims) listsOf(tx *store.Tx, user int64) (predictions, wagers []Summary, err error) {
	if predictions, err = c.listOf(tx, user, false); err != nil {
		return nil, nil, err
	}
	wagers, err = c.listOf(tx, user, true)
	return predictions, wagers, err
}

func (c *Claims) tasksOf(tx *store.Tx, user int64, predictions, wagers []Summary) (tasks Tasks, err error) {
	if tasks.Invitations, err = c.openInvitationsTo(tx, user); err != nil {
		return tasks, err
	}
	payments, err := paymentsOf(tx, user)
	if err != nil {
		return tasks, err
	}
	tasks.Payments = unpaid(payments)
	lastDay := c.now().Add(farthestZone).UTC().Format(time.DateOnly) // where it is the next day already
	all := append(append([]Summary{}, predictions...), wagers...)    // [] and not null, if there is nothing
	tasks.HasClaims = len(all) > 0
	tasks.Proposals, tasks.Rounds = []Summary{}, []Summary{}
	expected, others := []Summary{}, []Summary{}
	for _, s := range all { // each claim in one place only: where the user can do something, or else where it waits
		due := s.ExpectedOn != nil && *s.ExpectedOn <= lastDay && s.Result == nil && (!s.Waiting || s.HasBet)
		hasMore := s.Asked || due
		switch {
		case s.Left:
			// Only what needs their vote
			if slices.ContainsFunc(s.Proposals, func(p store.OpenProposal) bool { return !p.Voted }) {
				tasks.Proposals = append(tasks.Proposals, s)
			}
		case slices.ContainsFunc(s.Proposals, func(p store.OpenProposal) bool {
			return p.Kind == store.ResultProposal || !p.Voted || !hasMore
		}):
			tasks.Proposals = append(tasks.Proposals, s)
		case s.Result != nil:
		case s.Waiting && (s.Asked || !due):
			tasks.Rounds = append(tasks.Rounds, s)
		case s.ExpectedOn != nil:
			expected = append(expected, s)
		default:
			others = append(others, s)
		}
	}
	slices.SortStableFunc(expected, func(a, b Summary) int { return strings.Compare(*a.ExpectedOn, *b.ExpectedOn) })
	due := 0
	for due < len(expected) && *expected[due].ExpectedOn <= lastDay {
		due++
	}
	tasks.Results = expected[:min(due+next, len(expected))]
	others = append(others, expected[len(tasks.Results):]...)
	slices.SortStableFunc(others, func(a, b Summary) int { return cmp.Compare(b.UpdatedAt, a.UpdatedAt) })
	tasks.Latest = others[:min(latest, len(others))]
	return tasks, nil
}

// Offline is what the browser keeps for the time without a connection, also of claims that the user has
// not opened there.
type Offline struct {
	Open        []View       `json:"open"` // the claims without a result, or with a proposal
	Predictions []Summary    `json:"predictions"`
	Wagers      []Summary    `json:"wagers"`
	Tasks       Tasks        `json:"tasks"`
	Payments    OpenPayments `json:"payments"`
	// InGroups are the ids of all claims of which a group of the user sees something. The browser deletes its copies of others.
	InGroups []string `json:"inGroups"`
}

func (c *Claims) Offline(ctx context.Context, user int64) (Offline, error) {
	all := Offline{Open: []View{}}
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		if all.Predictions, all.Wagers, err = c.listsOf(tx, user); err != nil {
			return err
		}
		if all.Tasks, err = c.tasksOf(tx, user, all.Predictions, all.Wagers); err != nil {
			return err
		}
		if all.Payments, err = paymentsOf(tx, user); err != nil {
			return err
		}
		if all.InGroups, err = tx.ClaimsInGroupsOf(user); err != nil {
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
