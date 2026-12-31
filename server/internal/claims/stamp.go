package claims

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Stamp comes with each change of a claim, which may have had to wait in the browser for a connection.
type Stamp struct {
	// Key is made by the browser for this change. If it was made already, nothing happens a second time:
	// the answer to the first request may have been lost.
	Key
	// Version is that of the claim that the user has seen. Nil: any.
	Version *int64 `json:"version"`
	Made
}

// Made is when the user made something, if that is older than the request: it had to wait for a connection, or the numbers are
// from a piece of paper. This is the time that counts. Nobody can check it, so people see it together with the time at
// which the server got it.
type Made struct {
	At *int64 `json:"madeAt"` // null: now
}

// shortestWait is below what somebody would notice: the way to the server, or a clock that is a bit off.
const shortestWait = 60 * time.Second

// check allows some time in the future: the clock of the device can be wrong, and noon in UTC, which stands for a whole day,
// can be still to come where the day has begun already.
func (m Made) check(now time.Time) error {
	switch {
	case m.At == nil:
		return nil
	case time.Unix(*m.At, 0).After(now.Add(farthestZone)):
		return invalid("This was made in the future.")
	case *m.At < 0:
		return invalid("This was made before 1970.")
	}
	return nil
}

// madeAt is zero if it was now.
func (m Made) madeAt(now time.Time) time.Time {
	if m.At == nil || now.Sub(time.Unix(*m.At, 0)) < shortestWait {
		return time.Time{}
	}
	return time.Unix(*m.At, 0)
}

// update runs fn for a claim that the viewer may see, unless the change was made already or the viewer has
// seen another version. It returns the claim as it is afterwards.
func (c *Claims) update(ctx context.Context, viewer int64, id string, s Stamp,
	fn func(*store.Tx, claim, Rights) error,
) (View, error) {
	return c.updateWith(ctx, viewer, id, s, fn, func(tx *store.Tx, _ claim) error { return tx.RaiseVersion(id) })
}

// updateOwn is for changes that the other participants must not notice.
func (c *Claims) updateOwn(ctx context.Context, viewer int64, id string, s Stamp,
	fn func(*store.Tx, claim, Rights) error,
) (View, error) {
	return c.updateWith(ctx, viewer, id, s, fn, func(tx *store.Tx, found claim) error {
		return tx.RaiseOwnVersion(found.participant(viewer))
	})
}

func (c *Claims) updateWith(ctx context.Context, viewer int64, id string, s Stamp,
	fn func(*store.Tx, claim, Rights) error, raiseVersion func(*store.Tx, claim) error,
) (View, error) {
	if err := s.check(c.now()); err != nil {
		return View{}, err
	}
	return c.change(ctx, viewer, id, func(tx *store.Tx) error {
		// Without a new version, as nobody sees it any more
		if _, err := dropExpired(tx, id, c.now()); err != nil {
			return err
		}
		found, may, err := c.load(tx, viewer, id)
		if err != nil {
			return err
		}
		if s.Key.Key != "" {
			if isNew, err := tx.AddChange(id, s.Key.Key); err != nil || !isNew {
				return err
			}
		}
		if s.Version != nil && *s.Version != found.version(viewer) {
			return ErrConflict
		}
		if err := raiseVersion(tx, found); err != nil {
			return err
		}
		return fn(tx, found, may)
	})
}
