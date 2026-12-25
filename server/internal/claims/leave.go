package claims

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// whyNotLeave says why somebody cannot leave the wager now, or nil.
func (c claim) whyNotLeave(viewer int64) error {
	me := c.participantOf(viewer)
	waiting := c.waiting()
	switch {
	case !c.hasBet(me.ID) || !c.hasOthers():
		return ErrNotAllowed // from the first round, or deleted
	case waiting == nil:
		return nil
	case waiting.ProposerID == me.ID:
		return ErrRoundWaits // nobody else could start it
	case c.isFrozen() && stateIn(*waiting, me) != out:
		return ErrProposed // as in LeaveRound
	}
	return nil
}

// Leave takes a wager out of the lists of the user, who is not asked to join new rounds any more. A round that waits goes on
// without them. The rounds that have started stay valid, so they keep their vote. The owner stays the owner.
func (c *Claims) Leave(ctx context.Context, viewer int64, id string, s Stamp) (View, error) {
	return c.setLeft(ctx, viewer, id, s, func(tx *store.Tx, found claim) error {
		me := found.participantOf(viewer)
		if !me.LeftAt.IsZero() {
			return nil
		}
		if s.Version != nil && *s.Version != found.version(viewer) {
			return ErrConflict
		}
		if err := found.whyNotLeave(viewer); err != nil {
			return err
		}
		if err := errors.Join(tx.SetLeft(me.ID, c.now()), tx.RaiseVersion(id)); err != nil {
			return err
		}
		round := found.waiting()
		if round == nil || stateIn(*round, me) == out {
			return nil
		}
		return c.declineRound(tx, found, *round, viewer)
	})
}

// ComeBack undoes it. If a round waits, the user can still answer.
func (c *Claims) ComeBack(ctx context.Context, viewer int64, id string) (View, error) {
	return c.setLeft(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim) error {
		me := found.participantOf(viewer)
		if me.LeftAt.IsZero() {
			return nil
		}
		return errors.Join(
			tx.SetLeft(me.ID, time.Time{}),
			tx.SkipRemindersOf(viewer, id, c.now()), // the start page has what is due by now
			tx.RaiseVersion(id))
	})
}

// setLeft raises no version: a second time is no change.
func (c *Claims) setLeft(ctx context.Context, viewer int64, id string, s Stamp, set func(*store.Tx, claim) error) (View, error) {
	s.Version = nil // Leave compares it, but not if the answer to the first request was lost
	return c.updateWith(ctx, viewer, id, s, func(tx *store.Tx, found claim, _ Rights) error { return set(tx, found) },
		func(*store.Tx, claim) error { return nil })
}

// declineRound is for somebody with a bet in an earlier round.
func (c *Claims) declineRound(tx *store.Tx, found claim, round store.Round, viewer int64) error {
	if err := errors.Join(tx.DeclineRound(round.ID, found.participant(viewer)), follow(tx, found.ID, 0)); err != nil {
		return err
	}
	if viewer == found.OwnerID { // who speaks for the guests
		if err := guestsLeaveWaiting(tx, found); err != nil {
			return err
		}
	}
	return errors.Join(c.conclude(tx, found.ID, c.now()), c.decide(tx, found.ID, time.Time{}))
}

func hasLeft(p store.Participant) int {
	if p.LeftAt.IsZero() {
		return 0
	}
	return 1
}

// here are the others with an account who are asked to join a new round.
func (c claim) here(but int64) []store.Participant {
	return slices.DeleteFunc(c.accounts(), func(p store.Participant) bool { return p.ID == but || !p.LeftAt.IsZero() })
}
