package claims

import (
	"slices"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// peopleToAskAgain are those with whom the viewer can make the same bet once more. Whoever has left does not want to be
// asked, and only the owner speaks for the guests. Somebody who has blocked the viewer is there like everybody else: nothing
// may tell about a block.
func (c claim) peopleToAskAgain(viewer int64, blocked []store.Known) []int64 {
	list := []int64{} // not null
	for _, p := range c.participants {
		isBlocked := slices.ContainsFunc(blocked, func(k store.Known) bool { return k.Username == p.Username })
		canAsk := p.UserID != 0 && !isBlocked || p.GuestName != "" && viewer == c.OwnerID
		if p.UserID != viewer && canAsk && p.LeftAt.IsZero() && c.hasBet(p.ID) {
			list = append(list, p.ID)
		}
	}
	return list
}
