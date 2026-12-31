package claims

import (
	"context"
	"errors"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Wager is one that was made in the calculator of the browser: everything at once.
type Wager struct {
	Key
	Waited
	Dated               // of all numbers
	Text       string   `json:"text"`
	Details    string   `json:"details"`
	ExpectedOn *string  `json:"expectedOn"`
	Outcomes   []string `json:"outcomes"`
	Stakes     string   `json:"stakes"`
	// In the order of the calculator, which decides who gets the rest of a payout
	Participants []Better       `json:"participants"`
	Result       *DecidedBefore `json:"result"`
}

// Better is the user if there is no name. Without such a one, the user only writes down what others bet, and decides about
// the result.
type Better struct {
	Name *string `json:"name"`
	Bet
}

// DecidedBefore is a result that was known before the wager was saved.
type DecidedBefore struct {
	Outcome int    `json:"outcome"` // its position in the list
	KnownOn string `json:"knownOn"`
	KnownAt *int64 `json:"knownAt"` // as in NewResult
}

// newRound is the same without the order, for the checks.
func (w Wager) newRound() (NewRound, error) {
	round := NewRound{Stakes: w.Stakes}
	users := 0
	for _, p := range w.Participants {
		if p.Name == nil {
			round.Own = p.Bet
			users++
		} else {
			round.Guests = append(round.Guests, Guest{Name: *p.Name, Bet: p.Bet})
		}
	}
	if users > 1 {
		return round, invalid("Only one of the people is you.")
	}
	round.onlyRecorded = users == 0
	return round, nil
}

// CreateWager saves all of it or nothing. A result that comes along counts for the bet in any case. The user gets a score
// for it only if they say that the numbers are older: otherwise, everything happens at the same moment.
func (c *Claims) CreateWager(ctx context.Context, user store.User, w Wager) (View, error) {
	now := c.now()
	c = &Claims{c.store, func() time.Time { return now }}
	created := store.Claim{ID: w.claimID(user.ID), OwnerID: user.ID, Text: w.Text, Details: w.Details, CreatedAt: now}
	if w.ExpectedOn != nil {
		created.ExpectedOn = *w.ExpectedOn
	}
	if err := errors.Join(w.Waited.check(), w.Dated.check(now), checkClaim(created)); err != nil {
		return View{}, err
	}
	if err := checkLabels(w.Outcomes); err != nil {
		return View{}, err
	}
	checked, err := w.newRound()
	if err != nil {
		return View{}, err
	}
	if err := checkRound(checked, len(w.Outcomes), user.Username); err != nil {
		return View{}, err
	}
	result := store.Result{SetAt: now, MadeAt: w.Waited.madeAt(now)}
	if w.Result != nil {
		result.KnownOn = w.Result.KnownOn
		if result.KnownAt, err = (NewResult{Stamp: Stamp{Waited: w.Waited}, KnownOn: w.Result.KnownOn, KnownAt: w.Result.KnownAt}).knownAt(now); err != nil {
			return View{}, err
		}
		if w.Result.Outcome < 0 || w.Result.Outcome >= len(w.Outcomes) {
			return View{}, invalid("This outcome does not belong to the claim.")
		}
	}

	return c.createOnce(ctx, user.ID, created.ID, func(tx *store.Tx) error {
		outcomes, err := addClaim(tx, created, w.Outcomes)
		if err != nil {
			return err
		}
		if err := tx.SetStakes(created.ID, w.Stakes); err != nil {
			return err
		}
		made := w.Dated.madeAt(w.Waited, now)
		round, err := tx.AddRound(created.ID, now, startOf(made, now))
		if err != nil {
			return err
		}
		if checked.onlyRecorded {
			if _, err := tx.AddParticipant(created.ID, user.ID, 0); err != nil {
				return err
			}
		}
		guests := checked.Guests
		for _, p := range w.Participants {
			var participant int64
			if p.Name == nil {
				participant, err = tx.AddParticipant(created.ID, user.ID, 0)
			} else {
				participant, err = tx.AddGuest(created.ID, guests[0].Name)
				guests = guests[1:]
			}
			if err != nil {
				return err
			}
			if err := c.addBet(tx, round, participant, p.Bet, made, outcomes); err != nil {
				return err
			}
		}
		if w.Result == nil {
			return nil
		}
		result.OutcomeID = outcomes[w.Result.Outcome].ID
		if err := tx.SetResult(created.ID, result); err != nil {
			return err
		}
		saved, _, err := c.load(tx, user.ID, created.ID)
		if err != nil {
			return err
		}
		return settle(tx, saved, w.Result.Outcome)
	})
}
