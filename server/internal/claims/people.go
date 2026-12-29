package claims

import (
	"context"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// People returns with whom the user has had a wager, to choose from. It must not show who has blocked the user.
func (c *Claims) People(ctx context.Context, user int64) (list []Person, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		known, err := tx.PartnersOf(user)
		if err != nil {
			return err
		}
		list, err = personsFor(tx, user, known)
		return err
	})
	return list, err
}

func (c *Claims) Blocked(ctx context.Context, user int64) (list []Person, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		list, err = blockedBy(tx, user)
		return err
	})
	return list, err
}

// Block hides the open invitations of somebody, and all new ones, and ends the mails that they cause. They do
// not notice. It returns all whom the user has blocked.
func (c *Claims) Block(ctx context.Context, user int64, username string) ([]Person, error) {
	return c.setBlocked(ctx, user, username, func(tx *store.Tx, other int64) error {
		switch other {
		case 0:
			// No secret: whoever chooses a username hears which ones are taken
			return ErrNobody
		case user:
			return invalid("You cannot block yourself.")
		}
		return tx.Block(user, other, c.now())
	})
}

// Unblock does nothing for somebody who is not blocked.
func (c *Claims) Unblock(ctx context.Context, user int64, username string) ([]Person, error) {
	return c.setBlocked(ctx, user, username, func(tx *store.Tx, other int64) error { return tx.Unblock(user, other) })
}

func (c *Claims) setBlocked(ctx context.Context, user int64, username string, set func(*store.Tx, int64) error) (list []Person, err error) {
	err = c.store.Write(ctx, func(tx *store.Tx) error {
		other, err := tx.FindUser(strings.ToLower(strings.TrimSpace(username)), "")
		if err != nil {
			return err
		}
		if err := set(tx, other); err != nil {
			return err
		}
		list, err = blockedBy(tx, user)
		return err
	})
	return list, err
}

func blockedBy(tx *store.Tx, user int64) ([]Person, error) {
	known, err := tx.BlockedBy(user)
	if err != nil {
		return nil, err
	}
	return personsFor(tx, user, known)
}

func personsFor(tx *store.Tx, viewer int64, known []store.Known) ([]Person, error) {
	list := []Person{}
	for _, k := range known {
		person, err := PersonFor(tx, viewer, k)
		if err != nil {
			return nil, err
		}
		list = append(list, person)
	}
	return list, nil
}

// PersonFor is somebody with an account whom the viewer may not be connected with: then it has no display name. Without a
// login, the viewer is 0.
func PersonFor(tx *store.Tx, viewer int64, k store.Known) (Person, error) {
	if k.DisplayName != "" && k.UserID != viewer {
		connected, err := tx.AreConnected(viewer, k.UserID)
		if err != nil {
			return Person{}, err
		}
		if !connected {
			k.DisplayName = ""
		}
	}
	return PersonOf(k), nil
}

// hideNames is PersonFor for all people in the claim, also those who are only invited.
func (c claim) hideNames(tx *store.Tx, viewer int64) error {
	for n, i := range c.invitations {
		if i.DisplayName == "" || i.UserID == viewer {
			continue
		}
		connected, err := tx.AreConnected(viewer, i.UserID)
		if err != nil {
			return err
		}
		if !connected {
			c.invitations[n].DisplayName = ""
		}
	}
	if c.hasStarted() && c.takesPart(viewer) {
		return nil // all are connected
	}
	for i, p := range c.participants {
		if p.DisplayName == "" || p.UserID == viewer {
			continue
		}
		connected, err := tx.AreConnected(viewer, p.UserID)
		if err != nil {
			return err
		}
		if !connected {
			c.participants[i].DisplayName = ""
		}
	}
	return nil
}

// PersonOf is somebody with an account, for those who are connected with them. See PersonFor.
func PersonOf(k store.Known) Person {
	name := k.DisplayName
	if name == "" {
		name = k.Username
	}
	return Person{Name: &name, Username: &k.Username}
}
