package claims

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"slices"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// A public link lets anybody read a claim, without an account. All with an account who take part have to agree to it, and
// each of them can end it. It ends by itself when somebody else with an account comes, who has not agreed: see
// AddParticipant and GiveGuestPlace in the store.

// ErrPublicLinkOver does not say whether there was one.
var ErrPublicLinkOver = errors.New("no such public link, or not any more")

// PublicLink is what those who take part see of it.
type PublicLink struct {
	Token     string `json:"token"`
	Notes     bool   `json:"notes"`
	CreatedAt int64  `json:"createdAt"`
}

// NewLink is the payload of a proposal too.
type NewLink struct {
	// Notes can be read too. Only for somebody who decides alone: they are the ones who have typed them.
	Notes bool `json:"notes"`
}

func viewOfLink(l *store.PublicLink) *PublicLink {
	if l == nil {
		return nil
	}
	return &PublicLink{l.Token, l.Notes, l.CreatedAt.Unix()}
}

// whyNoLink says why nobody can propose a public link now, or nil.
func (c claim) whyNoLink() error {
	if c.waiting() != nil {
		return ErrRoundWaits // whoever joins would have to agree too
	}
	return c.whyNoQuestion()
}

// proposeLink asks all with an account. Silence is no yes, as anybody can get the link.
func (c *Claims) proposeLink(tx *store.Tx, viewer int64, found claim, n NewProposal) error {
	if n.Link == nil {
		return invalid("It is not known what you propose.")
	}
	if err := found.whyNoLink(); err != nil {
		return err
	}
	if len(found.accounts()) == 1 {
		return c.setLink(tx, found, *n.Link)
	}
	switch {
	case found.link != nil:
		return invalid("There is a public link already.")
	case n.Link.Notes:
		return invalid("The notes of others cannot be public.")
	}
	return c.ask(tx, viewer, found, n, n.Link, true)
}

// setLink keeps the link that there is, if only the notes are different.
func (c *Claims) setLink(tx *store.Tx, found claim, n NewLink) error {
	link := store.PublicLink{Token: rand.Text(), CreatedAt: c.now()}
	if found.link != nil {
		link = *found.link
	}
	link.Notes = n.Notes
	return tx.SetPublicLink(found.ID, link)
}

func linkOf(p store.Proposal) (n NewLink, err error) {
	return n, json.Unmarshal(p.Payload, &n)
}

// RenewLink ends the old link. Nobody has to agree again: the claim is as public as before.
func (c *Claims) RenewLink(ctx context.Context, viewer int64, id string) (View, error) {
	return c.setLog(ctx, viewer, id, func(tx *store.Tx, found claim, _ Rights) error {
		if found.link == nil {
			return ErrPublicLinkOver // somebody else has ended it
		}
		link := *found.link
		link.Token = rand.Text()
		return tx.SetPublicLink(id, link)
	})
}

// EndLink is for each who takes part, at any time. For another one, all have to agree again.
func (c *Claims) EndLink(ctx context.Context, viewer int64, id string) (View, error) {
	return c.setLog(ctx, viewer, id, func(tx *store.Tx, _ claim, _ Rights) error { return tx.DeletePublicLink(id) })
}

// PublicView is a claim as anybody with the link sees it. It is a type of its own, and not a part of View, so that nothing
// new gets into it by accident. People, outcomes and entries are numbered from 1, as their ids are the same elsewhere.
type PublicView struct {
	Text         string          `json:"text"`
	Details      string          `json:"details"`
	ExpectedOn   *string         `json:"expectedOn"`
	EditedAt     *int64          `json:"editedAt"`
	EditedMadeAt *int64          `json:"editedMadeAt"`
	Stakes       *string         `json:"stakes"` // null: a prediction
	Outcomes     []store.Outcome `json:"outcomes"`
	People       []PublicPerson  `json:"people"`
	Entries      []PublicEntry   `json:"entries"`
	Rounds       []PublicRound   `json:"rounds"` // at most one: the bet, once it has started
	// Waiting: it is to become a wager, and not everybody has answered. Then there are no numbers and no people.
	Waiting bool    `json:"waiting"`
	Result  *Result `json:"result"`
	// Proposed: somebody has said what happened, and not all have agreed
	Proposed    bool               `json:"proposed"`
	Settlements []PublicSettlement `json:"settlements"`
	Versions    []OldText          `json:"versions"`
}

type PublicPerson struct {
	ID int64 `json:"id"`
	// Name is the display name, or what a guest is called. Null if there is none: a username would tell who it is.
	Name *string `json:"name"`
	// Score is only for a prediction.
	Score *float64 `json:"score"`
}

type PublicEntry struct {
	ID            int64   `json:"id"`
	Person        int64   `json:"person"`
	Round         *int64  `json:"round"`
	CreatedAt     int64   `json:"createdAt"`
	MadeAt        *int64  `json:"madeAt"`
	Probabilities []int64 `json:"probabilities"`
	Note          string  `json:"note"` // empty if the notes are not public
}

type PublicRound struct {
	Number      int64       `json:"number"`
	CreatedAt   int64       `json:"createdAt"`
	RevealedAt  int64       `json:"revealedAt"`
	Counts      bool        `json:"counts"`
	CancelledAt *int64      `json:"cancelledAt"`
	Bets        []PublicBet `json:"bets"`
}

type PublicBet struct {
	Person int64    `json:"person"`
	MaxBet int64    `json:"maxBet"`
	Brier  *float64 `json:"brier"`
	Payout *int64   `json:"payout"`
}

type PublicSettlement struct {
	From       int64  `json:"from"`
	To         int64  `json:"to"`
	Amount     int64  `json:"amount"`
	ReceivedAt *int64 `json:"receivedAt"`
}

// Public returns ErrPublicLinkOver if the link does not work.
func (c *Claims) Public(ctx context.Context, token string) (view PublicView, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		found, err := withPublicLink(tx, token)
		if err != nil {
			return err
		}
		view = found.public()
		return nil
	})
	return view, err
}

// withPublicLink returns ErrPublicLinkOver if the link does not work.
func withPublicLink(tx *store.Tx, token string) (claim, error) {
	id, err := tx.ClaimWithPublicLink(token)
	if errors.Is(err, store.ErrNotFound) {
		return claim{}, ErrPublicLinkOver
	} else if err != nil {
		return claim{}, err
	}
	return read(tx, id)
}

// isPublic: in a wager, those with a bet. Otherwise it is the prediction of the owner.
func (c claim) isPublic(p store.Participant) bool {
	if len(c.rounds) == 0 {
		return p.UserID == c.OwnerID
	}
	return c.hasBet(p.ID)
}

// public must only be called for a claim with a link.
func (c claim) public() PublicView {
	v := PublicView{
		Text: c.Text, Details: c.Details, ExpectedOn: orNull(c.ExpectedOn), EditedAt: secondsOf(c.EditedAt),
		EditedMadeAt: secondsOf(c.EditedMadeAt), Stakes: orNull(c.Stakes), Waiting: c.waiting() != nil, Result: viewOf(c.Result),
		Proposed: c.proposal(store.ResultProposal) != nil,
		Outcomes: []store.Outcome{}, People: []PublicPerson{}, Entries: []PublicEntry{}, Rounds: []PublicRound{},
		Settlements: []PublicSettlement{}, Versions: []OldText{},
	}
	for i, o := range c.outcomes {
		number := int64(i + 1)
		v.Outcomes = append(v.Outcomes, store.Outcome{ID: number, Label: o.Label})
		if v.Result != nil && c.Result.OutcomeID == o.ID {
			v.Result.Outcome = &number
		}
	}
	for _, old := range c.versions {
		if old.ReplacedAt.After(c.link.CreatedAt) { // as for a group
			v.Versions = append(v.Versions, OldText{old.Text, old.Details, old.Labels, old.ReplacedAt.Unix()})
		}
	}
	if v.Waiting {
		return v
	}
	numbers := map[int64]int64{} // of the people by id
	for _, p := range c.participants {
		if !c.isPublic(p) {
			continue
		}
		person := PublicPerson{ID: int64(len(numbers) + 1), Name: orNull(p.GuestName + p.DisplayName)}
		if len(c.rounds) == 0 {
			person.Score = c.score(p.UserID)
		}
		numbers[p.ID] = person.ID
		v.People = append(v.People, person)
	}
	for _, r := range c.rounds {
		round := PublicRound{
			Number: r.Number, CreatedAt: r.CreatedAt.Unix(), RevealedAt: r.RevealedAt.Unix(), Counts: r.Pays(),
			CancelledAt: secondsOf(r.CancelledAt),
		}
		for _, b := range r.Bets {
			bet := PublicBet{Person: numbers[b.ParticipantID], MaxBet: b.MaxBet}
			if b.Score != nil {
				bet.Brier, bet.Payout = brierOf(b.Score.Brier), &b.Score.Payout
			}
			round.Bets = append(round.Bets, bet)
		}
		v.Rounds = append(v.Rounds, round)
	}
	for _, e := range c.entries {
		// In a wager, what somebody writes down beside it is only for them
		if len(c.rounds) > 0 && e.RoundID == 0 || numbers[e.ParticipantID] == 0 {
			continue
		}
		entry := PublicEntry{
			ID: int64(len(v.Entries) + 1), Person: numbers[e.ParticipantID], CreatedAt: e.CreatedAt.Unix(),
			MadeAt: secondsOf(e.MadeAt), Probabilities: e.Probabilities,
		}
		if i := slices.IndexFunc(c.rounds, func(r store.Round) bool { return r.ID == e.RoundID }); i >= 0 {
			entry.Round = &c.rounds[i].Number
		}
		if c.link.Notes {
			entry.Note = e.Note
		}
		v.Entries = append(v.Entries, entry)
	}
	for _, s := range c.settlements {
		v.Settlements = append(v.Settlements, PublicSettlement{numbers[s.FromID], numbers[s.ToID], s.Amount, secondsOf(s.ReceivedAt)})
	}
	return v
}
