package claims

import (
	"context"
	"errors"
	"slices"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Copy makes a private claim of one in which others take part, and returns its id. The log of the user goes on there:
// private entries move, and those of the rounds that have started are copied. The rounds stay binding here, but only the
// copy counts for the score of the user. Groups that see the log see it there. A second request with the same key gets the same copy.
func (c *Claims) Copy(ctx context.Context, viewer int64, id string, k Key) (copied string, err error) {
	copied = k.claimID(viewer)
	err = c.store.Write(ctx, func(tx *store.Tx) error {
		if _, _, err := c.load(tx, viewer, copied); !errors.Is(err, ErrNotFound) {
			return err
		}
		found, may, err := c.load(tx, viewer, id)
		switch {
		case err != nil:
			return err
		case found.participantOf(viewer).LogMovedTo != "":
			return ErrLogMoved
		case found.Result != nil:
			return ErrHasResult // the score would be gone until the copy has one too
		case !may.Copy:
			return ErrNotAllowed
		}
		outcomes, err := addClaim(tx, store.Claim{
			ID: copied, OwnerID: viewer, Text: found.Text, Details: found.Details, ExpectedOn: found.ExpectedOn, CreatedAt: c.now(),
		}, labelsOf(found.outcomes))
		if err != nil {
			return err
		}
		participant, err := tx.AddParticipant(copied, viewer, 0)
		if err != nil {
			return err
		}
		for _, e := range found.entriesOf(found.participant(viewer)) {
			if round := found.waiting(); round != nil && round.ID == e.RoundID {
				continue // follow sends it, once the round has started or is over
			}
			if err := passOn(tx, e, id, copied, participant, outcomes); err != nil {
				return err
			}
		}
		return errors.Join(
			tx.MoveLog(found.participant(viewer), copied),
			tx.MoveShares(found.participant(viewer), copied, participant),
			tx.SkipReminders(copied, c.now()))
	})
	return copied, err
}

func (c claim) entriesOf(participant int64) []store.Entry {
	return slices.DeleteFunc(slices.Clone(c.entries), func(e store.Entry) bool { return e.ParticipantID != participant })
}

// passOn puts an entry into the log of another claim, with its times. It is not here any more then, unless it is part of
// a bet.
func passOn(tx *store.Tx, e store.Entry, from, to string, participant int64, outcomes []store.Outcome) error {
	if e.RoundID == 0 {
		if err := tx.DeleteEntry(e.ID); err != nil {
			return err
		}
	}
	if e.EnteredIn == "" {
		e.EnteredIn = from
	}
	if e.EnteredIn == to {
		e.EnteredIn = "" // back again
	}
	if e.EnteredAs == 0 {
		e.EnteredAs = e.ID
	}
	e.ParticipantID, e.RoundID = participant, 0
	return tx.AddEntry(e, outcomes)
}

// follow sends on what is new in a log that goes on elsewhere: the numbers of a round that has started just now, or
// those that have become private as a round is over. It must follow both. A copy with a result or with other names of the
// outcomes gets nothing: there, the numbers would change a score that is final, or could mean something else.
func follow(tx *store.Tx, id string, started int64) error {
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	for _, p := range found.participants {
		if p.LogMovedTo == "" {
			continue
		}
		isNew := func(e store.Entry) bool { return e.RoundID == 0 || e.RoundID == started }
		entries := slices.DeleteFunc(found.entriesOf(p.ID), func(e store.Entry) bool { return !isNew(e) })
		if len(entries) == 0 {
			continue
		}
		copied, err := read(tx, p.LogMovedTo)
		for err == nil && copied.participantOf(p.UserID).LogMovedTo != "" {
			copied, err = read(tx, copied.participantOf(p.UserID).LogMovedTo)
		}
		if err != nil {
			return err
		}
		if copied.Result != nil || !slices.Equal(labelsOf(copied.outcomes), labelsOf(found.outcomes)) {
			continue
		}
		to := copied.participant(p.UserID)
		for _, e := range entries {
			if err := passOn(tx, e, id, copied.ID, to, copied.outcomes); err != nil {
				return err
			}
		}
		if err := tx.RaiseOwnVersion(to); err != nil {
			return err
		}
	}
	return nil
}

func firstID(e store.Entry) int64 {
	if e.EnteredAs != 0 {
		return e.EnteredAs
	}
	return e.ID
}

// giveLogBack is for a copy that is deleted. What the user has not entered there counts again where the log came from,
// also if it has followed later; the rest is deleted with the copy.
func giveLogBack(tx *store.Tx, copied claim, user int64) error {
	from, err := tx.ClaimBeforeCopy(copied.ID, user)
	if err != nil || from == "" {
		return err
	}
	found, err := read(tx, from)
	if err != nil {
		return err
	}
	to := found.participant(user)
	if next := copied.participantOf(user).LogMovedTo; next != "" { // else what is there would count here too
		return tx.MoveLog(to, next)
	}
	here := found.entriesOf(to)
	for _, e := range copied.entriesOf(copied.participant(user)) {
		// A bet has stayed where it is
		isHere := slices.ContainsFunc(here, func(h store.Entry) bool { return firstID(h) == firstID(e) && h.CreatedAt.Equal(e.CreatedAt) })
		if isHere || e.EnteredIn == "" || len(copied.outcomes) != len(found.outcomes) {
			continue
		}
		if err := passOn(tx, e, copied.ID, from, to, found.outcomes); err != nil {
			return err
		}
	}
	return tx.MoveLog(to, "")
}
