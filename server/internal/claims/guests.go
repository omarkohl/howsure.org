package claims

import (
	"context"
	"crypto/rand"
	"errors"
	mathrand "math/rand/v2"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/names"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// guestLinkLife is how long somebody has to make an account and accept.
const guestLinkLife = 7 * 24 * time.Hour

// GuestLink is for one guest of the user, who can take over their wagers with it.
type GuestLink struct {
	Token     string `json:"token"`
	ExpiresAt int64  `json:"expiresAt"`
}

// GuestOffer is what somebody gets who accepts such a link.
type GuestOffer struct {
	Inviter Person `json:"inviter"`
	// Accepted: the user has done it already.
	Accepted bool `json:"accepted"`
	// Guest is null without a login, like the wagers: the link may have got into the hands of somebody else.
	Guest *GuestWagers `json:"guest"`
}

type GuestWagers struct {
	Name   string   `json:"name"`
	Wagers []string `json:"wagers"` // the texts, the latest first
}

var noSuchGuest = invalid("You have no wager with a guest of this name.")

// NewGuestLink returns the link that there is already for the guest, for another week. It may have been sent to them. A
// fresh one ends that one, if it has got into the wrong hands.
func (c *Claims) NewGuestLink(ctx context.Context, owner int64, name string, fresh bool) (link GuestLink, err error) {
	name = names.Clean(name)
	err = c.store.Write(ctx, func(tx *store.Tx) error {
		places, err := placesOf(tx, owner, name)
		if err != nil {
			return err
		}
		if len(places) == 0 {
			return noSuchGuest
		}
		old, err := tx.GuestLinksOf(owner)
		if err != nil {
			return err
		}
		now := c.now()
		token := rand.Text()
		for _, l := range old {
			if !fresh && l.UserID == 0 && sameName(l.Name, name) && now.Before(l.ExpiresAt) {
				token = l.Token
			}
			if sameName(l.Name, name) || !now.Before(l.ExpiresAt) {
				if err := tx.DeleteGuestLink(l.Token); err != nil {
					return err
				}
			}
		}
		added := store.GuestLink{Token: token, OwnerID: owner, Name: places[0].Name, ExpiresAt: now.Add(guestLinkLife)}
		link = GuestLink{added.Token, added.ExpiresAt.Unix()}
		return tx.AddGuestLink(added)
	})
	return link, err
}

// OwnLink is a link that a user has made for somebody else.
type OwnLink struct {
	ExpiresAt time.Time
	// IsGuest: it is not an invitation, but for a guest who is in the wagers already
	IsGuest bool
	// HasAccount: it is known who that is, and the server tells them itself
	HasAccount bool
}

// LinkOf returns ErrInvitationOver if the link does not work, or is not from the user.
func (c *Claims) LinkOf(ctx context.Context, owner int64, token string) (link OwnLink, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		guest, err := tx.GuestLink(token)
		if err == nil {
			if guest.OwnerID != owner || guest.UserID != 0 || !c.now().Before(guest.ExpiresAt) {
				return ErrInvitationOver
			}
			link = OwnLink{ExpiresAt: guest.ExpiresAt, IsGuest: true}
			return nil
		} else if !errors.Is(err, store.ErrNotFound) {
			return err
		}
		i, found, err := Invited{Token: &token}.find(tx, 0, c.now())
		if err != nil {
			return err
		}
		if i.InviterID != owner || !found.isOpen(i, c.now()) {
			return ErrInvitationOver
		}
		link = OwnLink{ExpiresAt: i.ExpiresAt, HasAccount: i.UserID != 0}
		return nil
	})
	return link, err
}

// LookUpGuest shows what a link is for. user is 0 without a login.
func (c *Claims) LookUpGuest(ctx context.Context, user int64, token string) (offer GuestOffer, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		link, err := c.guestLink(tx, user, token)
		if err != nil {
			return err
		}
		owner, err := tx.User(link.OwnerID)
		if err != nil {
			return err
		}
		offer.Inviter = PersonOf(store.Known{Username: owner.Username, DisplayName: owner.DisplayName})
		if user == 0 {
			return nil
		}
		offer.Accepted = link.UserID != 0
		places, err := c.placesFor(tx, link, user)
		if err != nil {
			return err
		}
		offer.Guest = &GuestWagers{Name: link.Name, Wagers: []string{}}
		for _, p := range places {
			offer.Guest.Wagers = append(offer.Guest.Wagers, p.Text)
		}
		return nil
	})
	return offer, err
}

// AcceptGuest gives the user the places of the guest. A second time does nothing: the first answer may have been lost.
func (c *Claims) AcceptGuest(ctx context.Context, user int64, token string) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		link, err := c.guestLink(tx, user, token)
		if err != nil || link.UserID != 0 {
			return err
		}
		if link.OwnerID == user {
			return ErrOwnGuest
		}
		places, err := c.placesFor(tx, link, user)
		if err != nil {
			return err
		}
		now := c.now()
		for _, p := range places {
			if err := errors.Join(
				tx.GiveGuestPlace(p.ParticipantID, user, mathrand.Int64N(1<<48)), // random as in join
				tx.SkipRemindersOf(user, p.ClaimID, now),
				tx.RaiseVersion(p.ClaimID),
			); err != nil {
				return err
			}
		}
		return tx.UseGuestLink(token, user)
	})
}

// guestLink returns a link that works for the user.
func (c *Claims) guestLink(tx *store.Tx, user int64, token string) (store.GuestLink, error) {
	link, err := tx.GuestLink(token)
	switch {
	case errors.Is(err, store.ErrNotFound):
		return link, ErrInvitationOver
	case err != nil:
		return link, err
	case !c.now().Before(link.ExpiresAt), link.UserID != 0 && link.UserID != user:
		return link, ErrInvitationOver
	}
	return link, nil
}

// placesFor leaves out claims in which the user takes part already: nobody can be there twice.
func (c *Claims) placesFor(tx *store.Tx, link store.GuestLink, user int64) (free []store.GuestPlace, err error) {
	places, err := placesOf(tx, link.OwnerID, link.Name)
	if err != nil {
		return nil, err
	}
	for _, p := range places {
		found, err := read(tx, p.ClaimID)
		if err != nil {
			return nil, err
		}
		if found.participant(user) == 0 {
			free = append(free, p)
		}
	}
	return free, nil
}

func placesOf(tx *store.Tx, owner int64, name string) (same []store.GuestPlace, err error) {
	all, err := tx.GuestPlaces(owner)
	for _, p := range all {
		if sameName(p.Name, name) {
			same = append(same, p)
		}
	}
	return same, err
}

// sameName is the rule of the app too: two guests with the same name are one person.
func sameName(a, b string) bool { return strings.EqualFold(a, b) }
