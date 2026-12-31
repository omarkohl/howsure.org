package claims

import (
	"cmp"
	"context"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Waiting is a round for which not everybody has answered yet. Of the others, one sees only that they are ready.
type Waiting struct {
	Number      int64           `json:"number"`
	CreatedAt   int64           `json:"createdAt"`
	People      []WaitingPerson `json:"people"`
	Invitations []Invitation    `json:"invitations"` // of people who have not joined
}

// WaitingPerson has given numbers.
type WaitingPerson struct {
	Participant int64  `json:"participant"`
	MaxBet      *int64 `json:"maxBet"` // null: hidden. The lowest one would be what the user really risks
}

// What has become of an invitation
const (
	noWord = "waiting" // no answer yet
	out    = "out"     // declined, or too old
)

func (c claim) waiting() *store.Round {
	i := slices.IndexFunc(c.rounds, func(r store.Round) bool { return r.RevealedAt.IsZero() })
	if i < 0 {
		return nil
	}
	return &c.rounds[i]
}

func (c claim) viewOfWaiting(viewer int64, now time.Time) *Waiting {
	round := c.waiting()
	if round == nil || !c.seesWager(viewer) {
		return nil
	}
	view := Waiting{
		Number: round.Number, CreatedAt: round.CreatedAt.Unix(),
		People: []WaitingPerson{}, Invitations: []Invitation{},
	}
	if !c.takesPart(viewer) {
		return &view // a group sees only that it waits
	}
	for _, p := range c.participants {
		person := WaitingPerson{Participant: p.ID}
		if b := betOf(*round, p.ID); b != nil && c.maySee(viewer, p, round.ID) {
			person.MaxBet = &b.MaxBet
		}
		view.People = append(view.People, person)
	}
	for _, i := range c.invitations {
		if i.ParticipantID == 0 {
			view.Invitations = append(view.Invitations, c.viewOfInvitation(i, viewer == c.OwnerID, now))
		}
	}
	return &view
}

func betOf(r store.Round, participant int64) *store.Bet {
	i := slices.IndexFunc(r.Bets, func(b store.Bet) bool { return b.ParticipantID == participant })
	if i < 0 {
		return nil
	}
	return &r.Bets[i]
}

// Answer are the numbers for a waiting round, also instead of those from before.
type Answer struct {
	Stamp
	Own Bet `json:"own"`
	// Guests are of the owner. Who is left out keeps what they have, or does not take part.
	Guests []Guest `json:"guests"`
	// Without are guests who do not take part any more.
	Without []int64 `json:"without"`
}

// SetAnswer replaces the numbers. The others only notice if other guests take part.
func (c *Claims) SetAnswer(ctx context.Context, viewer int64, id string, number int64, a Answer) (View, error) {
	return c.updateOwn(ctx, viewer, id, a.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		if !may.Answer {
			return ErrNotAllowed
		}
		if err := checkBet("You", a.Own, len(found.outcomes)); err != nil {
			return err
		}
		me := found.participant(viewer)
		if err := tx.DeleteBet(round.ID, me); err != nil {
			return err
		}
		made := a.after(round.CreatedAt, c.now()).madeAt(c.now())
		if err := c.addBet(tx, round.ID, me, a.Own, made, found.outcomes); err != nil {
			return err
		}
		if err := c.setGuests(tx, viewer, found, round, a.Guests, made); err != nil {
			return err
		}
		for _, guest := range a.Without {
			_, isGuest := found.guest(guest)
			if !isGuest || viewer != found.OwnerID || slices.ContainsFunc(a.Guests, func(g Guest) bool { return g.Participant == guest }) {
				return notYourGuest
			}
			if err := leaveWaiting(tx, found, guest); err != nil {
				return err
			}
		}
		after, err := read(tx, id)
		if err != nil || samePeople(found, after) {
			return err
		}
		return errors.Join(tx.RaiseVersion(id), c.conclude(tx, id, c.now()))
	})
}

func samePeople(before, after claim) bool {
	return slices.EqualFunc(before.participants, after.participants, func(a, b store.Participant) bool {
		return a.ID == b.ID
	})
}

// after makes sure that nobody has made numbers for a round before there was one.
func (w Waited) after(round, now time.Time) Waited {
	return Waited{min(w.Seconds, max(0, int64(now.Sub(round).Seconds())))}
}

// waitingRound returns the round only if it has this number: it may be over already.
func (c claim) waitingRound(number int64) (store.Round, error) {
	if round := c.waiting(); round != nil && round.Number == number {
		return *round, nil
	}
	return store.Round{}, ErrRoundOver
}

// LeaveRound is for somebody who does not take part any more. They leave the claim, with everything they have entered.
func (c *Claims) LeaveRound(ctx context.Context, viewer int64, id string, number, version int64) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		found, may, err := c.load(tx, viewer, id)
		if err != nil {
			return err
		}
		if version != found.version(viewer) {
			return ErrConflict
		}
		if _, err := found.waitingRound(number); err != nil {
			return err
		}
		if !may.LeaveRound {
			return ErrNotAllowed
		}
		participant := found.participant(viewer)
		for _, i := range found.invitations {
			if i.ParticipantID == participant {
				if err := c.tellOwner(tx, found, i, store.Declined); err != nil {
					return err
				}
			}
		}
		return errors.Join(
			tx.RaiseVersion(id),
			c.withdrawLogs(tx, found, func(s store.Share) bool { return s.ParticipantID == participant }),
			tx.GiveBackInvitation(participant, c.now()), tx.DeleteParticipant(participant),
			c.conclude(tx, id, c.now()), c.decide(tx, id, time.Time{}))
	})
}

// StartRound does not wait for those who have not answered.
func (c *Claims) StartRound(ctx context.Context, viewer int64, id string, number int64, s Stamp) (View, error) {
	return c.manage(ctx, viewer, id, s, func(tx *store.Tx, found claim) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		if len(round.Bets) < minPeople {
			return ErrTooFew
		}
		return tx.RevealRound(round.ID, c.now())
	})
}

// WithdrawRound makes a prediction of the wager again, without showing anything. The next round has the same number, so it
// needs the version too.
func (c *Claims) WithdrawRound(ctx context.Context, viewer int64, id string, number, version int64) (View, error) {
	return c.update(ctx, viewer, id, Stamp{Version: &version}, func(tx *store.Tx, found claim, may Rights) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		if !may.ManageRound {
			return ErrNotAllowed
		}
		return c.endRound(tx, found, round)
	})
}

// manage is an update for whoever manages the waiting round.
func (c *Claims) manage(ctx context.Context, viewer int64, id string, s Stamp, fn func(*store.Tx, claim) error) (View, error) {
	return c.update(ctx, viewer, id, s, func(tx *store.Tx, found claim, may Rights) error {
		switch {
		case may.ManageRound:
			return fn(tx, found)
		case found.waiting() == nil && (viewer == found.OwnerID || found.hasStarted()):
			return ErrRoundOver
		}
		return ErrNotAllowed
	})
}

// isMissing says whether a round waits for an open invitation.
func (c claim) isMissing(at time.Time) bool {
	return slices.ContainsFunc(c.invitations, func(i store.Invitation) bool { return c.isOpen(i, at) })
}

// conclude reveals or ends a waiting round if nobody is missing any more. It must follow each change after
// which that can be so.
func (c *Claims) conclude(tx *store.Tx, id string, at time.Time) error {
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	round := found.waiting()
	if round == nil {
		return nil
	}
	if err := c.tellExpired(tx, found, at); err != nil || found.isMissing(at) {
		return err
	}
	if err := tx.RaiseVersion(id); err != nil {
		return err
	}
	if len(round.Bets) >= minPeople {
		return tx.RevealRound(round.ID, c.now())
	}
	return c.endRound(tx, found, *round)
}

// endRound is for one that never starts: the claim is a prediction of the owner again, whose numbers in it stay as
// private ones.
func (c *Claims) endRound(tx *store.Tx, found claim, round store.Round) error {
	for _, p := range found.participants {
		if p.UserID != found.OwnerID {
			if err := tx.DeleteParticipant(p.ID); err != nil {
				return err
			}
		}
	}
	return errors.Join(
		tx.SetStakes(found.ID, ""), tx.DeleteWagerShares(found.ID), tx.DeleteRound(round.ID),
		c.decide(tx, found.ID, time.Time{}))
}

// ConcludeRounds is for invitations that nobody has used in time, and for rounds that waited only for them. It goes by the
// earlier one of two readings of the clock, as a wrong clock must not reveal anything.
func (c *Claims) ConcludeRounds(ctx context.Context, earlier, _ time.Time) error {
	var ids []string
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		ids, err = tx.ClaimsWithExpired(earlier)
		return err
	})
	for _, id := range ids {
		if e := c.store.Write(ctx, func(tx *store.Tx) error { return c.conclude(tx, id, earlier) }); !errors.Is(e, ErrNotFound) {
			err = errors.Join(err, e)
		}
	}
	return err
}

// RemoveUser takes a user who deletes the account out of all claims with other people, who keep the bets. The
// claims of the user without them stay for the caller to delete.
func (c *Claims) RemoveUser(tx *store.Tx, user int64) error {
	ids, err := tx.ClaimIDsOf(user)
	if err != nil {
		return err
	}
	for _, id := range ids {
		found, err := read(tx, id)
		if err != nil {
			return err
		}
		others := slices.DeleteFunc(slices.Clone(found.participants), func(p store.Participant) bool {
			return p.UserID == 0 || p.UserID == user
		})
		if len(others) == 0 {
			continue
		}
		if found.OwnerID == user { // whoever joined first, if possible of those who have not left
			slices.SortStableFunc(others, func(a, b store.Participant) int { return cmp.Compare(hasLeft(a), hasLeft(b)) })
			if err := tx.SetOwner(id, others[0].UserID); err != nil {
				return err
			}
			// Nobody else has typed the numbers of the guests, or may see them
			if err := guestsLeaveWaiting(tx, found); err != nil {
				return err
			}
		}
		participant := found.participant(user)
		if err := errors.Join(
			tx.ForgetInvitation(participant), // it can have the username
			tx.ForgetThoughts(participant),
			leaveWaiting(tx, found, participant),
			tx.ForgetUserIn(participant),
			tx.RaiseVersion(id),
		); err != nil {
			return err
		}
		if err := errors.Join(c.conclude(tx, id, c.now()), c.decide(tx, id, time.Time{})); err != nil {
			return err
		}
	}
	return nil
}

// leaveWaiting takes somebody out of the claim if the round has not started.
func leaveWaiting(tx *store.Tx, found claim, participant int64) error {
	if found.hasStarted() {
		return nil
	}
	return tx.DeleteParticipant(participant)
}

func guestsLeaveWaiting(tx *store.Tx, found claim) error {
	for _, p := range found.participants {
		if p.GuestName != "" {
			if err := leaveWaiting(tx, found, p.ID); err != nil {
				return err
			}
		}
	}
	return nil
}
