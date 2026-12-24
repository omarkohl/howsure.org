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
	// Counts is false if it started after the result was known, or is cancelled.
	Counts      bool   `json:"counts"`
	CancelledAt *int64 `json:"cancelledAt"`
	// MayCancel says whether the viewer can propose it now, or do it if nobody else in it has an account.
	MayCancel    bool               `json:"mayCancel"`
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

func (c claim) viewOfRound(viewer int64, r store.Round) Round {
	view := Round{
		Number: r.Number, CreatedAt: r.CreatedAt.Unix(), RevealedAt: r.RevealedAt.Unix(),
		Counts: r.Pays(), CancelledAt: secondsOf(r.CancelledAt), MayCancel: c.whyNotCancel(viewer, r) == nil,
	}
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
// anybody. Otherwise it waits for the others with an account.
type NewRound struct {
	Stamp
	Stakes      string          `json:"stakes"` // a later round has those of the first one
	Own         Bet             `json:"own"`
	Guests      []Guest         `json:"guests"`
	Invitations []NewInvitation `json:"invitations"`
}

// Bet is what one person says and risks. The lowest max bet of a round counts for everybody.
type Bet struct {
	Numbers
	MaxBet int64 `json:"maxBet"`
}

// Guest takes part in the claim already, or is a new one with a name.
type Guest struct {
	Participant int64  `json:"participant"`
	Name        string `json:"name"`
	Bet
}

// AddRound makes a wager of a prediction, or proposes another round of a wager.
func (c *Claims) AddRound(ctx context.Context, viewer int64, id string, r NewRound) (View, error) {
	return c.update(ctx, viewer, id, r.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		switch {
		case found.isFrozen():
			return ErrProposed
		case found.Result != nil:
			return ErrHasResult
		case len(found.rounds) > 0 && r.Version == nil:
			return ErrHasRound // the user may not know, for example from another device
		case found.waiting() != nil:
			return ErrRoundWaits
		case may.AddRound:
			return c.addFirstRound(tx, viewer, found, r)
		case may.ProposeRound:
			return c.addLaterRound(tx, viewer, found, r)
		}
		return ErrNotAllowed
	})
}

func (c *Claims) addFirstRound(tx *store.Tx, viewer int64, found claim, r NewRound) error {
	if err := checkRound(r, len(found.outcomes), found.participantOf(viewer).Username); err != nil {
		return err
	}
	if err := tx.SetStakes(found.ID, r.Stakes); err != nil {
		return err
	}
	now := c.now()
	revealed := now
	if len(r.Invitations) > 0 {
		revealed = time.Time{}
	}
	me := found.participant(viewer)
	round, err := tx.AddRound(found.ID, 1, me, now, revealed)
	if err != nil {
		return err
	}
	if err := c.addBet(tx, round, me, r.Own, r.Waited, found.outcomes); err != nil {
		return err
	}
	for _, guest := range r.Guests {
		participant, err := tx.AddGuest(found.ID, guest.Name)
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
	return c.invite(tx, viewer, found.ID, r.Invitations)
}

// addLaterRound asks all participants with an account, and whom the user invites. If there is nobody to ask, the
// round starts at once.
func (c *Claims) addLaterRound(tx *store.Tx, viewer int64, found claim, r NewRound) error {
	if r.Stakes != "" && r.Stakes != found.Stakes {
		return invalid("All rounds of a wager have the same unit.")
	}
	if err := checkBet("You", r.Own, len(found.outcomes)); err != nil {
		return err
	}
	me := found.participant(viewer)
	var others []int64
	for _, p := range found.participants {
		if p.UserID != 0 && p.ID != me {
			others = append(others, p.ID)
		}
	}
	if 1+len(others)+len(r.Guests)+len(r.Invitations) < minPeople {
		return tooMany
	}
	now := c.now()
	id, err := tx.AddRound(found.ID, int64(len(found.rounds)+1), me, now, time.Time{})
	if err != nil {
		return err
	}
	if err := c.addBet(tx, id, me, r.Own, r.Waited, found.outcomes); err != nil {
		return err
	}
	if err := c.setGuests(tx, viewer, found, store.Round{ID: id}, r.Guests, r.Waited); err != nil {
		return err
	}
	for _, p := range others {
		if err := tx.AddRoundMail(id, p); err != nil {
			return err
		}
	}
	if len(r.Invitations) > 0 {
		if err := c.invite(tx, viewer, found.ID, r.Invitations); err != nil {
			return err
		}
	}
	return c.conclude(tx, found.ID, now)
}

// setGuests stores what the owner enters for guests in a waiting round, also for new ones.
func (c *Claims) setGuests(tx *store.Tx, viewer int64, found claim, round store.Round, guests []Guest, w Waited) error {
	if len(guests) > 0 && viewer != found.OwnerID {
		return notYourGuest
	}
	taken := found.takenNames()
	people := found.people(c.now())
	seen := map[int64]bool{}
	for _, g := range guests {
		id := g.Participant
		if id == 0 {
			name, err := checkGuestName(g.Name, found.participantOf(viewer).Username, taken)
			if err != nil {
				return err
			}
			if people++; people > maxPeople {
				return tooMany
			}
			g.Name = name
			if id, err = tx.AddGuest(found.ID, name); err != nil {
				return err
			}
		} else {
			guest, ok := found.guest(id)
			if !ok || seen[id] {
				return notYourGuest
			}
			g.Name = guest.GuestName
			if err := tx.DeleteBet(round.ID, id); err != nil {
				return err
			}
		}
		seen[id] = true
		if err := checkBet(g.Name, g.Bet, len(found.outcomes)); err != nil {
			return err
		}
		if err := c.addBet(tx, round.ID, id, g.Bet, w, found.outcomes); err != nil {
			return err
		}
	}
	return nil
}

var notYourGuest = invalid("You can only enter numbers for yourself and your guests.")

func (c claim) guest(id int64) (store.Participant, bool) {
	i := slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == id && p.GuestName != "" })
	if i < 0 {
		return store.Participant{}, false
	}
	return c.participants[i], true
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
// or negative without a valid result: then nobody has a score or pays. Only for a result that somebody sets or takes
// back: neither another text of the claim nor a newer version of this code changes what people have agreed on.
func settle(tx *store.Tx, c claim, outcome int) error {
	for _, r := range c.rounds {
		scores := make([]*store.Score, len(r.Bets))
		if outcome >= 0 && r.Pays() {
			scores = c.scores(r, outcome)
		}
		for i := range r.Bets {
			if err := tx.SetScore(r.ID, r.Bets[i].ParticipantID, scores[i]); err != nil {
				return err
			}
			r.Bets[i].Score = scores[i]
		}
	}
	return c.pay(tx)
}

// pay says who pays whom, from what all have won and lost in all rounds together.
func (c claim) pay(tx *store.Tx) error {
	totals := make([]int64, len(c.participants))
	for _, r := range c.rounds {
		for _, b := range r.Bets {
			if b.Score != nil {
				person := slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == b.ParticipantID })
				totals[person] += b.Score.Payout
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
