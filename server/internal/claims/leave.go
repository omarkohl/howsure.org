package claims

import (
	"context"
	"errors"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// whyNotLeave says why somebody cannot leave the wager now, or nil. Before it has started, there is LeaveRound.
func (c claim) whyNotLeave(viewer int64) error {
	if !c.hasBet(c.participant(viewer)) || !c.hasOthers() {
		return ErrNotAllowed
	}
	return nil
}

// Leave takes a wager out of the lists of the user. The bet stays valid, so they keep their vote. The owner stays the owner.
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
		return errors.Join(tx.SetLeft(me.ID, c.now()), tx.RaiseVersion(id))
	})
}

// ComeBack undoes it.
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

func hasLeft(p store.Participant) int {
	if p.LeftAt.IsZero() {
		return 0
	}
	return 1
}
