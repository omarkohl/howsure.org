package store

import (
	"database/sql"
	"errors"
	"time"
)

// Round is a bet between the participants. Everybody's numbers are an entry with its id.
type Round struct {
	ID         int64
	Number     int64 // 1, 2, ... within the claim
	CreatedAt  time.Time
	RevealedAt time.Time // zero while it waits for people: nobody sees the numbers of others before
	// Counts is false if it started after the result was known, and the others did not want it to count.
	Counts bool
	// CancelledAt is zero unless all in it have agreed that the round does not count.
	CancelledAt time.Time
	Bets        []Bet
	// ProposerID is the participant who manages the round while it waits; 0 if the account is gone.
	ProposerID int64
	Declined   []int64 // participants of earlier rounds who do not take part in this one
	// FrozenAt is zero unless a result is proposed while the round waits. Its links and invitations do not get older then.
	FrozenAt time.Time
	// HeldUntil is when the round can start again after that, or zero.
	HeldUntil time.Time
}

// Pays says whether somebody can win or lose anything in the round.
func (r Round) Pays() bool { return r.Counts && r.CancelledAt.IsZero() }

// Bet is the part of one participant in a round. Score is nil without a valid result.
type Bet struct {
	ParticipantID int64
	MaxBet        int64
	Score         *Score
}

// Score is the Brier score in 1/10^8, and what the participant wins or loses.
type Score struct {
	Brier, Payout int64
}

type Settlement struct {
	ID           int64
	FromID, ToID int64
	Amount       int64
	ReceivedAt   time.Time // zero: not yet
}

// OpenPayment is a settlement that is not received, with what one has to know about it without its claim.
type OpenPayment struct {
	Settlement
	ClaimID, Text, Stakes string
	OwnerID               int64
	From, To              Participant
}

// SetStakes is for a claim with a round. Without one there are none: the empty string.
func (t *Tx) SetStakes(claim, stakes string) error {
	return t.exec(`UPDATE claims SET stakes = nullif(?, '') WHERE id = ?`, stakes, claim)
}

func (t *Tx) AddGuest(claim, name string) (id int64, err error) {
	err = t.one(`INSERT INTO participants (claim_id, guest_name) VALUES (?, ?) RETURNING id`,
		[]any{claim, name}, &id)
	return id, err
}

// AddRound returns the id of the new round. revealed is zero if it has to wait for people.
// proposer is a participant, or 0.
func (t *Tx) AddRound(claim string, number, proposer int64, now, revealed time.Time) (id int64, err error) {
	err = t.one(`INSERT INTO rounds (claim_id, number, proposer_id, created_at, revealed_at)
		VALUES (?, ?, nullif(?, 0), ?, ?) RETURNING id`,
		[]any{claim, number, proposer, now.Unix(), orNull(revealed)}, &id)
	return id, err
}

// DeclineRound notes that a participant does not take part. The numbers that they had given stay as private ones.
func (t *Tx) DeclineRound(round, participant int64) error {
	return errors.Join(
		t.exec(`UPDATE entries SET round_id = NULL WHERE round_id = ? AND participant_id = ?`, round, participant),
		t.exec(`DELETE FROM round_participants WHERE round_id = ? AND participant_id = ?`, round, participant),
		t.exec(`INSERT INTO round_declines (round_id, participant_id) VALUES (?, ?)`, round, participant))
}

// ForgetDecline is for somebody who takes part after all.
func (t *Tx) ForgetDecline(round, participant int64) error {
	return t.exec(`DELETE FROM round_declines WHERE round_id = ? AND participant_id = ?`, round, participant)
}

// FreezeRound does nothing if it is frozen already.
func (t *Tx) FreezeRound(id int64, now time.Time) error {
	return t.exec(`UPDATE rounds SET frozen_at = ifnull(frozen_at, ?) WHERE id = ?`, now.Unix(), id)
}

// ThawRound gives the open invitations the time back in which nobody could use them. The round does not start before held.
func (t *Tx) ThawRound(id int64, now, held time.Time) error {
	return errors.Join(
		t.exec(`UPDATE invitations SET expires_at = expires_at + max(0, ?1 - frozen_at)
			FROM rounds WHERE rounds.id = ?2 AND round_id = rounds.id AND participant_id IS NULL AND declined_at IS NULL
				AND expires_at > frozen_at`, now.Unix(), id),
		t.exec(`UPDATE rounds SET frozen_at = NULL, held_until = ? WHERE id = ? AND frozen_at IS NOT NULL`, held.Unix(), id))
}

// RevealRound also ends the invitations that nobody has used.
func (t *Tx) RevealRound(id int64, now time.Time) error {
	return errors.Join(
		t.exec(`UPDATE rounds SET revealed_at = ? WHERE id = ? AND revealed_at IS NULL`, now.Unix(), id),
		t.exec(`DELETE FROM round_declines WHERE round_id = ?`, id),
		t.exec(`DELETE FROM round_mails WHERE round_id = ?`, id),
		t.exec(`DELETE FROM invitations WHERE round_id = ? AND participant_id IS NULL`, id))
}

// DeleteRound keeps the numbers in it as private entries, but not those of guests, whom nobody could show them.
func (t *Tx) DeleteRound(id int64) error {
	return errors.Join(
		t.exec(`DELETE FROM entries WHERE round_id = ? AND participant_id IN (
			SELECT id FROM participants WHERE guest_name IS NOT NULL)`, id),
		t.exec(`UPDATE entries SET round_id = NULL WHERE round_id = ?`, id),
		t.exec(`DELETE FROM rounds WHERE id = ?`, id))
}

// DeleteBet deletes the numbers of a participant in a round too.
func (t *Tx) DeleteBet(round, participant int64) error {
	return errors.Join(
		t.exec(`DELETE FROM entries WHERE round_id = ? AND participant_id = ?`, round, participant),
		t.exec(`DELETE FROM round_participants WHERE round_id = ? AND participant_id = ?`, round, participant))
}

func (t *Tx) SetCounts(round int64, counts bool) error {
	return t.exec(`UPDATE rounds SET counts = ? WHERE id = ?`, counts, round)
}

// CancelRound is for good. The numbers in it stay.
func (t *Tx) CancelRound(id int64, now time.Time) error {
	return t.exec(`UPDATE rounds SET cancelled_at = ? WHERE id = ? AND revealed_at IS NOT NULL`, now.Unix(), id)
}

func (t *Tx) AddBet(round int64, b Bet) error {
	return t.exec(`INSERT INTO round_participants (round_id, participant_id, max_bet) VALUES (?, ?, ?)`,
		round, b.ParticipantID, b.MaxBet)
}

// Rounds returns the rounds of a claim with their bets, in the order of the participants.
func (t *Tx) Rounds(claim string) ([]Round, error) {
	rounds, err := many(t, `SELECT id, number, created_at, revealed_at, counts, ifnull(proposer_id, 0), frozen_at, held_until, cancelled_at
		FROM rounds WHERE claim_id = ? ORDER BY number`, []any{claim},
		func(rows *sql.Rows) (r Round, err error) {
			var created int64
			var revealed, frozen, held, cancelled sql.NullInt64
			err = rows.Scan(&r.ID, &r.Number, &created, &revealed, &r.Counts, &r.ProposerID, &frozen, &held, &cancelled)
			r.FrozenAt, r.HeldUntil, r.CancelledAt = timeOrZero(frozen), timeOrZero(held), timeOrZero(cancelled)
			r.CreatedAt, r.RevealedAt = time.Unix(created, 0), timeOrZero(revealed)
			return r, err
		})
	for i := range rounds {
		if err == nil {
			rounds[i].Bets, err = t.bets(rounds[i].ID)
		}
		if err == nil {
			rounds[i].Declined, err = many(t, `SELECT participant_id FROM round_declines WHERE round_id = ?`, []any{rounds[i].ID},
				func(rows *sql.Rows) (id int64, err error) { return id, rows.Scan(&id) })
		}
	}
	return rounds, err
}

func (t *Tx) bets(round int64) ([]Bet, error) {
	return many(t, `SELECT participant_id, max_bet, brier, payout FROM round_participants
		WHERE round_id = ? ORDER BY participant_id`, []any{round},
		func(rows *sql.Rows) (b Bet, err error) {
			var brier, payout sql.NullInt64
			err = rows.Scan(&b.ParticipantID, &b.MaxBet, &brier, &payout)
			if payout.Valid {
				b.Score = &Score{brier.Int64, payout.Int64}
			}
			return b, err
		})
}

// SetScore also replaces an earlier score, or takes it away if there is none any more.
func (t *Tx) SetScore(round, participant int64, s *Score) error {
	var brier, payout any
	if s != nil {
		brier, payout = s.Brier, s.Payout
	}
	return t.exec(`UPDATE round_participants SET brier = ?, payout = ? WHERE round_id = ? AND participant_id = ?`,
		brier, payout, round, participant)
}

// Settlements returns who pays whom, in the order in which they were stored.
func (t *Tx) Settlements(claim string) ([]Settlement, error) {
	return many(t, `SELECT id, from_participant_id, to_participant_id, amount, received_at FROM settlements
		WHERE claim_id = ? ORDER BY id`, []any{claim},
		func(rows *sql.Rows) (s Settlement, err error) {
			var received sql.NullInt64
			err = rows.Scan(&s.ID, &s.FromID, &s.ToID, &s.Amount, &received)
			s.ReceivedAt = timeOrZero(received)
			return s, err
		})
}

// OpenPaymentsOf returns what a user has to pay or to get, and all of the wagers that they own, for the newest results first.
func (t *Tx) OpenPaymentsOf(user int64) ([]OpenPayment, error) {
	return many(t, `SELECT settlements.id, amount, claims.id, text, ifnull(stakes, ''), ifnull(owner_id, 0),
			payer.id, ifnull(payer.user_id, 0), ifnull(payer_user.username, ''), ifnull(payer_user.display_name, ''), ifnull(payer.guest_name, ''),
			payee.id, ifnull(payee.user_id, 0), ifnull(payee_user.username, ''), ifnull(payee_user.display_name, ''), ifnull(payee.guest_name, '')
		FROM participants AS own
		JOIN settlements ON settlements.claim_id = own.claim_id
		JOIN claims ON claims.id = settlements.claim_id
		JOIN participants AS payer ON payer.id = from_participant_id LEFT JOIN users AS payer_user ON payer_user.id = payer.user_id
		JOIN participants AS payee ON payee.id = to_participant_id LEFT JOIN users AS payee_user ON payee_user.id = payee.user_id
		WHERE own.user_id = ? AND (own.id IN (from_participant_id, to_participant_id) OR own.user_id = owner_id) AND received_at IS NULL
		ORDER BY resolved_at DESC, settlements.id`, []any{user},
		func(rows *sql.Rows) (p OpenPayment, err error) {
			err = rows.Scan(&p.ID, &p.Amount, &p.ClaimID, &p.Text, &p.Stakes, &p.OwnerID,
				&p.From.ID, &p.From.UserID, &p.From.Username, &p.From.DisplayName, &p.From.GuestName,
				&p.To.ID, &p.To.UserID, &p.To.Username, &p.To.DisplayName, &p.To.GuestName)
			p.FromID, p.ToID = p.From.ID, p.To.ID
			return p, err
		})
}

// ReplaceOpenSettlements keeps what is received.
func (t *Tx) ReplaceOpenSettlements(claim string, settlements []Settlement) error {
	if err := t.exec(`DELETE FROM settlements WHERE claim_id = ? AND received_at IS NULL`, claim); err != nil {
		return err
	}
	for _, s := range settlements {
		if err := t.exec(`INSERT INTO settlements (claim_id, from_participant_id, to_participant_id, amount)
			VALUES (?, ?, ?, ?)`, claim, s.FromID, s.ToID, s.Amount); err != nil {
			return err
		}
	}
	return nil
}

// SetReceived marks a settlement, or takes that back with a zero time.
func (t *Tx) SetReceived(settlement int64, at time.Time) error {
	return t.exec(`UPDATE settlements SET received_at = ? WHERE id = ?`, orNull(at), settlement)
}
