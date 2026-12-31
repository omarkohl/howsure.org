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

func (c claim) viewOfRound(viewer int64, r store.Round) Round {
	view := Round{
		Number: r.Number, CreatedAt: r.CreatedAt.Unix(), RevealedAt: r.RevealedAt.Unix(),
		Counts: r.Pays(), CancelledAt: secondsOf(r.CancelledAt), MayCancel: c.whyNotCancel(viewer, r) == nil,
	}
	for _, b := range r.Bets {
		p := RoundParticipant{Participant: b.ParticipantID, MaxBet: b.MaxBet}
		if b.Score != nil {
			p.Brier, p.Payout = brierOf(b.Score.Brier), &b.Score.Payout
		}
		view.Participants = append(view.Participants, p)
	}
	return view
}

// NewRound counts at once if there are only guests: the user has typed everything, so nothing is hidden from
// anybody. Otherwise it waits for the others with an account.
type NewRound struct {
	Stamp
	Dated                       // only with guests alone: whoever answers themselves does so now
	Stakes      string          `json:"stakes"`
	Own         Bet             `json:"own"`
	Guests      []Guest         `json:"guests"`
	Invitations []NewInvitation `json:"invitations"`
	Groups      []string        `json:"groups"` // that see the wager. Later, all have to agree
	// onlyRecorded: the user has no bet, see Better
	onlyRecorded bool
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
	// Invitation: somebody who was invited to a waiting round, has not joined, and lets the owner type their numbers
	Invitation int64 `json:"invitation"`
	Bet
}

// AddRound makes a wager of a prediction. It has one round only: whoever wants to bet again copies it.
func (c *Claims) AddRound(ctx context.Context, viewer int64, id string, r NewRound) (View, error) {
	return c.update(ctx, viewer, id, r.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		switch {
		case found.Result != nil:
			return ErrHasResult
		case len(found.rounds) > 0:
			return ErrHasRound // the user may not know, for example from another device
		case !may.AddRound:
			return ErrNotAllowed
		}
		return c.addRound(tx, viewer, found, r)
	})
}

func (c *Claims) addRound(tx *store.Tx, viewer int64, found claim, r NewRound) error {
	now := c.now()
	if err := errors.Join(r.check(now), checkRound(r, len(found.outcomes), found.participantOf(viewer).Username)); err != nil {
		return err
	}
	if r.At != nil && len(r.Invitations) > 0 {
		return invalid("A wager for which people are invited begins now, not in the past.")
	}
	if err := tx.SetStakes(found.ID, r.Stakes); err != nil {
		return err
	}
	made := r.madeAt(r.Waited, now)
	revealed := startOf(made, now)
	if len(r.Invitations) > 0 {
		revealed = time.Time{}
	}
	me := found.participant(viewer)
	round, err := tx.AddRound(found.ID, now, revealed)
	if err != nil {
		return err
	}
	if err := c.addBet(tx, round, me, r.Own, made, found.outcomes); err != nil {
		return err
	}
	for _, guest := range r.Guests {
		participant, err := tx.AddGuest(found.ID, guest.Name)
		if err != nil {
			return err
		}
		if err := c.addBet(tx, round, participant, guest.Bet, made, found.outcomes); err != nil {
			return err
		}
	}
	if err := c.shareWith(tx, viewer, found.ID, r.Groups); err != nil || len(r.Invitations) == 0 {
		return err
	}
	return c.invite(tx, viewer, found.ID, r.Invitations)
}

// startOf is when a bet began that nobody has to join: when it was made, also if the server hears of it later. So it still
// counts if the result was known in the meantime.
func startOf(made, now time.Time) time.Time {
	if made.IsZero() {
		return now
	}
	return made
}

// setGuests stores what the owner enters for guests in a waiting round, also for new ones.
func (c *Claims) setGuests(tx *store.Tx, viewer int64, found claim, round store.Round, guests []Guest, made time.Time) (err error) {
	if len(guests) > 0 && viewer != found.OwnerID {
		return notYourGuest
	}
	taken := found.takenNames()
	people := found.people(c.now())
	seen := map[int64]bool{}
	for _, g := range guests {
		id := g.Participant
		if g.Invitation != 0 {
			if id, g.Name, err = c.answerFor(tx, viewer, found, g.Invitation); err != nil {
				return err
			}
		} else if id == 0 {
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
		if err := c.addBet(tx, round.ID, id, g.Bet, made, found.outcomes); err != nil {
			return err
		}
	}
	return nil
}

// answerFor makes a guest of somebody who was invited. Their link goes on working if it did: it is that of the guest then. For
// somebody with an email address it is the same whether or not they have an account.
func (c *Claims) answerFor(tx *store.Tx, viewer int64, found claim, invitation int64) (participant int64, name string, err error) {
	i, err := found.invitation(invitation)
	if err != nil {
		return 0, "", err
	}
	link := guestOf(i)
	if link.Name == "" {
		return 0, "", invalid("This person answers for themselves.")
	}
	now := c.now()
	isOpen := found.isOpen(i, now)
	if !isOpen && found.people(now) >= maxPeople {
		return 0, "", tooMany
	}
	if err := errors.Join(tx.DeleteInvitation(i.ID), tx.DeleteNoticesAbout(found.ID, i.Label)); err != nil {
		return 0, "", err
	}
	if isOpen {
		link.OwnerID, link.Token, link.ExpiresAt = viewer, i.Token, i.ExpiresAt
		if err := tx.AddGuestLink(link); err != nil {
			return 0, "", err
		}
	}
	participant, err = tx.AddGuest(found.ID, i.Label)
	return participant, i.Label, err
}

var notYourGuest = invalid("You can only enter numbers for yourself and your guests.")

func (c claim) guest(id int64) (store.Participant, bool) {
	i := slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == id && p.GuestName != "" })
	if i < 0 {
		return store.Participant{}, false
	}
	return c.participants[i], true
}

func (c *Claims) addBet(tx *store.Tx, round, participant int64, b Bet, made time.Time, outcomes []store.Outcome) error {
	return errors.Join(
		tx.AddBet(round, store.Bet{ParticipantID: participant, MaxBet: b.MaxBet}),
		tx.AddEntry(store.Entry{
			ParticipantID: participant,
			RoundID:       round,
			Probabilities: b.Probabilities,
			Note:          b.Note,
			CreatedAt:     c.now(),
			MadeAt:        made,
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
