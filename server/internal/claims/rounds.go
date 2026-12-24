package claims

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/scoring"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Round is a bet between the participants of a claim. Their numbers are the entries with its number.
type Round struct {
	Number     int64 `json:"number"`
	CreatedAt  int64 `json:"createdAt"`
	RevealedAt int64 `json:"revealedAt"` // since then everybody sees the numbers, and the bet counts
	// Counts is false if it started after the result was known.
	Counts       bool               `json:"counts"`
	Participants []RoundParticipant `json:"participants"`
}

// RoundParticipant has a score and a payout only while the claim has a valid result.
type RoundParticipant struct {
	Participant int64    `json:"participant"`
	MaxBet      int64    `json:"maxBet"`
	Brier       *float64 `json:"brier"`
	Payout      *int64   `json:"payout"`
}

// Settlement is a payment from one participant to another.
type Settlement struct {
	From   int64 `json:"from"`
	To     int64 `json:"to"`
	Amount int64 `json:"amount"`
}

func viewOfRound(r store.Round) Round {
	view := Round{Number: r.Number, CreatedAt: r.CreatedAt.Unix(), RevealedAt: r.RevealedAt.Unix(), Counts: r.Counts}
	for _, b := range r.Bets {
		p := RoundParticipant{Participant: b.ParticipantID, MaxBet: b.MaxBet}
		if b.Score != nil {
			brier := float64(b.Score.Brier) / (certain * certain)
			p.Brier, p.Payout = &brier, &b.Score.Payout
		}
		view.Participants = append(view.Participants, p)
	}
	return view
}

// NewRound counts at once if there are only guests: the user has typed everything, so nothing is hidden from
// anybody. With invitations it waits for these people.
type NewRound struct {
	Stamp
	Stakes      string          `json:"stakes"`
	Own         Bet             `json:"own"`
	Guests      []Guest         `json:"guests"`
	Invitations []NewInvitation `json:"invitations"`
}

// Bet is what one person says and risks. The lowest max bet of a round counts for everybody.
type Bet struct {
	Numbers
	MaxBet int64 `json:"maxBet"`
}

type Guest struct {
	Name string `json:"name"`
	Bet
}

// AddRound makes a wager of a prediction.
func (c *Claims) AddRound(ctx context.Context, viewer int64, id string, r NewRound) (View, error) {
	return c.update(ctx, viewer, id, r.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		switch {
		case found.isFrozen():
			return ErrProposed
		case found.Result != nil:
			return ErrHasResult
		case len(found.rounds) > 0:
			return ErrHasRound
		case !may.AddRound:
			return ErrNotAllowed
		}
		if err := checkRound(r, len(found.outcomes), found.participantOf(viewer).Username); err != nil {
			return err
		}
		if err := tx.SetStakes(id, r.Stakes); err != nil {
			return err
		}
		now := c.now()
		revealed := now
		if len(r.Invitations) > 0 {
			revealed = time.Time{}
		}
		round, err := tx.AddRound(id, 1, now, revealed)
		if err != nil {
			return err
		}
		if err := c.addBet(tx, round, found.participant(viewer), r.Own, r.Waited, found.outcomes); err != nil {
			return err
		}
		for _, guest := range r.Guests {
			participant, err := tx.AddGuest(id, guest.Name)
			if err != nil {
				return err
			}
			if err := c.addBet(tx, round, participant, guest.Bet, r.Waited, found.outcomes); err != nil {
				return err
			}
		}
		if len(r.Invitations) == 0 {
			return nil
		}
		return c.invite(tx, viewer, id, r.Invitations)
	})
}

func (c *Claims) addBet(tx *store.Tx, round, participant int64, b Bet, w Waited, outcomes []store.Outcome) error {
	now := c.now()
	return errors.Join(
		tx.AddBet(round, store.Bet{ParticipantID: participant, MaxBet: b.MaxBet}),
		tx.AddEntry(store.Entry{
			ParticipantID: participant,
			RoundID:       round,
			Probabilities: b.Probabilities,
			Note:          b.Note,
			CreatedAt:     now,
			MadeAt:        w.madeAt(now),
		}, outcomes))
}

// settle stores what the result means for the bets. outcome is the position of the one that happened,
// or negative without a valid result: then nobody has a score or pays.
func settle(tx *store.Tx, c claim, outcome int) error {
	totals := make([]int64, len(c.participants))
	for _, r := range c.rounds {
		scores := make([]*store.Score, len(r.Bets))
		if outcome >= 0 && r.Counts {
			scores = c.scores(r, outcome)
		}
		for i, b := range r.Bets {
			if err := tx.SetScore(r.ID, b.ParticipantID, scores[i]); err != nil {
				return err
			}
			if scores[i] != nil {
				person := slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == b.ParticipantID })
				totals[person] += scores[i].Payout
			}
		}
	}
	var settlements []store.Settlement
	for _, s := range scoring.Settlements(totals) {
		settlements = append(settlements, store.Settlement{
			FromID: c.participants[s.From].ID, ToID: c.participants[s.To].ID, Amount: s.Amount,
		})
	}
	return tx.ReplaceSettlements(c.ID, settlements)
}

// scores has one for each bet of a round.
func (c claim) scores(r store.Round, outcome int) (scores []*store.Score) {
	var bets []scoring.Bet
	for _, b := range r.Bets {
		entry := c.entries[slices.IndexFunc(c.entries, func(e store.Entry) bool {
			return e.RoundID == r.ID && e.ParticipantID == b.ParticipantID
		})]
		bets = append(bets, scoring.Bet{MaxBet: b.MaxBet, Brier: scoring.Brier(entry.Probabilities, outcome)})
	}
	for i, payout := range scoring.Payouts(c.Text, bets) {
		scores = append(scores, &store.Score{Brier: bets[i].Brier, Payout: payout})
	}
	return scores
}
