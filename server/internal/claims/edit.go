package claims

import (
	"context"
	"encoding/json"
	"slices"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Change holds what is to be different; the rest stays as it is.
type Change struct {
	Stamp
	Text       *string          `json:"text"`
	Details    *string          `json:"details"`
	ExpectedOn Nullable[string] `json:"expectedOn"`
	// Outcomes are all outcomes after the change: kept ones with their id, in the same order as
	// before, then new ones without.
	Outcomes []OutcomeChange `json:"outcomes"`
	// Entry replaces the only entry, if outcomes were added or removed.
	Entry *Numbers `json:"entry"`
}

type OutcomeChange struct {
	ID    int64  `json:"id"`
	Label string `json:"label"`
}

// Nullable tells null, which leaves the value empty, from a field that was left out.
type Nullable[T any] struct {
	Given bool
	Value T
}

func (n *Nullable[T]) UnmarshalJSON(b []byte) error {
	n.Given = true
	return json.Unmarshal(b, &n.Value)
}

func (c *Claims) Update(ctx context.Context, viewer int64, id string, change Change) (View, error) {
	return c.update(ctx, viewer, id, change.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		if !may.Edit {
			return ErrNotAllowed
		}
		before := found.terms()
		if change.Text != nil {
			found.Text = *change.Text
		}
		if change.Details != nil {
			found.Details = *change.Details
		}
		otherDay := change.ExpectedOn.Given && change.ExpectedOn.Value != found.ExpectedOn
		if otherDay {
			found.ExpectedOn = change.ExpectedOn.Value
		}
		if !may.ChangeText && found.terms() != before {
			return ErrNeedsOthers
		}
		if err := checkClaim(found.Claim); err != nil {
			return err
		}
		found.EditedAt = c.now()
		found.EditedMadeAt = change.madeAt(found.EditedAt)
		if err := tx.UpdateClaim(found.Claim); err != nil {
			return err
		}
		if otherDay {
			if err := tx.SkipReminders(id, c.now()); err != nil {
				return err
			}
		}
		return c.updateOutcomes(tx, viewer, found, may, change)
	})
}

func (c *Claims) updateOutcomes(tx *store.Tx, viewer int64, found claim, may Rights, change Change) error {
	if change.Outcomes == nil {
		if change.Entry != nil {
			return invalid("New numbers belong into a new entry.")
		}
		return nil
	}
	kept, err := keptOutcomes(found.outcomes, change.Outcomes)
	if err != nil {
		return err
	}
	otherSet := kept < len(change.Outcomes) || kept < len(found.outcomes)
	switch {
	case otherSet && found.Result != nil:
		return ErrHasResult
	case otherSet && !may.ChangeOutcomes:
		return ErrOutcomesFixed
	case otherSet && change.Entry == nil:
		return invalid("Other outcomes need new numbers.")
	case !otherSet && change.Entry != nil:
		return invalid("New numbers belong into a new entry.")
	case !may.ChangeText && slices.ContainsFunc(change.Outcomes, func(o OutcomeChange) bool {
		return !slices.Contains(found.outcomes, store.Outcome(o))
	}):
		return ErrNeedsOthers
	}
	var labels []string
	for _, o := range change.Outcomes {
		labels = append(labels, o.Label)
	}
	if err := checkLabels(labels); err != nil {
		return err
	}

	for _, o := range found.outcomes {
		if !slices.ContainsFunc(change.Outcomes, func(n OutcomeChange) bool { return n.ID == o.ID }) {
			if err := tx.DeleteOutcome(o.ID); err != nil {
				return err
			}
		}
	}
	var outcomes []store.Outcome
	for i, o := range change.Outcomes {
		id := o.ID
		if id == 0 {
			id, err = tx.AddOutcome(found.ID, i, o.Label)
		} else {
			err = tx.UpdateOutcome(id, i, o.Label) // only moves to a place that is free already
		}
		if err != nil {
			return err
		}
		outcomes = append(outcomes, store.Outcome{ID: id, Label: o.Label})
	}
	if !otherSet {
		return nil
	}
	// The new numbers count from when the user made them: an entry is never changed
	if err := checkNumbers(*change.Entry, len(outcomes)); err != nil {
		return err
	}
	if err := c.deleteEntry(tx, found, found.entries[0]); err != nil {
		return err
	}
	return c.addEntry(tx, found.participant(viewer), *change.Entry, change.madeAt(c.now()), outcomes)
}

// keptOutcomes counts the outcomes that stay. They must come first and in the same order as before.
func keptOutcomes(before []store.Outcome, after []OutcomeChange) (kept int, err error) {
	next := 0
	for _, o := range after {
		if o.ID == 0 {
			continue
		}
		at := slices.IndexFunc(before[next:], func(b store.Outcome) bool { return b.ID == o.ID })
		if at < 0 || after[kept].ID != o.ID {
			return 0, invalid("Outcomes that stay keep their order, new ones come after them.")
		}
		next += at + 1
		kept++
	}
	return kept, nil
}
