package store

import (
	"database/sql"
	"encoding/json"
	"time"
)

type Claim struct {
	ID         string
	OwnerID    int64 // 0 if the owner is gone
	Text       string
	Details    string
	ExpectedOn string // YYYY-MM-DD or empty
	CreatedAt  time.Time
}

type Outcome struct {
	ID    int64  `json:"id"`
	Label string `json:"label"`
}

// Participant has an account (UserID), is a guest (GuestName), or neither: a deleted user.
type Participant struct {
	ID        int64
	UserID    int64
	Username  string
	GuestName string
}

// Entry is one set of numbers of a participant, in the order of the outcomes.
type Entry struct {
	ID            int64
	ParticipantID int64
	Probabilities []int64
	Note          string
	CreatedAt     time.Time
}

// Summary is a claim in a list, with the last numbers of the user whose list it is.
type Summary struct {
	Claim
	Outcomes      []Outcome
	Probabilities []int64
	UpdatedAt     time.Time
}

func (t *Tx) AddClaim(c Claim) error {
	return t.exec(`INSERT INTO claims (id, owner_id, text, details, expected_on, created_at)
		VALUES (?, ?, ?, ?, nullif(?, ''), ?)`,
		c.ID, c.OwnerID, c.Text, c.Details, c.ExpectedOn, c.CreatedAt.Unix())
}

func (t *Tx) Claim(id string) (Claim, error) {
	c := Claim{ID: id}
	var created int64
	err := t.one(`SELECT ifnull(owner_id, 0), text, details, ifnull(expected_on, ''), created_at
		FROM claims WHERE id = ?`, []any{id}, &c.OwnerID, &c.Text, &c.Details, &c.ExpectedOn, &created)
	c.CreatedAt = time.Unix(created, 0)
	return c, err
}

// UpdateClaim writes what can be edited: text, details and expected date.
func (t *Tx) UpdateClaim(c Claim) error {
	return t.exec(`UPDATE claims SET text = ?, details = ?, expected_on = nullif(?, '') WHERE id = ?`,
		c.Text, c.Details, c.ExpectedOn, c.ID)
}

// DeleteClaim deletes everything in it too.
func (t *Tx) DeleteClaim(id string) error {
	return t.exec(`DELETE FROM claims WHERE id = ?`, id)
}

func (t *Tx) AddOutcome(claim string, position int, label string) (id int64, err error) {
	err = t.one(`INSERT INTO outcomes (claim_id, position, label) VALUES (?, ?, ?) RETURNING id`,
		[]any{claim, position, label}, &id)
	return id, err
}

func (t *Tx) UpdateOutcome(id int64, position int, label string) error {
	return t.exec(`UPDATE outcomes SET position = ?, label = ? WHERE id = ?`, position, label, id)
}

// DeleteOutcome also deletes its numbers in all entries.
func (t *Tx) DeleteOutcome(id int64) error {
	return t.exec(`DELETE FROM outcomes WHERE id = ?`, id)
}

func (t *Tx) Outcomes(claim string) ([]Outcome, error) {
	return many(t, `SELECT id, label FROM outcomes WHERE claim_id = ? ORDER BY position`, []any{claim},
		func(rows *sql.Rows) (o Outcome, err error) {
			return o, rows.Scan(&o.ID, &o.Label)
		})
}

func (t *Tx) AddParticipant(claim string, user int64) (id int64, err error) {
	err = t.one(`INSERT INTO participants (claim_id, user_id) VALUES (?, ?) RETURNING id`,
		[]any{claim, user}, &id)
	return id, err
}

func (t *Tx) Participants(claim string) ([]Participant, error) {
	return many(t, `SELECT participants.id, ifnull(user_id, 0), ifnull(username, ''), ifnull(guest_name, '')
		FROM participants LEFT JOIN users ON users.id = user_id
		WHERE claim_id = ? ORDER BY participants.id`, []any{claim},
		func(rows *sql.Rows) (p Participant, err error) {
			return p, rows.Scan(&p.ID, &p.UserID, &p.Username, &p.GuestName)
		})
}

// AddEntry stores the probabilities for the outcomes at the same positions.
func (t *Tx) AddEntry(e Entry, outcomes []Outcome) error {
	var id int64
	if err := t.one(`INSERT INTO entries (participant_id, note, created_at) VALUES (?, ?, ?) RETURNING id`,
		[]any{e.ParticipantID, e.Note, e.CreatedAt.Unix()}, &id); err != nil {
		return err
	}
	for i, o := range outcomes {
		if err := t.exec(`INSERT INTO entry_values (entry_id, outcome_id, probability) VALUES (?, ?, ?)`,
			id, o.ID, e.Probabilities[i]); err != nil {
			return err
		}
	}
	return nil
}

func (t *Tx) DeleteEntry(id int64) error {
	return t.exec(`DELETE FROM entries WHERE id = ?`, id)
}

// Entries returns all entries of a claim, the oldest first.
func (t *Tx) Entries(claim string) ([]Entry, error) {
	return many(t, `SELECT entries.id, participant_id, note, created_at, (
			SELECT json_group_array(probability ORDER BY position)
			FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM entries JOIN participants ON participants.id = participant_id
		WHERE claim_id = ? ORDER BY created_at, entries.id`, []any{claim},
		func(rows *sql.Rows) (e Entry, err error) {
			var created int64
			var probabilities []byte
			if err := rows.Scan(&e.ID, &e.ParticipantID, &e.Note, &created, &probabilities); err != nil {
				return e, err
			}
			e.CreatedAt = time.Unix(created, 0)
			return e, json.Unmarshal(probabilities, &e.Probabilities)
		})
}

// ClaimsOf lists the claims in which a user takes part, the newest first. Wagers have a round,
// predictions have none.
func (t *Tx) ClaimsOf(user int64, wagers, finished bool) ([]Summary, error) {
	return many(t, `SELECT claims.id, ifnull(owner_id, 0), text, details, ifnull(expected_on, ''),
			claims.created_at, entries.created_at, (
				SELECT json_group_array(json_object('id', id, 'label', label) ORDER BY position)
				FROM outcomes WHERE claim_id = claims.id), (
				SELECT json_group_array(probability ORDER BY position)
				FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM claims
		JOIN participants ON participants.claim_id = claims.id AND user_id = ?
		JOIN entries ON entries.id = (
			SELECT id FROM entries WHERE participant_id = participants.id ORDER BY created_at DESC, id DESC LIMIT 1)
		WHERE (result IS NOT NULL) = ? AND EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id) = ?
		ORDER BY claims.created_at DESC, claims.id`, []any{user, finished, wagers},
		func(rows *sql.Rows) (s Summary, err error) {
			var created, updated int64
			var outcomes, probabilities []byte
			if err := rows.Scan(&s.ID, &s.OwnerID, &s.Text, &s.Details, &s.ExpectedOn,
				&created, &updated, &outcomes, &probabilities); err != nil {
				return s, err
			}
			s.CreatedAt, s.UpdatedAt = time.Unix(created, 0), time.Unix(updated, 0)
			if err := json.Unmarshal(outcomes, &s.Outcomes); err != nil {
				return s, err
			}
			return s, json.Unmarshal(probabilities, &s.Probabilities)
		})
}
