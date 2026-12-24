package claims

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Waiting is a round in which not everybody has answered yet. Of the others, one sees only whether they are
// ready.
type Waiting struct {
	Number      int64           `json:"number"`
	CreatedAt   int64           `json:"createdAt"`
	People      []WaitingPerson `json:"people"`
	Invitations []Invitation    `json:"invitations"` // of people who have not joined
}

type WaitingPerson struct {
	Participant int64  `json:"participant"`
	State       string `json:"state"`
	MaxBet      *int64 `json:"maxBet"` // null: hidden. The lowest one would be what the user really risks
}

const (
	ready  = "ready"
	noWord = "waiting" // no answer yet
	out    = "out"     // does not take part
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
	if round == nil {
		return nil
	}
	view := Waiting{
		Number: round.Number, CreatedAt: round.CreatedAt.Unix(),
		People: []WaitingPerson{}, Invitations: []Invitation{},
	}
	for _, b := range round.Bets {
		person := WaitingPerson{Participant: b.ParticipantID, State: ready}
		if c.maySee(viewer, c.participantWith(b.ParticipantID), round.ID) {
			person.MaxBet = &b.MaxBet
		}
		view.People = append(view.People, person)
	}
	for _, i := range c.invitations {
		if i.ParticipantID == 0 {
			view.Invitations = append(view.Invitations, viewOfInvitation(i, viewer == c.OwnerID, now))
		}
	}
	return &view
}

// Answer are new numbers for a waiting round, instead of those from before.
type Answer struct {
	Stamp
	Own    Bet         `json:"own"`
	Guests []GuestsBet `json:"guests"` // of the owner; who is left out keeps what they have
}

type GuestsBet struct {
	Participant int64 `json:"participant"`
	Bet
}

// SetAnswer replaces what the user has said in a waiting round. The others do not notice.
func (c *Claims) SetAnswer(ctx context.Context, viewer int64, id string, number int64, a Answer) (View, error) {
	return c.updateOwn(ctx, viewer, id, a.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		if found.isFrozen() {
			return ErrProposed
		}
		if !may.Answer {
			return ErrNotAllowed
		}
		bets := []GuestsBet{{found.participant(viewer), a.Own}}
		names := []string{"You"}
		for _, g := range a.Guests {
			i := slices.IndexFunc(found.participants, func(p store.Participant) bool {
				return p.ID == g.Participant && p.GuestName != ""
			})
			if i < 0 || !may.ManageRound {
				return invalid("You can only enter numbers for yourself and your guests.")
			}
			bets, names = append(bets, g), append(names, found.participants[i].GuestName)
		}
		for i, b := range bets {
			if err := checkBet(names[i], b.Bet, len(found.outcomes)); err != nil {
				return err
			}
			if err := tx.DeleteBet(round.ID, b.Participant); err != nil {
				return err
			}
			if err := c.addBet(tx, round.ID, b.Participant, b.Bet, a.after(round.CreatedAt, c.now()), found.outcomes); err != nil {
				return err
			}
		}
		return nil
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

// LeaveRound is for somebody who does not want to take part any more. As it is their first round, they leave
// the claim too, with everything they have entered.
func (c *Claims) LeaveRound(ctx context.Context, viewer int64, id string, number, version int64) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		found, may, err := load(tx, viewer, id)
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
		if err := errors.Join(
			tx.GiveBackInvitation(participant, c.now()), tx.DeleteParticipant(participant), tx.RaiseVersion(id),
		); err != nil {
			return err
		}
		if err := c.conclude(tx, id, c.now()); err != nil {
			return err
		}
		return c.decide(tx, id, time.Time{})
	})
}

// StartRound does not wait for those who have not answered.
func (c *Claims) StartRound(ctx context.Context, viewer int64, id string, number int64, s Stamp) (View, error) {
	return c.manage(ctx, viewer, id, s, func(tx *store.Tx, found claim) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		if found.isFrozen() {
			return ErrProposed
		}
		if len(round.Bets) < minPeople {
			return ErrTooFew
		}
		return tx.RevealRound(round.ID, c.now())
	})
}

// WithdrawRound makes a prediction of the wager again. The next first round has the same number, so it needs the
// version too.
func (c *Claims) WithdrawRound(ctx context.Context, viewer int64, id string, number, version int64) (View, error) {
	return c.manage(ctx, viewer, id, Stamp{Version: &version}, func(tx *store.Tx, found claim) error {
		round, err := found.waitingRound(number)
		if err != nil {
			return err
		}
		return endRound(tx, found, round)
	})
}

// manage is an update for whoever has proposed the waiting round.
func (c *Claims) manage(ctx context.Context, viewer int64, id string, s Stamp, fn func(*store.Tx, claim) error) (View, error) {
	return c.update(ctx, viewer, id, s, func(tx *store.Tx, found claim, may Rights) error {
		switch {
		case viewer != found.OwnerID:
			return ErrNotAllowed
		case !may.ManageRound:
			return ErrRoundOver
		}
		return fn(tx, found)
	})
}

// conclude reveals or ends a waiting round if nobody is missing any more. It must follow each change after
// which that can be so. An invitation is missing if it is open at the given time. While a result is proposed, the round
// goes on waiting.
func (c *Claims) conclude(tx *store.Tx, id string, at time.Time) error {
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	round := found.waiting()
	if round == nil || found.isFrozen() || slices.ContainsFunc(found.invitations, func(i store.Invitation) bool { return isOpen(i, at) }) {
		return nil
	}
	if err := tx.RaiseVersion(id); err != nil {
		return err
	}
	if len(round.Bets) >= minPeople {
		return tx.RevealRound(round.ID, c.now())
	}
	return endRound(tx, found, *round)
}

// endRound is for one that never starts. The numbers in it stay as private ones. Whoever came only for this round
// leaves again.
func endRound(tx *store.Tx, found claim, round store.Round) error {
	for _, p := range found.participants {
		if p.UserID != found.OwnerID && !found.hasBet(p.ID) {
			if err := tx.DeleteParticipant(p.ID); err != nil {
				return err
			}
		}
	}
	if !found.hasStarted() {
		if err := tx.SetStakes(found.ID, ""); err != nil {
			return err
		}
	}
	return tx.DeleteRound(round.ID)
}

// ConcludeRounds is for rounds that waited only for invitations that nobody has used in time. It goes by the
// earlier one of two readings of the clock, as a wrong clock must not reveal anything.
func (c *Claims) ConcludeRounds(ctx context.Context, earlier, _ time.Time) error {
	var ids []string
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		ids, err = tx.ClaimsWithoutMissing(earlier)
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
		if found.OwnerID == user { // whoever joined first
			if err := tx.SetOwner(id, others[0].UserID); err != nil {
				return err
			}
			// Nobody else has typed the numbers of the guests, or may see them
			for _, p := range found.participants {
				if p.GuestName != "" {
					if err := leaveWaiting(tx, found, p.ID); err != nil {
						return err
					}
				}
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

// leaveWaiting takes somebody out of the waiting round, and out of the claim if they have no other one.
func leaveWaiting(tx *store.Tx, found claim, participant int64) error {
	if round := found.waiting(); round != nil {
		if err := tx.DeleteBet(round.ID, participant); err != nil {
			return err
		}
	}
	if found.hasBet(participant) {
		return nil
	}
	return tx.DeleteParticipant(participant)
}
