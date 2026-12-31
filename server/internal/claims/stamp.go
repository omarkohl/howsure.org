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
	Waited
}

// Waited is how long ago the user made something, in seconds, as the browser says; 0 if it came at once.
// It is no time of day, as the clock of a phone can be wrong. This is the time that counts. Nobody can check
// it, so people see it together with the time at which the server got it.
type Waited struct {
	Seconds int64 `json:"waited"`
}

// shortestWait is below what somebody would notice: the way to the server, or a clock that is a bit off.
const shortestWait = 60

const longestWait = 10 * 365 * 24 * 60 * 60

func (w Waited) check() error {
	switch {
	case w.Seconds < 0:
		return invalid("This was made in the future.")
	case w.Seconds > longestWait:
		return invalid("This has waited for too long.")
	}
	return nil
}

// madeAt is zero if it came at once.
func (w Waited) madeAt(now time.Time) time.Time {
	if w.Seconds < shortestWait {
		return time.Time{}
	}
	return now.Add(-time.Duration(w.Seconds) * time.Second)
}

// Dated is for numbers that are older than the request, for example from a piece of paper: the user says since when they
// had them. As with Waited, nobody can check it, so people see both times.
type Dated struct {
	At *int64 `json:"madeAt"` // null: now, or as long ago as they have waited
}

func (d Dated) check(now time.Time) error {
	switch {
	case d.At == nil:
		return nil
	case *d.At > now.Unix():
		return invalid("This was made in the future.")
	case *d.At < 0:
		return invalid("This was made before 1970.")
	}
	return nil
}

// madeAt is zero if the numbers are from now.
func (d Dated) madeAt(w Waited, now time.Time) time.Time {
	if d.At == nil {
		return w.madeAt(now)
	}
	return Waited{now.Unix() - *d.At}.madeAt(time.Unix(now.Unix(), 0))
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
	if err := s.check(); err != nil {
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
