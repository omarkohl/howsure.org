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
		list = personsOf(known)
		return err
	})
	return list, err
}

func (c *Claims) Blocked(ctx context.Context, user int64) (list []Person, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		known, err := tx.BlockedBy(user)
		list = personsOf(known)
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
		known, err := tx.BlockedBy(user)
		list = personsOf(known)
		return err
	})
	return list, err
}

func personsOf(known []store.Known) []Person {
	list := []Person{}
	for _, k := range known {
		list = append(list, PersonOf(k))
	}
	return list
}

// PersonOf is somebody with an account.
func PersonOf(k store.Known) Person {
	name := k.DisplayName
	if name == "" {
		name = k.Username
	}
	return Person{Name: &name, Username: &k.Username}
}
