package store

import (
	"database/sql"
	"time"
)

// Round is a bet between the participants. Everybody's numbers are an entry with its id.
type Round struct {
	ID        int64
	Number    int64 // 1, 2, ... within the claim
	CreatedAt time.Time
	Bets      []Bet
}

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
	FromID, ToID int64
	Amount       int64
}

func (t *Tx) SetStakes(claim, stakes string) error {
	return t.exec(`UPDATE claims SET stakes = ? WHERE id = ?`, stakes, claim)
}

func (t *Tx) AddGuest(claim, name string) (id int64, err error) {
	err = t.one(`INSERT INTO participants (claim_id, guest_name) VALUES (?, ?) RETURNING id`,
		[]any{claim, name}, &id)
	return id, err
}

// AddRound adds a round that everybody can see at once.
func (t *Tx) AddRound(claim string, number int64, now time.Time) (id int64, err error) {
	err = t.one(`INSERT INTO rounds (claim_id, number, created_at, revealed_at) VALUES (?1, ?2, ?3, ?3) RETURNING id`,
		[]any{claim, number, now.Unix()}, &id)
	return id, err
}

func (t *Tx) AddBet(round int64, b Bet) error {
	return t.exec(`INSERT INTO round_participants (round_id, participant_id, max_bet) VALUES (?, ?, ?)`,
		round, b.ParticipantID, b.MaxBet)
}

// Rounds returns the rounds of a claim with their bets, in the order of the participants.
func (t *Tx) Rounds(claim string) ([]Round, error) {
	rounds, err := many(t, `SELECT id, number, created_at FROM rounds WHERE claim_id = ? ORDER BY number`, []any{claim},
		func(rows *sql.Rows) (r Round, err error) {
			var created int64
			err = rows.Scan(&r.ID, &r.Number, &created)
			r.CreatedAt = time.Unix(created, 0)
			return r, err
		})
	for i := range rounds {
		if err == nil {
			rounds[i].Bets, err = t.bets(rounds[i].ID)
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
	return many(t, `SELECT from_participant_id, to_participant_id, amount FROM settlements
		WHERE claim_id = ? ORDER BY id`, []any{claim},
		func(rows *sql.Rows) (s Settlement, err error) {
			return s, rows.Scan(&s.FromID, &s.ToID, &s.Amount)
		})
}

func (t *Tx) ReplaceSettlements(claim string, settlements []Settlement) error {
	if err := t.exec(`DELETE FROM settlements WHERE claim_id = ?`, claim); err != nil {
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
