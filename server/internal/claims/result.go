package claims

import (
	"cmp"
	"context"
	"errors"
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

// NewResult is what the user says. KnownAt is the end of the day KnownOn where the user is, or a moment
// in it. It can be missing if that day was not over when the user said it.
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
		if said := r.madeAt(now); !said.IsZero() {
			now = said
		}
		if now.After(end.Add(farthestZone)) {
			return time.Time{}, invalid("The day of the result is over, but its end is missing.")
		}
		return now, nil
	}
	known := time.Unix(*r.KnownAt, 0)
	switch {
	case known.After(now) && known.Before(end):
		return now, nil // a clock that is wrong
	case known.After(now):
		return time.Time{}, invalid("The day of the result is in the future.")
	case known.Before(day.Add(-farthestZone)) || known.After(end.Add(farthestZone)):
		return time.Time{}, invalid("The day of the result and its end do not fit together.")
	}
	return known, nil
}

func (c *Claims) SetResult(ctx context.Context, viewer int64, id string, r NewResult) (View, error) {
	return c.update(ctx, viewer, id, r.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		if !may.SetResult {
			return found.whyNot(viewer)
		}
		result, err := found.check(r, c.now())
		if err != nil {
			return err
		}
		return c.setResult(tx, found, result, true)
	})
}

// check returns the result if it can be one of this claim.
func (c claim) check(r NewResult, now time.Time) (store.Result, error) {
	known, err := r.knownAt(now)
	if err != nil {
		return store.Result{}, err
	}
	if !r.Outcome.Given || r.Outcome.Value != 0 && c.position(r.Outcome.Value) < 0 {
		return store.Result{}, invalid("This outcome does not belong to the claim.")
	}
	return store.Result{
		OutcomeID: r.Outcome.Value, KnownOn: r.KnownOn, KnownAt: known, SetAt: now, MadeAt: r.madeAt(now),
	}, nil
}

func (c *Claims) ClearResult(ctx context.Context, viewer int64, id string) (View, error) {
	return c.update(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim, may Rights) error {
		if !may.SetResult {
			return found.whyNot(viewer)
		}
		if err := errors.Join(tx.ClearResult(id), tx.SkipReminders(id, c.now())); err != nil {
			return err
		}
		if err := endProposals(tx, found); err != nil { // of somebody who has deleted the account
			return err
		}
		for _, r := range found.rounds {
			if err := tx.SetCounts(r.ID, true); err != nil {
				return err
			}
		}
		found.Result = nil
		return settle(tx, found, -1)
	})
}

// position is -1 for "no valid result".
func (c claim) position(outcome int64) int {
	return slices.IndexFunc(c.outcomes, func(o store.Outcome) bool { return o.ID == outcome })
}

// score is the personal Brier score of a user for this claim, or nil if there is none.
func (c claim) score(user int64) *float64 {
	if c.Result == nil || c.Result.OutcomeID == 0 || c.participantOf(user).LogMovedTo != "" {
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
	user    int64
	entries []scoring.Entry // none if they count in a copy
	outcome int             // the position of the one that happened
	knownOn string
	known   int64 // since when
}

// score is false if the result was known before the first entry.
func (h claimHistory) score() (float64, bool) {
	return scoring.TimeWeightedBrier(h.entries, h.outcome, h.known)
}

func historiesOf(tx *store.Tx, user int64) ([]claimHistory, error) {
	entries, err := tx.ResolvedEntriesOf(user)
	return historiesFrom(entries), err
}

func historiesFrom(entries []store.ResolvedEntry) (histories []claimHistory) {
	for _, e := range entries { // those of one log are together
		if n := len(histories); n == 0 || histories[n-1].claim != e.ClaimID || histories[n-1].user != e.UserID {
			histories = append(histories, claimHistory{
				claim: e.ClaimID, user: e.UserID, outcome: e.Outcome, knownOn: e.KnownOn, known: e.KnownAt.Unix(),
			})
		}
		last := &histories[len(histories)-1]
		if !e.HasMoved {
			last.entries = append(last.entries, history(e.Entry))
		}
	}
	return histories
}

// Stats are the finished claims of a user with a valid result, those whose result was known first come
// first. The browser makes the statistics from them, so that it can filter them, also without a connection.
type Stats struct {
	Claims []Finished `json:"claims"`
}

type Finished struct {
	ID      string  `json:"id"`
	Text    string  `json:"text"`
	Outcome int     `json:"outcome"` // the position of the one that happened
	KnownOn string  `json:"knownOn"`
	KnownAt int64   `json:"knownAt"`
	Stakes  *string `json:"stakes"` // null: not a wager
	Payout  *int64  `json:"payout"`
	// Score is null if the result was known before the first number, or if the log counts in a copy.
	Score *float64 `json:"score"`
	// Numbers are those of the user, in the order of time.
	Numbers []Said `json:"numbers"`
	Duels   []Duel `json:"duels"`
}

// Duel compares the numbers of the bet with those of one of the others.
type Duel struct {
	Name     string  `json:"name"`
	Username *string `json:"username"` // null: a guest
	Lead     float64 `json:"lead"`     // of the Brier score of the user; below 0, the other one was closer
}

// Said is what the user thought from one second on.
type Said struct {
	From          int64   `json:"from"`
	Probabilities []int64 `json:"probabilities"`
}

func (c *Claims) Stats(ctx context.Context, user int64) (Stats, error) {
	stats := Stats{Claims: []Finished{}}
	err := c.store.Read(ctx, func(tx *store.Tx) error {
		predictions, wagers, err := c.listsOf(tx, user)
		if err != nil {
			return err
		}
		histories, err := historiesOf(tx, user)
		if err != nil {
			return err
		}
		found, err := tx.DuelsOf(user)
		if err != nil {
			return err
		}
		duels := map[string][]Duel{}
		for _, d := range found {
			duels[d.ClaimID] = append(duels[d.ClaimID],
				Duel{Name: d.Name, Username: orNull(d.Username), Lead: float64(d.Lead) / (certain * certain)})
		}
		byClaim := map[string]claimHistory{}
		for _, h := range histories {
			byClaim[h.claim] = h
		}
		for _, s := range slices.Concat(predictions, wagers) {
			h, ok := byClaim[s.ID]
			if !ok {
				continue // open, or without a valid result
			}
			numbers := []Said{}
			for _, e := range h.entries {
				numbers = append(numbers, Said{e.From, e.Probabilities})
			}
			stats.Claims = append(stats.Claims, Finished{
				ID: s.ID, Text: s.Text, Outcome: h.outcome, KnownOn: s.Result.KnownOn, KnownAt: h.known,
				Stakes: s.Stakes, Payout: s.Payout, Score: s.Score, Numbers: numbers,
				Duels: append([]Duel{}, duels[s.ID]...), // never null
			})
		}
		slices.SortStableFunc(stats.Claims, func(a, b Finished) int { return cmp.Compare(a.KnownAt, b.KnownAt) })
		return nil
	})
	return stats, err
}
