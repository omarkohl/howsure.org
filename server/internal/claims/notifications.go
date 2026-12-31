package claims

import (
	"context"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Notification is something that the user is told about, and can still do something about.
type Notification struct {
	ID         int64  `json:"id"`
	Kind       string `json:"kind"`
	IsReminder bool   `json:"isReminder"`
	IsNew      bool   `json:"isNew"`
	// Name is of whom it comes from, as the user sees that person. Null: nobody, or the account is gone.
	Name  *string      `json:"name"`
	Claim *NoticeClaim `json:"claim"` // null with an invitation
	Group *string      `json:"group"` // the name, with an invitation to it
	// Invitation is the id of one to a wager or a group, with which its page opens
	Invitation *int64 `json:"invitation"`
	// CreatedAt is when it has happened.
	CreatedAt int64 `json:"createdAt"`
}

// Notifications returns the latest first.
func (c *Claims) Notifications(ctx context.Context, user int64) (list []Notification, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		found, err := tx.NotificationsOf(user, c.now())
		if err != nil {
			return err
		}
		list = []Notification{}
		for _, n := range found {
			shown := Notification{ID: n.ID, Kind: n.Kind, IsReminder: n.IsReminder, IsNew: n.IsNew,
				CreatedAt: n.CreatedAt.Unix()}
			if n.Invitation != 0 {
				shown.Invitation = &n.Invitation
			}
			if n.Sender != "" {
				name, err := nameFor(tx, user, n.Sender)
				if err != nil {
					return err
				}
				shown.Name = &name
			}
			switch {
			case n.Kind == store.GroupInvitationNotification:
				shown.Group = &n.Group
			case n.Kind != store.InvitationNotification:
				shown.Claim = &NoticeClaim{n.ClaimID, n.Text, n.IsWager}
			}
			list = append(list, shown)
		}
		return nil
	})
	return list, err
}

// ReadNotifications is for when the user has seen them.
func (c *Claims) ReadNotifications(ctx context.Context, user, upTo int64) error {
	return c.store.Write(ctx, func(tx *store.Tx) error { return tx.ReadNotifications(user, upTo, c.now()) })
}
