package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

type Claim struct {
	ID         string
	OwnerID    int64 // 0 if the owner is gone
	Text       string
	Details    string
	Stakes     string // empty without a round
	ExpectedOn string // YYYY-MM-DD or empty
	CreatedAt  time.Time
	Result     *Result
}

type Result struct {
	OutcomeID int64     // 0: no valid result
	KnownOn   string    // the day as the user picked it, YYYY-MM-DD
	KnownAt   time.Time // numbers count until then
	SetAt     time.Time // when the user said so; not in lists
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
	RoundID       int64 // 0: not part of a round
	Probabilities []int64
	Note          string
	CreatedAt     time.Time
}

// Summary is a claim in a list, with the last numbers of the user whose list it is: those of the last
// bet if there is one.
type Summary struct {
	Claim
	Outcomes      []Outcome
	Others        []*string // the names of the other participants, nil for a deleted user
	Probabilities []int64
	UpdatedAt     time.Time
	Payout        *int64 // of all rounds; nil without a bet or a valid result
}

func (t *Tx) AddClaim(c Claim) error {
	return t.exec(`INSERT INTO claims (id, owner_id, text, details, expected_on, created_at)
		VALUES (?, ?, ?, ?, nullif(?, ''), ?)`,
		c.ID, c.OwnerID, c.Text, c.Details, c.ExpectedOn, c.CreatedAt.Unix())
}

func (t *Tx) Claim(id string) (Claim, error) {
	c := Claim{ID: id}
	var created, set int64
	var result resultColumns
	err := t.one(`SELECT ifnull(owner_id, 0), text, details, ifnull(stakes, ''), ifnull(expected_on, ''),
			created_at, result_outcome_id, known_on, known_at, ifnull(resolved_at, 0)
		FROM claims WHERE id = ?`, []any{id}, &c.OwnerID, &c.Text, &c.Details, &c.Stakes, &c.ExpectedOn, &created,
		&result.outcome, &result.knownOn, &result.knownAt, &set)
	c.CreatedAt, c.Result = time.Unix(created, 0), result.result()
	if c.Result != nil {
		c.Result.SetAt = time.Unix(set, 0)
	}
	return c, err
}

type resultColumns struct {
	outcome sql.NullInt64
	knownOn sql.NullString
	knownAt sql.NullInt64
}

func (c resultColumns) result() *Result {
	if !c.knownAt.Valid {
		return nil
	}
	return &Result{OutcomeID: c.outcome.Int64, KnownOn: c.knownOn.String, KnownAt: time.Unix(c.knownAt.Int64, 0)}
}

// SetResult also replaces an earlier result.
func (t *Tx) SetResult(claim string, r Result, now time.Time) error {
	return t.exec(`UPDATE claims SET result = iif(?1 = 0, 'invalid', 'outcome'), result_outcome_id = nullif(?1, 0),
		known_on = ?2, known_at = ?3, resolved_at = ?4 WHERE id = ?5`,
		r.OutcomeID, r.KnownOn, r.KnownAt.Unix(), now.Unix(), claim)
}

func (t *Tx) ClearResult(claim string) error {
	return t.exec(`UPDATE claims SET result = NULL, result_outcome_id = NULL, known_on = NULL, known_at = NULL,
		resolved_at = NULL WHERE id = ?`, claim)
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
	if err := t.one(`INSERT INTO entries (participant_id, round_id, note, created_at)
		VALUES (?, nullif(?, 0), ?, ?) RETURNING id`,
		[]any{e.ParticipantID, e.RoundID, e.Note, e.CreatedAt.Unix()}, &id); err != nil {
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
	return many(t, `SELECT entries.id, participant_id, ifnull(round_id, 0), note, created_at, (
			SELECT json_group_array(probability ORDER BY position)
			FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM entries JOIN participants ON participants.id = participant_id
		WHERE claim_id = ? ORDER BY created_at, entries.id`, []any{claim},
		func(rows *sql.Rows) (e Entry, err error) {
			var created int64
			var probabilities []byte
			if err := rows.Scan(&e.ID, &e.ParticipantID, &e.RoundID, &e.Note, &created, &probabilities); err != nil {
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
			ifnull(stakes, ''), claims.created_at, result_outcome_id, known_on, known_at, entries.created_at, (
				SELECT sum(payout) FROM round_participants WHERE participant_id = participants.id), (
				SELECT json_group_array(ifnull(username, guest_name) ORDER BY others.id)
				FROM participants AS others LEFT JOIN users ON users.id = others.user_id
				WHERE others.claim_id = claims.id AND others.id <> participants.id), (
				SELECT json_group_array(json_object('id', id, 'label', label) ORDER BY position)
				FROM outcomes WHERE claim_id = claims.id), (
				SELECT json_group_array(probability ORDER BY position)
				FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM claims
		JOIN participants ON participants.claim_id = claims.id AND user_id = ?
		JOIN entries ON entries.id = (
			SELECT id FROM entries WHERE participant_id = participants.id
			ORDER BY round_id IS NULL, created_at DESC, id DESC LIMIT 1)
		WHERE (result IS NOT NULL) = ? AND EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id) = ?
		ORDER BY claims.created_at DESC, claims.id`, []any{user, finished, wagers},
		func(rows *sql.Rows) (s Summary, err error) {
			var created, updated int64
			var result resultColumns
			var others, outcomes, probabilities []byte
			if err := rows.Scan(&s.ID, &s.OwnerID, &s.Text, &s.Details, &s.ExpectedOn, &s.Stakes, &created,
				&result.outcome, &result.knownOn, &result.knownAt, &updated, &s.Payout, &others, &outcomes,
				&probabilities); err != nil {
				return s, err
			}
			s.CreatedAt, s.UpdatedAt, s.Result = time.Unix(created, 0), time.Unix(updated, 0), result.result()
			return s, errors.Join(json.Unmarshal(others, &s.Others), json.Unmarshal(outcomes, &s.Outcomes),
				json.Unmarshal(probabilities, &s.Probabilities))
		})
}

func (t *Tx) HasClaims(user int64) (has bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM participants WHERE user_id = ?)`, []any{user}, &has)
	return has, err
}

// ClaimIDsOf returns all claims in which a user takes part, the oldest first.
func (t *Tx) ClaimIDsOf(user int64) ([]string, error) {
	return many(t, `SELECT claims.id FROM claims JOIN participants ON claim_id = claims.id
		WHERE user_id = ? ORDER BY claims.created_at, claims.rowid`, []any{user},
		func(rows *sql.Rows) (id string, err error) {
			return id, rows.Scan(&id)
		})
}

// ResolvedEntry is an entry of a user for a claim that has a valid result.
type ResolvedEntry struct {
	ClaimID string
	Outcome int // the position of the one that happened
	KnownAt time.Time
	Entry
}

// ResolvedEntriesOf returns the entries for one claim after the other, each in the order of time.
func (t *Tx) ResolvedEntriesOf(user int64) ([]ResolvedEntry, error) {
	return many(t, `SELECT claims.id, position, known_at, entries.id, entries.created_at, (
			SELECT json_group_array(probability ORDER BY position)
			FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM participants
		JOIN claims ON claims.id = participants.claim_id
		JOIN outcomes ON outcomes.id = result_outcome_id
		JOIN entries ON participant_id = participants.id
		WHERE user_id = ? ORDER BY claims.id, entries.created_at, entries.id`, []any{user},
		func(rows *sql.Rows) (e ResolvedEntry, err error) {
			var known, created int64
			var probabilities []byte
			if err := rows.Scan(&e.ClaimID, &e.Outcome, &known, &e.ID, &created, &probabilities); err != nil {
				return e, err
			}
			e.KnownAt, e.CreatedAt = time.Unix(known, 0), time.Unix(created, 0)
			return e, json.Unmarshal(probabilities, &e.Probabilities)
		})
}
