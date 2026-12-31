package groups

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"strings"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/names"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Invited is somebody who was asked to join and is not in the group.
type Invited struct {
	ID int64 `json:"id"`
	claims.Person
	// Token is null for somebody who sees the invitation in the app, and if it does not work any more.
	Token *string `json:"token"`
	// Open is false after a no, and if there was no answer in time.
	Open      bool  `json:"open"`
	ExpiresAt int64 `json:"expiresAt"`
}

// Invite asks somebody on their start page. Whether there is such a user, auth.FindUsername says before.
func (g *Groups) Invite(ctx context.Context, user int64, id, username string) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, found group) error {
		name := strings.ToLower(strings.TrimSpace(username))
		other, err := tx.FindUser(name, "")
		if err != nil {
			return err
		}
		if other == 0 {
			return claims.NoSuchUser(name)
		}
		if found.member(other) != nil {
			return claims.InvalidError{Message: fmt.Sprintf("%s is in the group already.", name)}
		}
		return g.invite(tx, found, store.GroupInvitation{UserID: other, InviterID: user}, name)
	})
}

// InviteByLink is for somebody of whom the user knows only a name: the link is for this person, and works once.
func (g *Groups) InviteByLink(ctx context.Context, user int64, id, name string) (View, error) {
	name = names.Clean(name)
	switch {
	case name == "":
		return View{}, claims.InvalidError{Message: "Each person needs a name."}
	case utf8.RuneCountInString(name) > names.MaxLength:
		return View{}, claims.InvalidError{Message: fmt.Sprintf("The name of a person is longer than %d characters.", names.MaxLength)}
	}
	return g.manage(ctx, user, id, func(tx *store.Tx, found group) error {
		return g.invite(tx, found, store.GroupInvitation{Name: name, Token: rand.Text(), InviterID: user}, name)
	})
}

// invite adds the invitation, unless there is one for the same person that works.
func (g *Groups) invite(tx *store.Tx, found group, i store.GroupInvitation, name string) error {
	if len(found.members) >= maxMembers {
		return ErrFull
	}
	now := g.now()
	earlier, err := tx.GroupInvitations(found.ID)
	if err != nil {
		return err
	}
	for _, e := range earlier {
		if e.UserID == i.UserID && strings.EqualFold(e.Name, i.Name) && e.IsOpen(now) {
			return claims.InvalidError{Message: fmt.Sprintf("%s is invited already.", name)}
		}
	}
	if err := g.claims.CountInvitation(tx, i.InviterID); err != nil {
		return err
	}
	i.GroupID, i.CreatedAt, i.ExpiresAt = found.ID, now, now.Add(linkLife)
	added, err := tx.AddGroupInvitation(i)
	if err != nil {
		return err
	}
	return tx.Notify(store.Event{GroupInvitation: added, At: now})
}

// Withdraw is no error if the invitation is gone already.
func (g *Groups) Withdraw(ctx context.Context, user int64, id string, invitation int64) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, _ group) error { return tx.DeleteGroupInvitation(id, invitation) })
}

// Decline is only for an invitation of one person. The link of the group does not belong to anybody. With the token of a
// link it needs no login: nobody should have to make an account to say no.
func (g *Groups) Decline(ctx context.Context, user int64, which claims.Invited) error {
	return g.store.Write(ctx, func(tx *store.Tx) error {
		found, i, err := g.find(tx, user, which)
		switch {
		case err != nil:
			return err
		case i == nil, i.UserID != 0 && i.UserID != user, found.member(user) != nil:
			return ErrLinkOver // to leave the group is another request
		}
		return tx.DeclineGroupInvitation(i.ID, g.now())
	})
}

// find returns the group to which a link or an invitation leads, and the invitation if it is for one person. user is 0
// without a login.
func (g *Groups) find(tx *store.Tx, user int64, which claims.Invited) (group, *store.GroupInvitation, error) {
	switch {
	case which.Token != nil && which.Invitation == nil:
		i, err := tx.GroupInvitationByToken(*which.Token)
		if errors.Is(err, store.ErrNotFound) {
			found, err := g.byToken(tx, *which.Token)
			return found, nil, err
		} else if err != nil {
			return group{}, nil, err
		}
		if i.UserID != 0 && i.UserID != user {
			return group{}, nil, ErrLinkOver // it works once
		}
		return g.byInvitation(tx, user, i)
	case which.Token == nil && which.Invitation != nil && user != 0:
		i, err := tx.GroupInvitation(*which.Invitation)
		if errors.Is(err, store.ErrNotFound) || err == nil && i.UserID != user {
			return group{}, nil, ErrLinkOver
		} else if err != nil {
			return group{}, nil, err
		}
		if found, _, err := g.byInvitation(tx, user, i); err != nil || found.member(user) != nil {
			return found, &i, err
		}
		if blocked, err := tx.HasBlocked(user, i.InviterID); err != nil {
			return group{}, nil, err
		} else if blocked {
			return group{}, nil, ErrLinkOver
		}
		return g.byInvitation(tx, user, i)
	}
	return group{}, nil, ErrLinkOver
}

// byInvitation also finds the group if the user has joined it since: the answer may have been lost.
func (g *Groups) byInvitation(tx *store.Tx, user int64, i store.GroupInvitation) (group, *store.GroupInvitation, error) {
	found, err := read(tx, i.GroupID)
	if err != nil || found.member(user) != nil {
		return found, &i, err
	}
	if !i.IsOpen(g.now()) {
		return group{}, nil, ErrLinkOver
	}
	return found, &i, nil
}

// invitedPerson has only the name that somebody has typed if the invitation is a link.
func invitedPerson(tx *store.Tx, viewer int64, i store.GroupInvitation) (claims.Person, error) {
	if i.UserID == 0 {
		return claims.Person{Name: &i.Name}, nil
	}
	return claims.PersonFor(tx, viewer, i.User)
}
