package groups

import (
	"context"
	"errors"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Offer is what a link or an invitation leads to.
type Offer struct {
	// Joined is the id of the group if the user is in it already.
	Joined *string  `json:"joined"`
	Group  *Offered `json:"group"` // null without a login
	// ForOne: only one person can use it, so this one can also say no
	ForOne bool `json:"forOne"`
}

type Offered struct {
	Name    string          `json:"name"`
	Members []claims.Person `json:"members"`
}

// LookUp shows what a link or an invitation leads to. user is 0 without a login: then it only says that the link works, as it may have
// got into the hands of somebody else.
func (g *Groups) LookUp(ctx context.Context, user int64, which claims.Invited) (offer Offer, err error) {
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		found, invitation, err := g.find(tx, user, which)
		offer.ForOne = invitation != nil
		if err != nil || user == 0 {
			return err
		}
		if found.member(user) != nil {
			offer.Joined = &found.ID
		}
		offer.Group = &Offered{Name: found.Name, Members: []claims.Person{}}
		for _, m := range found.members {
			person, err := claims.PersonFor(tx, user, m.Known)
			if err != nil {
				return err
			}
			offer.Group.Members = append(offer.Group.Members, person)
		}
		return nil
	})
	return offer, err
}

func (g *Groups) byToken(tx *store.Tx, token string) (group, error) {
	found, err := tx.GroupByToken(token)
	if errors.Is(err, store.ErrNotFound) {
		return group{}, ErrLinkOver
	} else if err != nil {
		return group{}, err
	}
	all, err := read(tx, found.ID)
	if err == nil && !all.hasLink(g.now()) {
		err = ErrLinkOver
	}
	return all, err
}

// Join does nothing for somebody who is in the group already: the answer to the first request may have been lost.
func (g *Groups) Join(ctx context.Context, user int64, which claims.Invited) (v View, err error) {
	err = g.store.Write(ctx, func(tx *store.Tx) error {
		found, invitation, err := g.find(tx, user, which)
		if err != nil {
			return err
		}
		if found.member(user) == nil {
			if len(found.members) >= maxMembers {
				return ErrFull
			}
			if err := hasRoom(tx, user); err != nil {
				return err
			}
			if err := tx.AddMember(found.ID, user, false, g.now()); err != nil {
				return err
			}
			if invitation != nil && invitation.UserID == 0 {
				if err := tx.UseGroupInvitation(*invitation, user); err != nil {
					return err
				}
			}
		}
		v, err = g.load(tx, user, found.ID)
		return err
	})
	return v, err
}
