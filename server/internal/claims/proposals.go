package claims

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	// silenceLife is how long somebody can think about a proposal before their silence is a yes.
	silenceLife = 7 * 24 * time.Hour
	// remindAfter is when those who have not voted are reminded.
	remindAfter = 5 * 24 * time.Hour
	// afterReminder is what is left from then on. The reminder can be late, after a stop or without a mail server.
	afterReminder = silenceLife - remindAfter
)

// Proposal waits for the consent of the others.
type Proposal struct {
	ID        int64           `json:"id"`
	Kind      string          `json:"kind"`
	Proposer  *int64          `json:"proposer"` // the participant; null: deleted the account
	CreatedAt int64           `json:"createdAt"`
	MadeAt    *int64          `json:"madeAt"` // null: at once
	Voters    []Voter         `json:"voters"`
	Result    *ProposedResult `json:"result"` // for this kind
}

type Voter struct {
	Participant int64 `json:"participant"`
	Agrees      *bool `json:"agrees"` // null: has not voted
	// SilentUntil is when their silence becomes a yes, at the earliest. Null: never, or they have voted.
	SilentUntil *int64 `json:"silentUntil"`
}

// ProposedResult is stored like this too.
type ProposedResult struct {
	Outcome *int64 `json:"outcome"` // null: no valid result
	KnownOn string `json:"knownOn"`
	KnownAt int64  `json:"knownAt"`
	// AllRounds: also those count that have started after the result was known
	AllRounds bool `json:"allRounds"`
}

func (r ProposedResult) stored() store.Result {
	result := store.Result{KnownOn: r.KnownOn, KnownAt: time.Unix(r.KnownAt, 0)}
	if r.Outcome != nil {
		result.OutcomeID = *r.Outcome
	}
	return result
}

// NewProposal has the fields of its kind.
type NewProposal struct {
	Stamp
	Kind   string             `json:"kind"`
	Result *NewProposedResult `json:"result"`
}

type NewProposedResult struct {
	Outcome   Nullable[int64] `json:"outcome"`
	KnownOn   string          `json:"knownOn"`
	KnownAt   *int64          `json:"knownAt"`
	AllRounds bool            `json:"allRounds"`
}

// voters are those who have a bet. The others in a waiting round only want to take part.
func (c claim) voters() []store.Participant {
	list := slices.DeleteFunc(slices.Clone(c.participants), func(p store.Participant) bool {
		return p.UserID == 0 || !c.hasBet(p.ID)
	})
	if len(list) == 0 {
		list = append(list, c.participantOf(c.OwnerID))
	}
	return list
}

// hasBet says whether somebody takes part in a round that has started.
func (c claim) hasBet(participant int64) bool {
	return slices.ContainsFunc(c.rounds, func(r store.Round) bool {
		return !r.RevealedAt.IsZero() && slices.ContainsFunc(r.Bets, func(b store.Bet) bool { return b.ParticipantID == participant })
	})
}

// decidesAlone says whether nobody else has a say about the result. Whoever only waits to join has none.
func (c claim) decidesAlone(user int64) bool {
	voters := c.voters()
	return len(voters) == 1 && voters[0].UserID == user && (c.waiting() == nil || c.hasStarted())
}

func (c claim) isVoter(user int64) bool {
	return slices.ContainsFunc(c.voters(), func(p store.Participant) bool { return p.UserID == user })
}

func (c claim) proposal(kind string) *store.Proposal {
	i := slices.IndexFunc(c.proposals, func(p store.Proposal) bool { return p.Kind == kind })
	if i < 0 {
		return nil
	}
	return &c.proposals[i]
}

func isDisputed(p store.Proposal) bool {
	for _, agrees := range p.Votes {
		if !agrees {
			return true
		}
	}
	return false
}

// isFrozen: while the others decide about the result, nobody bets on it, and nothing hidden becomes visible.
func (c claim) isFrozen() bool { return c.proposal(store.ResultProposal) != nil }

// whyNoResult says why nobody can propose a result now, or nil.
func (c claim) whyNoResult(viewer int64) error {
	open := c.proposal(store.ResultProposal)
	switch {
	case !c.isVoter(viewer):
		return ErrNotAllowed
	case c.waiting() != nil && !c.hasStarted():
		return ErrRoundWaits
	case open != nil && !isDisputed(*open):
		return ErrProposed
	}
	return nil
}

// hasStarted says whether there is a round that counts, not only one that waits.
func (c claim) hasStarted() bool {
	return slices.ContainsFunc(c.rounds, func(r store.Round) bool { return !r.RevealedAt.IsZero() })
}

// silentUntil is when the silence of somebody is a yes, or zero for never. Whoever has said no to a result of
// this claim is asked about any other one too.
func silentUntil(p store.Proposal, voter store.Participant, now time.Time) time.Time {
	if p.Explicit || voter.HasDisputed {
		return time.Time{}
	}
	until := p.CreatedAt.Add(silenceLife)
	reminded := p.Reminded[voter.ID]
	if reminded.IsZero() && now.After(p.CreatedAt.Add(remindAfter)) {
		reminded = now // at the earliest
	}
	if later := reminded.Add(afterReminder); later.After(until) {
		return later
	}
	return until
}

// isSilent says whether somebody has had the reminder and enough time after it.
func isSilent(p store.Proposal, voter store.Participant, at time.Time) bool {
	until := silentUntil(p, voter, at)
	return !until.IsZero() && !p.Reminded[voter.ID].IsZero() && !at.Before(until)
}

func (c claim) viewOfProposals(now time.Time) []Proposal {
	list := []Proposal{}
	for _, p := range c.proposals {
		view := Proposal{ID: p.ID, Kind: p.Kind, CreatedAt: p.CreatedAt.Unix(), MadeAt: secondsOf(p.MadeAt)}
		if p.ProposerID != 0 {
			view.Proposer = &p.ProposerID
		}
		for _, v := range c.voters() {
			voter := Voter{Participant: v.ID}
			if agrees, ok := p.Votes[v.ID]; ok {
				voter.Agrees = &agrees
			} else {
				voter.SilentUntil = secondsOf(silentUntil(p, v, now))
			}
			view.Voters = append(view.Voters, voter)
		}
		if result, err := resultOf(p); err == nil {
			view.Result = &result
		}
		list = append(list, view)
	}
	return list
}

func resultOf(p store.Proposal) (r ProposedResult, err error) {
	return r, json.Unmarshal(p.Payload, &r)
}

// Propose asks the others. If nobody else has a say, it is accepted at once.
func (c *Claims) Propose(ctx context.Context, viewer int64, id string, n NewProposal) (View, error) {
	return c.update(ctx, viewer, id, n.Stamp, func(tx *store.Tx, found claim, _ Rights) error {
		if n.Kind != store.ResultProposal || n.Result == nil {
			return invalid("It is not known what you propose.")
		}
		if err := found.whyNoResult(viewer); err != nil {
			return err
		}
		now := c.now()
		happened, err := found.check(NewResult{n.Stamp, n.Result.Outcome, n.Result.KnownOn, n.Result.KnownAt}, now)
		if err != nil {
			return err
		}
		voters := found.voters()
		if found.decidesAlone(viewer) {
			return c.setResult(tx, found, happened, true)
		}
		proposed := ProposedResult{KnownOn: happened.KnownOn, KnownAt: happened.KnownAt.Unix(), AllRounds: n.Result.AllRounds}
		if happened.OutcomeID != 0 {
			proposed.Outcome = &happened.OutcomeID
		}
		if found.hasThis(proposed) {
			return invalid("This is the result already.")
		}
		payload, err := json.Marshal(proposed)
		if err != nil {
			return err
		}
		if old := found.proposal(store.ResultProposal); old != nil {
			if err := tx.DeleteProposal(old.ID); err != nil { // disputed
				return err
			}
		}
		proposer := found.participant(viewer)
		proposal, err := tx.AddProposal(id, store.Proposal{
			Kind: store.ResultProposal, ProposerID: proposer, Payload: payload,
			Explicit:  found.Result != nil || n.Result.AllRounds && found.hasLateRound(happened.KnownAt),
			CreatedAt: now, MadeAt: n.madeAt(now),
		})
		if err != nil {
			return err
		}
		for _, v := range voters {
			if v.ID != proposer {
				err = errors.Join(err, tx.AddProposalMail(proposal, v.ID, false))
			}
		}
		if round := found.waiting(); round != nil {
			err = errors.Join(err, tx.FreezeRound(round.ID, now))
		}
		return errors.Join(err, tx.SetVote(proposal, proposer, true))
	})
}

// hasThis says whether a proposal would change nothing.
func (c claim) hasThis(p ProposedResult) bool {
	if c.Result == nil || p.stored().OutcomeID != c.Result.OutcomeID || p.KnownOn != c.Result.KnownOn {
		return false
	}
	return !slices.ContainsFunc(c.rounds, func(r store.Round) bool {
		return !r.RevealedAt.IsZero() && r.Counts != (p.AllRounds || !isLate(r, time.Unix(p.KnownAt, 0)))
	})
}

// isLate says whether a round has started when the result was known already.
func isLate(r store.Round, known time.Time) bool { return r.RevealedAt.After(known) }

func (c claim) hasLateRound(known time.Time) bool {
	return slices.ContainsFunc(c.rounds, func(r store.Round) bool { return isLate(r, known) })
}

// Vote names the proposal, so a late yes never confirms another one.
type Vote struct {
	Key
	Agree *bool `json:"agree"`
}

func (c *Claims) SetVote(ctx context.Context, viewer int64, id string, proposal int64, v Vote) (View, error) {
	return c.update(ctx, viewer, id, Stamp{Key: v.Key}, func(tx *store.Tx, found claim, _ Rights) error {
		if v.Agree == nil {
			return invalid("Say whether you agree.")
		}
		if !found.isVoter(viewer) {
			return ErrNotAllowed
		}
		if _, err := found.openProposal(proposal); err != nil {
			return err
		}
		voter := found.participant(viewer)
		if err := tx.SetVote(proposal, voter, *v.Agree); err != nil {
			return err
		}
		if !*v.Agree {
			return tx.ForgetReminders(proposal)
		}
		return c.decide(tx, id, time.Time{})
	})
}

// thawTime is how long a round that waited while a result was proposed cannot start after that.
const thawTime = 2 * 24 * time.Hour

// WithdrawProposal is only for whoever has made it. A round that waits does not start with it: nobody could change
// their numbers in the meantime, and whoever withdraws may not know that nobody is missing any more.
func (c *Claims) WithdrawProposal(ctx context.Context, viewer int64, id string, proposal int64) (View, error) {
	return c.update(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim, _ Rights) error {
		open, err := found.openProposal(proposal)
		if err != nil {
			return err
		}
		if open.ProposerID != found.participant(viewer) {
			return ErrNotAllowed
		}
		if err := tx.DeleteProposal(proposal); err != nil {
			return err
		}
		if round := found.waiting(); round != nil {
			return tx.ThawRound(round.ID, c.now(), c.now().Add(thawTime))
		}
		return nil
	})
}

func (c claim) openProposal(id int64) (store.Proposal, error) {
	for _, p := range c.proposals {
		if p.ID == id {
			return p, nil
		}
	}
	return store.Proposal{}, ErrProposalOver
}

// decide accepts a proposed result if nobody has to answer any more. It must follow each change after which that can
// be so. Silence counts as of the given time, which is zero if this is not about silence.
func (c *Claims) decide(tx *store.Tx, id string, at time.Time) error {
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	p := found.proposal(store.ResultProposal)
	if p == nil {
		return nil
	}
	for _, v := range found.voters() {
		if agrees, voted := p.Votes[v.ID]; !agrees && (voted || !isSilent(*p, v, at)) {
			return nil
		}
	}
	result, err := resultOf(*p)
	if err != nil {
		return err
	}
	accepted := result.stored()
	accepted.SetAt, accepted.MadeAt = p.CreatedAt, p.MadeAt // when somebody has said it, as without others
	return errors.Join(tx.RaiseVersion(id), c.setResult(tx, found, accepted, result.AllRounds))
}

// setResult is the only place where a result begins to count. It ends what waits.
func (c *Claims) setResult(tx *store.Tx, found claim, r store.Result, allRounds bool) error {
	if p := found.proposal(store.ResultProposal); p != nil {
		if err := tx.DeleteProposal(p.ID); err != nil {
			return err
		}
	}
	if round := found.waiting(); round != nil {
		if err := endRound(tx, found, *round); err != nil {
			return err
		}
	}
	for _, round := range found.rounds {
		if err := tx.SetCounts(round.ID, allRounds || !isLate(round, r.KnownAt)); err != nil {
			return err
		}
	}
	if err := tx.SetResult(found.ID, r); err != nil {
		return err
	}
	after, err := read(tx, found.ID)
	if err != nil {
		return err
	}
	return settle(tx, after, after.position(r.OutcomeID))
}

// CheckProposals reminds those who have not voted, and accepts what they have been silent about for long enough. It
// goes by the earlier one of two readings of the clock, as a wrong clock must not decide anything.
func (c *Claims) CheckProposals(ctx context.Context, earlier, _ time.Time) error {
	var ids []string
	err := c.store.Read(ctx, func(tx *store.Tx) (err error) {
		ids, err = tx.ClaimsWithProposals()
		return err
	})
	for _, id := range ids {
		if e := c.store.Write(ctx, func(tx *store.Tx) error {
			return errors.Join(remind(tx, id, earlier), c.decide(tx, id, earlier))
		}); !errors.Is(e, ErrNotFound) {
			err = errors.Join(err, e)
		}
	}
	return err
}

// remind lets a mail go out to each person who has not voted, once. Not during a dispute: until it ends, the others
// cannot change anything.
func remind(tx *store.Tx, id string, at time.Time) error {
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	p := found.proposal(store.ResultProposal)
	if p == nil || isDisputed(*p) || at.Before(p.CreatedAt.Add(remindAfter)) {
		return nil
	}
	for _, v := range found.voters() {
		_, voted := p.Votes[v.ID]
		if _, reminded := p.Reminded[v.ID]; voted || reminded {
			continue
		}
		if err := tx.AddProposalMail(p.ID, v.ID, true); err != nil {
			return err
		}
	}
	return nil
}
