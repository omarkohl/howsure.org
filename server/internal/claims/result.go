package claims

import (
	"context"
	"errors"
	"math"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/scoring"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Result is what happened, and since when it was known.
type Result struct {
	Outcome *int64 `json:"outcome"` // null: no valid result
	KnownOn string `json:"knownOn"`
	KnownAt int64  `json:"knownAt"`
	SetAt   int64  `json:"setAt"`
	MadeAt  *int64 `json:"madeAt"` // null: at once
}

func viewOf(r *store.Result) *Result {
	if r == nil {
		return nil
	}
	view := Result{KnownOn: r.KnownOn, KnownAt: r.KnownAt.Unix(), SetAt: r.SetAt.Unix(), MadeAt: secondsOf(r.MadeAt)}
	if r.OutcomeID != 0 {
		view.Outcome = &r.OutcomeID
	}
	return &view
}

// NewResult is what the user says. KnownAt is the end of the day KnownOn where the user is, or missing
// if that day was not over when the user said it.
type NewResult struct {
	Stamp
	Outcome Nullable[int64] `json:"outcome"` // null: no valid result
	KnownOn string          `json:"knownOn"`
	KnownAt *int64          `json:"knownAt"`
}

// farthestZone is how far the clocks are from UTC, at most: 14 hours ahead, 12 behind.
const farthestZone = 14 * time.Hour

// knownAt returns the moment until which numbers count. Only the browser knows the time zone, so the
// day and the moment are compared as well as one can without it.
func (r NewResult) knownAt(now time.Time) (time.Time, error) {
	day, err := time.Parse(time.DateOnly, r.KnownOn)
	if err != nil {
		return time.Time{}, invalid("The day of the result is not a date.")
	}
	if now.Before(day.Add(-farthestZone)) {
		return time.Time{}, invalid("The day of the result is in the future.")
	}
	end := day.AddDate(0, 0, 1)
	if r.KnownAt == nil {
		now = now.Add(-time.Duration(r.Seconds) * time.Second) // when the user said it
		if now.After(end.Add(farthestZone)) {
			return time.Time{}, invalid("The day of the result is over, but its end is missing.")
		}
		return now, nil
	}
	known := time.Unix(*r.KnownAt, 0)
	switch {
	case known.After(now):
		return time.Time{}, invalid("The day of the result is in the future.")
	case known.Sub(end).Abs() > farthestZone:
		return time.Time{}, invalid("The day of the result and its end do not fit together.")
	}
	return known, nil
}

func (c *Claims) SetResult(ctx context.Context, viewer int64, id string, r NewResult) (View, error) {
	return c.update(ctx, viewer, id, r.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		if !may.SetResult {
			return ErrNotAllowed
		}
		now := c.now()
		known, err := r.knownAt(now)
		if err != nil {
			return err
		}
		outcome := r.Outcome.Value
		position := found.position(outcome)
		if !r.Outcome.Given || outcome != 0 && position < 0 {
			return invalid("This outcome does not belong to the claim.")
		}
		if err := tx.SetResult(id, store.Result{
			OutcomeID: outcome, KnownOn: r.KnownOn, KnownAt: known, SetAt: now, MadeAt: r.madeAt(now),
		}); err != nil {
			return err
		}
		return settle(tx, found, position)
	})
}

func (c *Claims) ClearResult(ctx context.Context, viewer int64, id string) (View, error) {
	return c.update(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim, may Rights) error {
		if !may.SetResult {
			return ErrNotAllowed
		}
		if err := errors.Join(tx.ClearResult(id), tx.SkipReminders(id, c.now())); err != nil {
			return err
		}
		return settle(tx, found, -1)
	})
}

// position is -1 for "no valid result".
func (c claim) position(outcome int64) int {
	return slices.IndexFunc(c.outcomes, func(o store.Outcome) bool { return o.ID == outcome })
}

// score is the personal Brier score of a user for this claim, or nil if there is none.
func (c claim) score(user int64) *float64 {
	if c.Result == nil || c.Result.OutcomeID == 0 {
		return nil
	}
	var own []scoring.Entry
	for _, e := range c.entries {
		if e.ParticipantID == c.participant(user) {
			own = append(own, history(e))
		}
	}
	score, ok := scoring.TimeWeightedBrier(own, c.position(c.Result.OutcomeID), c.Result.KnownAt.Unix())
	if !ok {
		return nil
	}
	return &score
}

func history(e store.Entry) scoring.Entry {
	return scoring.Entry{From: e.CountsFrom().Unix(), Probabilities: e.Probabilities}
}

// claimHistory is all that a user thought about a claim with a valid result.
type claimHistory struct {
	claim   string
	entries []scoring.Entry
	outcome int   // the position of the one that happened
	known   int64 // since when
}

// score is false if the result was known before the first entry.
func (h claimHistory) score() (float64, bool) {
	return scoring.TimeWeightedBrier(h.entries, h.outcome, h.known)
}

func historiesOf(tx *store.Tx, user int64) (histories []claimHistory, err error) {
	entries, err := tx.ResolvedEntriesOf(user)
	for _, e := range entries { // those for one claim are together
		if n := len(histories); n == 0 || histories[n-1].claim != e.ClaimID {
			histories = append(histories, claimHistory{claim: e.ClaimID, outcome: e.Outcome, known: e.KnownAt.Unix()})
		}
		last := &histories[len(histories)-1]
		last.entries = append(last.entries, history(e.Entry))
	}
	return histories, err
}

const (
	neededClaims  = 10 // with a score, before it says anything
	neededInGroup = 3  // claims in a group of the calibration
)

// Stats tell how good the predictions of a user are.
type Stats struct {
	Claims      int                `json:"claims"` // with a score
	Needed      int                `json:"needed"` // claims, for the rest to appear
	Score       *float64           `json:"score"`
	Guess       *float64           `json:"guess"` // the score of a blind guess for the same claims
	Calibration []CalibrationGroup `json:"calibration"`
}

// CalibrationGroup is about the probabilities from From to To, all in hundredths of a percent.
type CalibrationGroup struct {
	From     int64 `json:"from"`
	To       int64 `json:"to"`
	Said     int64 `json:"said"`     // on average
	Happened int64 `json:"happened"` // so often
	Claims   int   `json:"claims"`
}

func (c *Claims) Stats(ctx context.Context, user int64) (Stats, error) {
	var histories []claimHistory
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		histories, err = historiesOf(tx, user)
		return err
	})
	if err != nil {
		return Stats{}, err
	}
	stats := Stats{Needed: neededClaims, Calibration: []CalibrationGroup{}}
	var sum, guesses float64
	var calibration scoring.Calibration
	for _, h := range histories {
		if score, ok := h.score(); ok {
			stats.Claims++
			sum += score
			guesses += scoring.BlindGuess(len(h.entries[0].Probabilities))
			calibration.Add(h.entries, h.outcome, h.known)
		}
	}
	if stats.Claims < neededClaims {
		return stats, nil
	}
	average, guess := sum/float64(stats.Claims), guesses/float64(stats.Claims)
	stats.Score, stats.Guess = &average, &guess
	for i, group := range calibration {
		if group.Claims < neededInGroup {
			continue
		}
		stats.Calibration = append(stats.Calibration, CalibrationGroup{
			From:     int64(i) * 1000,
			To:       int64(i+1) * 1000,
			Said:     int64(math.Round(group.Said / group.Weight * certain)),
			Happened: int64(math.Round(group.Happened / group.Weight * certain)),
			Claims:   group.Claims,
		})
	}
	return stats, nil
}
