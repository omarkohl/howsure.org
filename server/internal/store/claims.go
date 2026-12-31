package store

import (
	"cmp"
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

type Claim struct {
	ID         string
	Version    int64 // not in lists, like the times of the last edit
	OwnerID    int64 // 0 if the owner is gone
	Text       string
	Details    string
	Stakes     string // empty without a round
	ExpectedOn string // YYYY-MM-DD or empty
	CreatedAt  time.Time
	EditedAt   time.Time // zero: never
	// EditedMadeAt is when the user made the edit, zero if it came at once. The same for all fields called MadeAt.
	EditedMadeAt time.Time
	Result       *Result
}

type Result struct {
	OutcomeID int64     // 0: no valid result
	KnownOn   string    // the day as the user picked it, YYYY-MM-DD
	KnownAt   time.Time // numbers count until then
	SetAt     time.Time // when the server got it
	MadeAt    time.Time
}

type Outcome struct {
	ID    int64  `json:"id"`
	Label string `json:"label"`
}

// Participant has an account (UserID), is a guest (GuestName), or neither: a deleted user.
type Participant struct {
	ID       int64
	UserID   int64
	Username string
	// DisplayName is empty if the user has none.
	DisplayName string
	GuestName   string
	Version     int64 // counts the changes that only this person sees
	HasDisputed bool  // once, any result of this claim
	// LogMovedTo is the claim in which the log goes on, or empty
	LogMovedTo string
	LeftAt     time.Time // zero: has not left the wager
}

// Name is what the others call them, empty for a deleted user.
func (p Participant) Name() string { return cmp.Or(p.GuestName, p.DisplayName, p.Username) }

// Entry is one set of numbers of a participant, in the order of the outcomes.
type Entry struct {
	ID            int64
	ParticipantID int64
	RoundID       int64 // 0: not part of a round
	Probabilities []int64
	Note          string
	CreatedAt     time.Time
	MadeAt        time.Time
	EnteredIn     string // the claim, if it was not this one: see Copy
	EnteredAs     int64  // the first id, or 0
}

// Summary is a claim in a list, with the last numbers of the user whose list it is: those of the last
// bet if there is one.
type Summary struct {
	Claim
	Outcomes      []Outcome
	Others        []*string // the names of the other participants, nil for a deleted user
	Usernames     []*string // of the same people, nil for whoever has no account
	Invited       []Invited // who can still join a round that waits
	Probabilities []int64   // empty if the user has only written down a bet of others
	UpdatedAt     time.Time
	Payout        *int64 // nil without a bet or a valid result
	Waits         bool   // a round waits for people
	HasBet        bool   // the user takes part in a round that has started
	Shared        bool   // somebody else with an account takes part
	Left          bool   // the user has left it
	IsPublic      bool   // there is a public link
	InGroups      bool   // a group sees the wager or the log of the user
	Proposals     []OpenProposal
	Bets          []SummaryBet // of a round that has started, not for somebody who has left
}

// Invited is somebody who has not answered. Username is nil if they were not invited by one.
type Invited struct {
	Name     string  `json:"name"`
	Username *string `json:"username"`
}

// SummaryBet is what one person in a list has said, and what came of it.
type SummaryBet struct {
	UserID        int64   `json:"user"`
	Username      string  `json:"username"`
	DisplayName   string  `json:"displayName"`
	GuestName     string  `json:"guest"`
	Probabilities []int64 `json:"probabilities"`
	Brier         *int64  `json:"brier"` // both nil without a valid result
	Payout        *int64  `json:"payout"`
}

// Participant is only for the name.
func (b SummaryBet) Participant() Participant {
	return Participant{UserID: b.UserID, Username: b.Username, DisplayName: b.DisplayName, GuestName: b.GuestName}
}

// OpenProposal is what a list says about a proposal.
type OpenProposal struct {
	Kind string `json:"kind"`
	// Disputed: somebody does not agree
	Disputed bool `json:"disputed"`
	// Voted: the user whose list it is has said yes or no
	Voted bool `json:"voted"`
}

func (t *Tx) AddClaim(c Claim) error {
	return t.exec(`INSERT INTO claims (id, owner_id, text, details, expected_on, created_at)
		VALUES (?, ?, ?, ?, nullif(?, ''), ?)`,
		c.ID, c.OwnerID, c.Text, c.Details, c.ExpectedOn, c.CreatedAt.Unix())
}

func (t *Tx) Claim(id string) (Claim, error) {
	c := Claim{ID: id}
	var created int64
	var edited, editMade sql.NullInt64
	var result resultColumns
	err := t.one(`SELECT version, ifnull(owner_id, 0), text, details, ifnull(stakes, ''), ifnull(expected_on, ''),
			created_at, edited_at, edited_made_at, result_outcome_id, known_on, known_at, resolved_at, resolved_made_at
		FROM claims WHERE id = ?`, []any{id}, &c.Version, &c.OwnerID, &c.Text, &c.Details, &c.Stakes, &c.ExpectedOn,
		&created, &edited, &editMade, &result.outcome, &result.knownOn, &result.knownAt, &result.set, &result.made)
	c.CreatedAt, c.Result = time.Unix(created, 0), result.result()
	c.EditedAt, c.EditedMadeAt = timeOrZero(edited), timeOrZero(editMade)
	return c, err
}

// timeOrZero reads what orNull has written.
func timeOrZero(seconds sql.NullInt64) time.Time {
	if !seconds.Valid {
		return time.Time{}
	}
	return time.Unix(seconds.Int64, 0)
}

func orNull(t time.Time) any {
	if t.IsZero() {
		return nil
	}
	return t.Unix()
}

// RaiseVersion must come with each change of a claim.
func (t *Tx) RaiseVersion(claim string) error {
	return t.exec(`UPDATE claims SET version = version + 1 WHERE id = ?`, claim)
}

// RaiseOwnVersion must come with a change that only this participant sees. If it raised the version of the
// claim, the others would know that something has happened, and their own changes would be conflicts.
func (t *Tx) RaiseOwnVersion(participant int64) error {
	return t.exec(`UPDATE participants SET version = version + 1 WHERE id = ?`, participant)
}

// AddChange notes the key of a change, and returns false if it was noted before.
func (t *Tx) AddChange(claim, key string) (isNew bool, err error) {
	if err := t.one(`SELECT NOT EXISTS (SELECT 1 FROM changes WHERE claim_id = ? AND key = ?)`,
		[]any{claim, key}, &isNew); err != nil || !isNew {
		return false, err
	}
	return true, t.exec(`INSERT INTO changes (claim_id, key) VALUES (?, ?)`, claim, key)
}

type resultColumns struct {
	outcome sql.NullInt64
	knownOn sql.NullString
	knownAt sql.NullInt64
	set     sql.NullInt64
	made    sql.NullInt64
}

func (c resultColumns) result() *Result {
	if !c.knownAt.Valid {
		return nil
	}
	return &Result{
		OutcomeID: c.outcome.Int64, KnownOn: c.knownOn.String, KnownAt: timeOrZero(c.knownAt),
		SetAt: timeOrZero(c.set), MadeAt: timeOrZero(c.made),
	}
}

// SetResult also replaces an earlier result.
func (t *Tx) SetResult(claim string, r Result) error {
	return t.exec(`UPDATE claims SET result = iif(?1 = 0, 'invalid', 'outcome'), result_outcome_id = nullif(?1, 0),
		known_on = ?2, known_at = ?3, resolved_at = ?4, resolved_made_at = ?5 WHERE id = ?6`,
		r.OutcomeID, r.KnownOn, r.KnownAt.Unix(), r.SetAt.Unix(), orNull(r.MadeAt), claim)
}

func (t *Tx) ClearResult(claim string) error {
	return t.exec(`UPDATE claims SET result = NULL, result_outcome_id = NULL, known_on = NULL, known_at = NULL,
		resolved_at = NULL, resolved_made_at = NULL WHERE id = ?`, claim)
}

// UpdateClaim writes what can be edited, text, details and expected date, and when that was.
func (t *Tx) UpdateClaim(c Claim) error {
	return t.exec(`UPDATE claims SET text = ?, details = ?, expected_on = nullif(?, ''), edited_at = ?, edited_made_at = ?
		WHERE id = ?`, c.Text, c.Details, c.ExpectedOn, orNull(c.EditedAt), orNull(c.EditedMadeAt), c.ID)
}

// Version is a text that a change has replaced.
type Version struct {
	Number     int64 // the version of the claim until then
	Text       string
	Details    string
	Labels     []string
	ReplacedAt time.Time
}

func (t *Tx) AddVersion(claim string, v Version) error {
	labels, err := json.Marshal(v.Labels)
	if err != nil {
		return err
	}
	return t.exec(`INSERT INTO claim_versions (claim_id, version, text, details, labels, replaced_at) VALUES (?, ?, ?, ?, ?, ?)`,
		claim, v.Number, v.Text, v.Details, string(labels), v.ReplacedAt.Unix())
}

// Versions returns the oldest one first.
func (t *Tx) Versions(claim string) ([]Version, error) {
	return many(t, `SELECT version, text, details, labels, replaced_at FROM claim_versions WHERE claim_id = ? ORDER BY version`,
		[]any{claim}, func(rows *sql.Rows) (v Version, err error) {
			var replaced int64
			var labels []byte
			if err := rows.Scan(&v.Number, &v.Text, &v.Details, &labels, &replaced); err != nil {
				return v, err
			}
			v.ReplacedAt = time.Unix(replaced, 0)
			return v, json.Unmarshal(labels, &v.Labels)
		})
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

// AddParticipant returns the id. The own version of the participant starts with the given one.
func (t *Tx) AddParticipant(claim string, user, version int64) (id int64, err error) {
	err = t.one(`INSERT INTO participants (claim_id, user_id, version) VALUES (?, ?, ?) RETURNING id`,
		[]any{claim, user, version}, &id)
	return id, errors.Join(err, t.DeletePublicLink(claim)) // they have not agreed to it
}

// DeleteParticipant deletes everything of them in the claim too.
func (t *Tx) DeleteParticipant(id int64) error {
	var claim string
	if err := t.one(`DELETE FROM participants WHERE id = ? RETURNING claim_id`, []any{id}, &claim); err != nil {
		return err
	}
	return t.pruneSharesOf(claim)
}

// SetLeft takes zero for somebody who has come back.
func (t *Tx) SetLeft(participant int64, at time.Time) error {
	return t.exec(`UPDATE participants SET left_at = ? WHERE id = ?`, orNull(at), participant)
}

// MoveLog says where the log of a participant goes on, or with an empty id that it is here. Only they see that.
func (t *Tx) MoveLog(participant int64, to string) error {
	return t.exec(`UPDATE participants SET log_moved_to = nullif(?, ''), version = version + 1 WHERE id = ?`, to, participant)
}

// ClaimBeforeCopy returns the claim from which the log of a user has moved to this one, or an empty id.
func (t *Tx) ClaimBeforeCopy(claim string, user int64) (id string, err error) {
	err = t.one(`SELECT claim_id FROM participants WHERE log_moved_to = ? AND user_id = ?`, []any{claim, user}, &id)
	if errors.Is(err, ErrNotFound) {
		return "", nil
	}
	return id, err
}

func (t *Tx) SetOwner(claim string, user int64) error {
	return t.exec(`UPDATE claims SET owner_id = ? WHERE id = ?`, user, claim)
}

// ForgetThoughts deletes the private entries of a participant and the notes in the rounds. The numbers of
// the bets stay, as others depend on them.
func (t *Tx) ForgetThoughts(participant int64) error {
	return errors.Join(
		t.exec(`DELETE FROM entries WHERE participant_id = ? AND round_id IS NULL`, participant),
		t.exec(`UPDATE entries SET note = '' WHERE participant_id = ?`, participant))
}

func (t *Tx) Participants(claim string) ([]Participant, error) {
	return many(t, `SELECT participants.id, ifnull(user_id, 0), ifnull(username, ''),
			ifnull(display_name, ''), ifnull(guest_name, ''), version, has_disputed, ifnull(log_moved_to, ''), left_at
		FROM participants LEFT JOIN users ON users.id = user_id
		WHERE claim_id = ? ORDER BY participants.id`, []any{claim},
		func(rows *sql.Rows) (p Participant, err error) {
			var left sql.NullInt64
			err = rows.Scan(&p.ID, &p.UserID, &p.Username, &p.DisplayName, &p.GuestName, &p.Version, &p.HasDisputed, &p.LogMovedTo, &left)
			p.LeftAt = timeOrZero(left)
			return p, err
		})
}

// CountsFrom is when the user made it, as their device says, even if the server got it later.
func (e Entry) CountsFrom() time.Time {
	if e.MadeAt.IsZero() {
		return e.CreatedAt
	}
	return e.MadeAt
}

// AddEntry stores the probabilities for the outcomes at the same positions.
func (t *Tx) AddEntry(e Entry, outcomes []Outcome) error {
	var id int64
	if err := t.one(`INSERT INTO entries (participant_id, round_id, note, created_at, made_at, entered_in, entered_as)
		VALUES (?, nullif(?, 0), ?, ?, ?, nullif(?, ''), nullif(?, 0)) RETURNING id`,
		[]any{e.ParticipantID, e.RoundID, e.Note, e.CreatedAt.Unix(), orNull(e.MadeAt), e.EnteredIn, e.EnteredAs}, &id); err != nil {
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

// Entries returns all entries of a claim, in the order in which they were made.
func (t *Tx) Entries(claim string) ([]Entry, error) {
	return many(t, `SELECT entries.id, participant_id, ifnull(round_id, 0), note, created_at, made_at, ifnull(entered_in, ''), ifnull(entered_as, 0), (
			SELECT json_group_array(probability ORDER BY position)
			FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM entries JOIN participants ON participants.id = participant_id
		WHERE claim_id = ? ORDER BY ifnull(made_at, created_at), ifnull(entered_as, entries.id)`, []any{claim},
		func(rows *sql.Rows) (e Entry, err error) {
			var created int64
			var made sql.NullInt64
			var probabilities []byte
			if err := rows.Scan(&e.ID, &e.ParticipantID, &e.RoundID, &e.Note, &created, &made, &e.EnteredIn, &e.EnteredAs, &probabilities); err != nil {
				return e, err
			}
			e.CreatedAt, e.MadeAt = time.Unix(created, 0), timeOrZero(made)
			return e, json.Unmarshal(probabilities, &e.Probabilities)
		})
}

// ClaimsOf lists the claims in which a user takes part, the newest first. Wagers have a round, perhaps one
// that still waits; predictions have none. Proposals of all kinds but a result are over if they are not younger than the
// given time.
func (t *Tx) ClaimsOf(user int64, wagers bool, now, endAfter time.Time) ([]Summary, error) {
	return many(t, `SELECT claims.id, ifnull(owner_id, 0), text, details, ifnull(expected_on, ''),
			ifnull(stakes, ''), claims.created_at, result_outcome_id, known_on, known_at,
			resolved_at, resolved_made_at, coalesce(entries.made_at, entries.created_at, claims.created_at), (
				SELECT sum(payout) FROM round_participants WHERE participant_id = participants.id), (
				SELECT json_group_array(coalesce(iif(`+connected(`participants.user_id`, `others.user_id`)+`, display_name, NULL),
					username, guest_name) ORDER BY others.id)
				FROM participants AS others LEFT JOIN users ON users.id = others.user_id
				WHERE others.claim_id = claims.id AND others.id <> participants.id), (
				SELECT json_group_array(username ORDER BY others.id)
				FROM participants AS others LEFT JOIN users ON users.id = others.user_id
				WHERE others.claim_id = claims.id AND others.id <> participants.id), (
				SELECT json_group_array(json_object('name', coalesce(iif(by_username AND `+
		connected(`participants.user_id`, `invitations.user_id`)+`, display_name, NULL), label),
					'username', iif(by_username, label, NULL)) ORDER BY invitations.id)
				FROM invitations JOIN rounds ON rounds.id = round_id LEFT JOIN users ON users.id = invitations.user_id
				WHERE claim_id = claims.id AND revealed_at IS NULL AND participant_id IS NULL AND declined_at IS NULL
					AND expires_at > ?), (
				SELECT json_group_array(json_object('id', id, 'label', label) ORDER BY position)
				FROM outcomes WHERE claim_id = claims.id), (
				SELECT json_group_array(probability ORDER BY position)
				FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id),
			EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id AND revealed_at IS NULL),
			EXISTS (SELECT 1 FROM round_participants JOIN rounds ON rounds.id = round_id
				WHERE participant_id = participants.id AND revealed_at IS NOT NULL),
			EXISTS (SELECT 1 FROM participants AS others WHERE others.claim_id = claims.id
				AND others.user_id <> participants.user_id), left_at IS NOT NULL,
			EXISTS (SELECT 1 FROM public_links WHERE claim_id = claims.id),
			EXISTS (SELECT 1 FROM shares WHERE claim_id = claims.id
				AND (participant_id IS NULL OR participant_id = participants.id)), (
				SELECT json_group_array(json_object('kind', kind,
					'disputed', json(iif(EXISTS (SELECT 1 FROM votes WHERE proposal_id = proposals.id AND NOT agree), 'true', 'false')),
					'voted', json(iif(EXISTS (SELECT 1 FROM votes WHERE proposal_id = proposals.id
						AND participant_id = participants.id), 'true', 'false'))) ORDER BY id)
				FROM proposals WHERE claim_id = claims.id
					-- Only those in the round decide about cancelling it
					AND (kind = 'result' OR (NOT explicit OR created_at > ?) AND (kind <> 'cancel' OR EXISTS (SELECT 1 FROM round_participants
						WHERE round_id = payload ->> 'round' AND participant_id = participants.id)))), (
				SELECT json_group_array(json_object('user', ifnull(users.id, 0), 'username', ifnull(username, ''),
					'displayName', ifnull(display_name, ''), 'guest', ifnull(guest_name, ''), 'brier', brier, 'payout', payout,
					'probabilities', json((SELECT json_group_array(probability ORDER BY position)
						FROM entries AS said JOIN entry_values ON entry_id = said.id JOIN outcomes ON outcomes.id = outcome_id
						WHERE said.round_id = rounds.id AND said.participant_id = others.id))) ORDER BY others.id)
				FROM rounds JOIN round_participants ON round_participants.round_id = rounds.id
				JOIN participants AS others ON others.id = round_participants.participant_id
				LEFT JOIN users ON users.id = others.user_id
				WHERE rounds.claim_id = claims.id AND revealed_at IS NOT NULL AND participants.left_at IS NULL)
		FROM claims
		JOIN participants ON participants.claim_id = claims.id AND user_id = ?
		LEFT JOIN entries ON entries.id = (
			SELECT id FROM entries WHERE participant_id = participants.id
			ORDER BY round_id IS NULL, ifnull(made_at, created_at) DESC, ifnull(entered_as, id) DESC LIMIT 1)
		WHERE EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id) = ?
		ORDER BY claims.created_at DESC, claims.id`, []any{now.Unix(), endAfter.Unix(), user, wagers},
		func(rows *sql.Rows) (s Summary, err error) {
			var created, updated int64
			var result resultColumns
			var others, usernames, invited, outcomes, probabilities, proposals, bets []byte
			if err := rows.Scan(&s.ID, &s.OwnerID, &s.Text, &s.Details, &s.ExpectedOn, &s.Stakes, &created,
				&result.outcome, &result.knownOn, &result.knownAt, &result.set, &result.made, &updated, &s.Payout, &others, &usernames, &invited, &outcomes,
				&probabilities, &s.Waits, &s.HasBet, &s.Shared, &s.Left, &s.IsPublic, &s.InGroups, &proposals, &bets); err != nil {
				return s, err
			}
			s.CreatedAt, s.UpdatedAt, s.Result = time.Unix(created, 0), time.Unix(updated, 0), result.result()
			return s, errors.Join(json.Unmarshal(others, &s.Others), json.Unmarshal(usernames, &s.Usernames), json.Unmarshal(invited, &s.Invited),
				json.Unmarshal(outcomes, &s.Outcomes),
				json.Unmarshal(probabilities, &s.Probabilities), json.Unmarshal(proposals, &s.Proposals),
				json.Unmarshal(bets, &s.Bets))
		})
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
	UserID  int64
	Outcome int // the position of the one that happened
	KnownOn string
	KnownAt time.Time
	// HasMoved: it counts in a copy of the claim, not here
	HasMoved bool
	Entry
}

// ResolvedEntriesOf returns the entries for one claim after the other, each in the order in which they were made.
func (t *Tx) ResolvedEntriesOf(user int64) ([]ResolvedEntry, error) {
	return t.resolvedEntries(`participants`, `user_id = ?`, user)
}

// ResolvedEntriesIn returns those of the logs that a group has seen before the result was known.
func (t *Tx) ResolvedEntriesIn(group string) ([]ResolvedEntry, error) {
	return t.resolvedEntries(`shares JOIN participants ON participants.id = shares.participant_id`,
		`group_id = ? AND shares.created_at < known_at`, group)
}

func (t *Tx) resolvedEntries(from, where string, arg any) ([]ResolvedEntry, error) {
	return many(t, `SELECT claims.id, ifnull(user_id, 0), position, known_on, known_at, log_moved_to IS NOT NULL,
			entries.id, entries.created_at, entries.made_at, (
			SELECT json_group_array(probability ORDER BY position)
			FROM entry_values JOIN outcomes ON outcomes.id = outcome_id WHERE entry_id = entries.id)
		FROM `+from+`
		JOIN claims ON claims.id = participants.claim_id
		JOIN outcomes ON outcomes.id = result_outcome_id
		JOIN entries ON entries.participant_id = participants.id
		WHERE `+where+` ORDER BY claims.id, participants.id,
			ifnull(entries.made_at, entries.created_at), ifnull(entered_as, entries.id)`, []any{arg},
		func(rows *sql.Rows) (e ResolvedEntry, err error) {
			var known, created int64
			var made sql.NullInt64
			var probabilities []byte
			if err := rows.Scan(&e.ClaimID, &e.UserID, &e.Outcome, &e.KnownOn, &known, &e.HasMoved,
				&e.ID, &created, &made, &probabilities); err != nil {
				return e, err
			}
			e.KnownAt, e.CreatedAt, e.MadeAt = time.Unix(known, 0), time.Unix(created, 0), timeOrZero(made)
			return e, json.Unmarshal(probabilities, &e.Probabilities)
		})
}

// ResolvedBet is what somebody with an account, or whose account was deleted, has scored in a round.
type ResolvedBet struct {
	ClaimID string
	RoundID int64
	UserID  int64 // 0: deleted
	KnownOn string
	Brier   int64
}

// ResolvedBetsIn returns those of the wagers that a group has seen before the result was known, one round after the other.
// Guests are left out. Only a round that counts, of a claim with a valid result, has scores.
func (t *Tx) ResolvedBetsIn(group string) ([]ResolvedBet, error) {
	return many(t, `SELECT claims.id, rounds.id, ifnull(user_id, 0), known_on, brier
		FROM shares
		JOIN claims ON claims.id = shares.claim_id
		JOIN rounds ON rounds.claim_id = claims.id
		JOIN round_participants ON round_id = rounds.id
		JOIN participants ON participants.id = round_participants.participant_id
		WHERE group_id = ? AND shares.participant_id IS NULL AND shares.created_at < known_at
			AND brier IS NOT NULL AND guest_name IS NULL
		ORDER BY claims.id, rounds.id, participants.id`, []any{group},
		func(rows *sql.Rows) (b ResolvedBet, err error) {
			return b, rows.Scan(&b.ClaimID, &b.RoundID, &b.UserID, &b.KnownOn, &b.Brier)
		})
}

// Duel compares a user with one of the others in a bet that has scores.
type Duel struct {
	ClaimID  string
	Name     string
	Username string // empty: a guest
	Lead     int64  // how much better the Brier score of the user is; below 0, the other one was closer
}

// DuelsOf returns the duels of a user, without people whose account was deleted.
func (t *Tx) DuelsOf(user int64) ([]Duel, error) {
	return many(t, `SELECT rounds.claim_id, coalesce(display_name, username, participants.guest_name), ifnull(username, ''), other.brier - own.brier
		FROM participants AS me
		JOIN round_participants AS own ON own.participant_id = me.id
		JOIN rounds ON rounds.id = own.round_id
		JOIN round_participants AS other ON other.round_id = rounds.id AND other.participant_id <> me.id
		JOIN participants ON participants.id = other.participant_id
		LEFT JOIN users ON users.id = participants.user_id
		WHERE me.user_id = ? AND own.brier IS NOT NULL AND other.brier IS NOT NULL
			AND coalesce(display_name, username, participants.guest_name) IS NOT NULL
		ORDER BY rounds.claim_id, participants.id`, []any{user},
		func(rows *sql.Rows) (d Duel, err error) {
			return d, rows.Scan(&d.ClaimID, &d.Name, &d.Username, &d.Lead)
		})
}
