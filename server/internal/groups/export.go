package groups

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Exported is a group for a person to read in a file. It has no link: whoever has the file could join.
type Exported struct {
	Name      string           `json:"name"`
	CreatedAt time.Time        `json:"createdAt"`
	JoinedAt  time.Time        `json:"joinedAt"`
	Admin     bool             `json:"admin"`
	Members   []ExportedMember `json:"members"`
	// Invited are those who have not joined, if the user is an admin.
	Invited []ExportedInvited `json:"invited"`
	// Withdrawn are the predictions that the user has taken back. The group sees that.
	Withdrawn []ExportedWithdrawal `json:"withdrawn"`
}

type ExportedWithdrawal struct {
	SharedAt    time.Time `json:"sharedAt"`
	WithdrawnAt time.Time `json:"withdrawnAt"`
}

// ExportedInvited is without the id, which only a page needs.
type ExportedInvited struct {
	claims.Person
	CreatedAt time.Time `json:"createdAt"`
	ExpiresAt time.Time `json:"expiresAt"`
	Open      bool      `json:"open"`
}

type ExportedMember struct {
	claims.Person
	Admin bool `json:"admin"`
}

// Export returns all groups of a user, and the invitations to others.
func (g *Groups) Export(ctx context.Context, user int64) (list []Exported, received []claims.ExportedReceived, err error) {
	list, received = []Exported{}, []claims.ExportedReceived{}
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		all, err := tx.GroupsOf(user)
		if err != nil {
			return err
		}
		for _, m := range all {
			found, err := read(tx, m.GroupID)
			if err != nil {
				return err
			}
			e := Exported{Name: found.Name, CreatedAt: found.CreatedAt.UTC(), JoinedAt: found.member(user).JoinedAt.UTC(), Admin: m.IsAdmin}
			gone, err := tx.Withdrawals(m.GroupID)
			if err != nil {
				return err
			}
			e.Withdrawn = []ExportedWithdrawal{}
			for _, w := range gone {
				if w.UserID == user {
					e.Withdrawn = append(e.Withdrawn, ExportedWithdrawal{w.SharedAt.UTC(), w.WithdrawnAt.UTC()})
				}
			}
			for _, other := range found.members {
				e.Members = append(e.Members, ExportedMember{claims.PersonOf(other.Known), other.IsAdmin})
			}
			e.Invited = []ExportedInvited{}
			if m.IsAdmin {
				invitations, err := tx.GroupInvitations(m.GroupID)
				if err != nil {
					return err
				}
				for _, i := range invitations {
					person, err := claims.PersonFor(tx, user, i.User)
					if err != nil {
						return err
					}
					e.Invited = append(e.Invited, ExportedInvited{
						person, i.CreatedAt.UTC(), i.ExpiresAt.UTC(), i.IsOpen(g.now()),
					})
				}
			}
			list = append(list, e)
		}
		invitations, err := tx.GroupInvitationsTo(user)
		if err != nil {
			return err
		}
		for _, i := range invitations {
			inviter, err := claims.PersonFor(tx, user, i.Inviter)
			if err != nil {
				return err
			}
			r := claims.ExportedReceived{Inviter: inviter, CreatedAt: i.CreatedAt.UTC(), ExpiresAt: i.ExpiresAt.UTC()}
			if !i.DeclinedAt.IsZero() {
				at := i.DeclinedAt.UTC()
				r.DeclinedAt = &at
			}
			received = append(received, r)
		}
		return nil
	})
	return list, received, err
}
