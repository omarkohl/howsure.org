package claims

import "github.com/omarkohl/howsure.org/server/internal/store"

// PersonalBet is what somebody in a wager has said, and what came of it, to compare people in a list. There is none before the
// start: until then, nobody sees the numbers of the others.
type PersonalBet struct {
	Party
	Probabilities []int64  `json:"probabilities"`
	Brier         *float64 `json:"brier"` // both null without a valid result, or if the wager is cancelled
	Payout        *int64   `json:"payout"`
}

func saidIn(bets []store.SummaryBet, viewer int64) []PersonalBet {
	list := []PersonalBet{}
	for _, b := range bets {
		p := b.Participant()
		said := PersonalBet{Party: Party{kindOf(p, viewer), personOf(p)}, Probabilities: b.Probabilities, Payout: b.Payout}
		if b.Brier != nil {
			said.Brier = brierOf(*b.Brier)
		}
		list = append(list, said)
	}
	return list
}

func (c claim) said(viewer int64) []PersonalBet {
	list := []PersonalBet{}
	for _, r := range c.rounds {
		if r.RevealedAt.IsZero() {
			continue
		}
		for _, b := range r.Bets {
			p := c.participantWith(b.ParticipantID)
			if !c.isShownIn(p) {
				continue
			}
			said := PersonalBet{Party: Party{kindOf(p, viewer), personOf(p)}, Probabilities: []int64{}}
			for _, e := range c.entries {
				if e.RoundID == r.ID && e.ParticipantID == p.ID {
					said.Probabilities = e.Probabilities
				}
			}
			if b.Score != nil {
				said.Brier, said.Payout = brierOf(b.Score.Brier), &b.Score.Payout
			}
			list = append(list, said)
		}
	}
	return list
}

func brierOf(stored int64) *float64 {
	brier := float64(stored) / (certain * certain)
	return &brier
}
