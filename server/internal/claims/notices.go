package claims

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Notice is what a user has to know until they close it.
type Notice struct {
	ID       int64   `json:"id"`
	Kind     string  `json:"kind"`
	Name     string  `json:"name"`     // of whom: the display name, if the user may see it, or what they have typed
	Username *string `json:"username"` // null if they were not invited by one
	// Claim is null if it is about all wagers with a guest
	Claim     *NoticeClaim `json:"claim"`
	CreatedAt int64        `json:"createdAt"`
}

type NoticeClaim struct {
	ID      string `json:"id"`
	Text    string `json:"text"`
	IsWager bool   `json:"isWager"` // false: nobody was left to bet with
}

func noticesTo(tx *store.Tx, user int64) ([]Notice, error) {
	found, err := tx.NoticesTo(user)
	if err != nil {
		return nil, err
	}
	list := []Notice{}
	for _, n := range found {
		notice := Notice{ID: n.ID, Kind: n.Kind, Name: n.Name, CreatedAt: n.CreatedAt.Unix()}
		if n.ClaimID != "" {
			notice.Claim = &NoticeClaim{n.ClaimID, n.Text, n.IsWager}
		}
		if n.ByUsername {
			notice.Username = &n.Name
			if notice.Name, err = nameFor(tx, user, n.Name); err != nil {
				return nil, err
			}
		}
		list = append(list, notice)
	}
	return list, nil
}

// nameFor is how the viewer sees whoever has a username, or the username if nobody has it any more.
func nameFor(tx *store.Tx, viewer int64, username string) (string, error) {
	id, err := tx.FindUser(username, "")
	if err != nil || id == 0 {
		return username, err
	}
	u, err := tx.User(id)
	if err != nil {
		return "", err
	}
	person, err := PersonFor(tx, viewer, knownOf(u))
	if err != nil {
		return "", err
	}
	return *person.Name, nil
}

// CloseNotice does nothing if it is closed already.
func (c *Claims) CloseNotice(ctx context.Context, user, id int64) error {
	return c.store.Write(ctx, func(tx *store.Tx) error { return tx.DeleteNotice(user, id) })
}

// tellOwner of a claim what has become of an invitation. It must not say more: a block looks as if nobody has answered.
func (c *Claims) tellOwner(tx *store.Tx, found claim, i store.Invitation, kind string) error {
	return tx.AddNotice(store.Notice{
		UserID: found.OwnerID, ClaimID: found.ID, Kind: kind, Name: i.Label, ByUsername: i.ByUsername, CreatedAt: c.now(),
	})
}

// tellExpired tells the owner once of each invitation that nobody has answered in time.
func (c *Claims) tellExpired(tx *store.Tx, found claim, at time.Time) error {
	for _, i := range found.invitations {
		if i.IsTold || i.ParticipantID != 0 || !i.DeclinedAt.IsZero() || at.Before(i.ExpiresAt) {
			continue
		}
		if err := c.tellOwner(tx, found, i, store.Expired); err != nil {
			return err
		}
		if err := tx.SetTold(i.ID); err != nil {
			return err
		}
	}
	return nil
}
