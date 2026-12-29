package auth

import (
	"context"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// missesPerUser is how many usernames that nobody has somebody can type in a day. More would be a search for accounts.
const missesPerUser = 20

// FindUsername says whether somebody has the name, which must not become a way to try out many. After too many wrong ones, it
// finds only people with whom the user is connected. A former name is one that nobody has.
func (a *Auth) FindUsername(ctx context.Context, user store.User, name string) (found bool, err error) {
	name = strings.ToLower(strings.TrimSpace(name))
	if !CanBeUsername(name) {
		return false, nil
	}
	isFriend := false
	err = a.store.Read(ctx, func(tx *store.Tx) error {
		id, err := tx.FindUser(name, "")
		if err != nil || id == 0 {
			return err
		}
		found = true
		isFriend, err = tx.AreConnected(user.ID, id)
		return err
	})
	if err != nil || isFriend {
		return found, err
	}
	now := a.now()
	if a.misses.isFull(user.Key, now) || !found && !a.misses.allow(user.Key, now) {
		return false, ErrTooManyMisses
	}
	return found, nil
}

func newMisses() *limiter { return newLimiter(missesPerUser, 24*time.Hour) }
