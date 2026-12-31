package claims

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Notification is something that the user is told about, and can still do something about.
type Notification struct {
	ID         int64  `json:"id"`
	Kind       string `json:"kind"`
	IsReminder bool   `json:"isReminder"`
	// Name is of whom it comes from, as the user sees that person. Null: nobody, or the account is gone.
	Name  *string      `json:"name"`
	Claim *NoticeClaim `json:"claim"` // null with an invitation
	Group *string      `json:"group"` // the name, with an invitation to it
	// Invitation is the id of one to a wager or a group, with which its page opens
	Invitation *int64 `json:"invitation"`
	// CreatedAt is when it has happened.
	CreatedAt int64 `json:"createdAt"`
}

// Notifications returns the unread ones, the latest first.
func (c *Claims) Notifications(ctx context.Context, user int64) ([]Notification, error) {
	return c.notifications(ctx, user, (*store.Tx).NotificationsOf)
}

// ReadOnes returns the notifications that the user has read, the last read first.
func (c *Claims) ReadOnes(ctx context.Context, user int64) ([]Notification, error) {
	return c.notifications(ctx, user, (*store.Tx).ReadNotificationsOf)
}

func (c *Claims) notifications(ctx context.Context, user int64,
	find func(*store.Tx, int64, time.Time) ([]store.Notification, error)) (list []Notification, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		found, err := find(tx, user, c.now())
		if err != nil {
			return err
		}
		list = []Notification{}
		for _, n := range found {
			shown := Notification{ID: n.ID, Kind: n.Kind, IsReminder: n.IsReminder,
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

// ReadNotifications marks those of the user with these ids as read.
func (c *Claims) ReadNotifications(ctx context.Context, user int64, ids []int64) error {
	return c.store.Write(ctx, func(tx *store.Tx) error { return tx.ReadNotifications(user, ids, c.now()) })
}

// ForgetReadNotifications is the hourly clean-up of what was read long ago.
func (c *Claims) ForgetReadNotifications(ctx context.Context, earlier, _ time.Time) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		return tx.ForgetReadNotifications(earlier.Add(-store.KeptRead))
	})
}
