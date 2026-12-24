package claims

import (
	"encoding/json"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// cancelLife is how long a proposal to cancel a round waits. An old yes must not become one to something that people
// know better by now: whoever has not answered yet could wait until they see who wins.
const cancelLife = 7 * 24 * time.Hour

// roundToCancel is the payload of a proposal.
type roundToCancel struct {
	Round int64 `json:"round"` // the id
}

// roundOf returns the round that a proposal is about, or an empty one.
func (c claim) roundOf(p store.Proposal) store.Round {
	var payload roundToCancel
	if err := json.Unmarshal(p.Payload, &payload); err != nil {
		return store.Round{}
	}
	for _, r := range c.rounds {
		if r.ID == payload.Round {
			return r
		}
	}
	return store.Round{}
}

// votersIn are those with an account in a round.
func (c claim) votersIn(r store.Round) []store.Participant {
	return slices.DeleteFunc(slices.Clone(c.participants), func(p store.Participant) bool {
		return p.UserID == 0 || betOf(r, p.ID) == nil
	})
}

// whyNotCancel says why somebody cannot propose to cancel a round now, or nil.
func (c claim) whyNotCancel(viewer int64, r store.Round) error {
	switch {
	case r.RevealedAt.IsZero() || !r.CancelledAt.IsZero():
		return invalid("This round cannot be cancelled.")
	case !isAmong(c.votersIn(r), viewer):
		return ErrNotAllowed
	case c.isFrozen():
		return ErrProposed // the others agree to what follows from all rounds together
	case c.proposal(store.CancelProposal) != nil:
		return ErrCancelProposed
	}
	return nil
}

// proposeToCancel asks the others in the round. It is also possible after the result: nobody loses anything without
// having said yes.
func (c *Claims) proposeToCancel(tx *store.Tx, viewer int64, found claim, n NewProposal) error {
	if n.Version == nil {
		return invalid("It is not known what you have seen.") // it can happen at once
	}
	i := slices.IndexFunc(found.rounds, func(r store.Round) bool { return r.Number == n.Round })
	if i < 0 {
		return invalid("There is no such round.")
	}
	round := found.rounds[i]
	if err := found.whyNotCancel(viewer, round); err != nil {
		return err
	}
	if len(found.votersIn(round)) == 1 {
		return c.cancelRound(tx, found, round)
	}
	payload, err := json.Marshal(roundToCancel{round.ID})
	if err != nil {
		return err
	}
	now := c.now()
	proposer := found.participant(viewer)
	proposal, err := tx.AddProposal(found.ID, store.Proposal{
		Kind: store.CancelProposal, ProposerID: proposer, Payload: payload, Explicit: true, CreatedAt: now, MadeAt: n.madeAt(now),
	})
	if err != nil {
		return err
	}
	return tx.SetVote(proposal, proposer, true)
}

// cancelRound leaves the numbers where they are: people have thought so, and go on being measured by it.
func (c *Claims) cancelRound(tx *store.Tx, found claim, r store.Round) error {
	if err := tx.CancelRound(r.ID, c.now()); err != nil {
		return err
	}
	for _, b := range r.Bets {
		if err := tx.SetScore(r.ID, b.ParticipantID, nil); err != nil {
			return err
		}
	}
	after, err := read(tx, found.ID)
	if err != nil {
		return err
	}
	return after.pay(tx) // the other rounds stay as they were agreed on
}

// decideToCancel follows each yes, and each account that is deleted. If nobody in the round has one any more, nobody
// has agreed either. A yes from too long ago does not count.
func (c *Claims) decideToCancel(tx *store.Tx, found claim, p store.Proposal) error {
	round := found.roundOf(p)
	voters := found.votersIn(round)
	isOver := isExpired(p, c.now())
	if !isOver && slices.ContainsFunc(voters, func(v store.Participant) bool { return !p.Votes[v.ID] }) {
		return nil
	}
	if err := errors.Join(tx.DeleteProposal(p.ID), tx.RaiseVersion(found.ID)); err != nil || isOver || len(voters) == 0 {
		return err
	}
	return c.cancelRound(tx, found, round)
}

func isExpired(p store.Proposal, at time.Time) bool {
	return p.Kind == store.CancelProposal && !at.Before(p.CreatedAt.Add(cancelLife))
}

// dropExpired is for a proposal about a round to which not all have agreed in time. The hourly work can be late, so
// each change of the claim does it first.
func dropExpired(tx *store.Tx, id string, at time.Time) (dropped bool, err error) {
	list, err := tx.Proposals(id)
	for _, p := range list {
		if isExpired(p, at) {
			err = errors.Join(err, tx.DeleteProposal(p.ID))
			dropped = true
		}
	}
	return dropped, err
}
