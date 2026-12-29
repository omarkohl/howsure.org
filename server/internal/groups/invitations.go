package groups

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Invited is somebody who was asked to join and is not in the group.
type Invited struct {
	ID int64 `json:"id"`
	claims.Person
	// Open is false after a no, and if there was no answer in time.
	Open      bool  `json:"open"`
	ExpiresAt int64 `json:"expiresAt"`
}

// Invite asks somebody whom the user knows, on their start page. There is one answer for strangers and for names that
// nobody has. For them there is the link.
func (g *Groups) Invite(ctx context.Context, user int64, id, username string) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, found group) error {
		name := strings.ToLower(strings.TrimSpace(username))
		other, err := tx.FindUser(name, "")
		if err != nil {
			return err
		}
		if found.member(other) != nil {
			return claims.InvalidError{Message: fmt.Sprintf("%s is in the group already.", name)}
		}
		connected, err := tx.AreConnected(user, other)
		switch {
		case err != nil:
			return err
		case !connected:
			return claims.InvalidError{Message: "Here you can only invite people with whom you share a wager or a group. Send others the link."}
		case len(found.members) >= maxMembers:
			return ErrFull
		}
		now := g.now()
		earlier, err := tx.GroupInvitations(id)
		if err != nil {
			return err
		}
		for _, i := range earlier {
			if i.UserID == other && i.IsOpen(now) {
				return claims.InvalidError{Message: fmt.Sprintf("%s is invited already.", name)}
			}
		}
		if err := g.claims.CountInvitation(tx, user); err != nil {
			return err
		}
		return tx.AddGroupInvitation(store.GroupInvitation{
			GroupID: id, UserID: other, InviterID: user, CreatedAt: now, ExpiresAt: now.Add(linkLife),
		})
	})
}

// Withdraw is no error if the invitation is gone already.
func (g *Groups) Withdraw(ctx context.Context, user int64, id string, invitation int64) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, _ group) error { return tx.DeleteGroupInvitation(id, invitation) })
}

// Decline is only for an invitation. A link does not belong to anybody.
func (g *Groups) Decline(ctx context.Context, user, invitation int64) error {
	return g.store.Write(ctx, func(tx *store.Tx) error {
		found, err := g.byInvitation(tx, user, invitation)
		switch {
		case err != nil:
			return err
		case found.member(user) != nil:
			return ErrLinkOver // to leave the group is another request
		}
		return tx.DeclineGroupInvitation(invitation, g.now())
	})
}

// find returns the group to which a link or an invitation leads. user is 0 without a login.
func (g *Groups) find(tx *store.Tx, user int64, which claims.Invited) (group, error) {
	switch {
	case which.Token != nil && which.Invitation == nil:
		return g.byToken(tx, *which.Token)
	case which.Token == nil && which.Invitation != nil && user != 0:
		return g.byInvitation(tx, user, *which.Invitation)
	}
	return group{}, ErrLinkOver
}

// byInvitation also finds the group if the user has joined it since: the answer may have been lost.
func (g *Groups) byInvitation(tx *store.Tx, user, id int64) (group, error) {
	i, err := tx.GroupInvitation(id)
	if errors.Is(err, store.ErrNotFound) || err == nil && i.UserID != user {
		return group{}, ErrLinkOver
	} else if err != nil {
		return group{}, err
	}
	found, err := read(tx, i.GroupID)
	if err != nil || found.member(user) != nil {
		return found, err
	}
	if blocked, err := tx.HasBlocked(user, i.InviterID); err != nil {
		return group{}, err
	} else if blocked || !i.IsOpen(g.now()) {
		return group{}, ErrLinkOver
	}
	return found, nil
}
