package store

import (
	"database/sql"
	"errors"
	"time"
)

// Share says that a group sees a wager, or the log of one participant.
type Share struct {
	GroupID       string
	ParticipantID int64 // whose log; 0: the wager
	CreatedAt     time.Time
}

// SeenGroup is a group that sees something, or is proposed to.
type SeenGroup struct {
	ID      string
	Name    string
	Members int
	Member  bool // the user who asks
}

func (t *Tx) Shares(claim string) ([]Share, error) {
	return many(t, `SELECT group_id, ifnull(participant_id, 0), created_at FROM shares WHERE claim_id = ? ORDER BY id`, []any{claim},
		func(rows *sql.Rows) (s Share, err error) {
			var created int64
			err = rows.Scan(&s.GroupID, &s.ParticipantID, &created)
			s.CreatedAt = time.Unix(created, 0)
			return s, err
		})
}

// AddShare leaves an earlier one as it is.
func (t *Tx) AddShare(claim string, s Share) error {
	return t.exec(`INSERT INTO shares (group_id, claim_id, participant_id, created_at) VALUES (?, ?, nullif(?, 0), ?)
		ON CONFLICT DO NOTHING`, s.GroupID, claim, s.ParticipantID, s.CreatedAt.Unix())
}

func (t *Tx) DeleteShare(claim string, s Share) error {
	return errors.Join(
		t.exec(`DELETE FROM shares WHERE group_id = ? AND claim_id = ? AND ifnull(participant_id, 0) = ?`,
			s.GroupID, claim, s.ParticipantID),
		t.forgetDeletedEntries())
}

// DeleteWagerShares leaves the logs shared.
func (t *Tx) DeleteWagerShares(claim string) error {
	return t.exec(`DELETE FROM shares WHERE claim_id = ? AND participant_id IS NULL`, claim)
}

// MoveShares is for a log that goes on in another claim: the same groups see it there, with what was deleted from it.
func (t *Tx) MoveShares(from int64, claim string, to int64) error {
	return errors.Join(
		t.exec(`UPDATE shares SET claim_id = ?, participant_id = ? WHERE participant_id = ?`, claim, to, from),
		t.exec(`UPDATE deleted_entries SET participant_id = ? WHERE participant_id = ?`, to, from))
}

// PruneShares follows when somebody has gone from a group. A log goes with its owner, a wager and what is proposed about it
// with the last member who takes part.
func (t *Tx) PruneShares(group string) error {
	return t.prune(`shares.group_id = ?`, `payload ->> 'group' = ?`, group)
}

// pruneSharesOf is the same for somebody who has gone from a claim.
func (t *Tx) pruneSharesOf(claim string) error {
	return t.prune(`shares.claim_id = ?`, `proposals.claim_id = ?`, claim)
}

func (t *Tx) prune(shares, proposals, id string) error {
	return errors.Join(
		t.exec(`DELETE FROM shares WHERE `+shares+` AND NOT EXISTS (
			SELECT 1 FROM participants JOIN group_members ON group_members.user_id = participants.user_id
			WHERE claim_id = shares.claim_id AND group_id = shares.group_id
				AND (shares.participant_id IS NULL OR participants.id = shares.participant_id))`, id),
		t.exec(`DELETE FROM proposals WHERE kind = 'share' AND `+proposals+` AND NOT EXISTS (
			SELECT 1 FROM participants JOIN group_members ON group_members.user_id = participants.user_id
			WHERE claim_id = proposals.claim_id AND group_id = payload ->> 'group')`, id),
		t.forgetDeletedEntries())
}

// GroupsOfClaim returns those that see something of a claim, or are proposed to, by name.
func (t *Tx) GroupsOfClaim(claim string, user int64) ([]SeenGroup, error) {
	return many(t, `SELECT id, name, (SELECT count(*) FROM group_members WHERE group_id = groups.id),
			EXISTS (SELECT 1 FROM group_members WHERE group_id = groups.id AND user_id = ?1)
		FROM groups WHERE id IN (
			SELECT group_id FROM shares WHERE claim_id = ?2
			UNION SELECT payload ->> 'group' FROM proposals WHERE claim_id = ?2 AND kind = 'share')
		ORDER BY name COLLATE NOCASE, id`, []any{user, claim},
		func(rows *sql.Rows) (g SeenGroup, err error) {
			return g, rows.Scan(&g.ID, &g.Name, &g.Members, &g.Member)
		})
}

// ClaimsSharedWith returns all of which a group sees something, what was shared last comes first.
func (t *Tx) ClaimsSharedWith(group string) ([]string, error) {
	return many(t, `SELECT claim_id FROM shares WHERE group_id = ? GROUP BY claim_id ORDER BY min(created_at) DESC, min(id) DESC`,
		[]any{group}, func(rows *sql.Rows) (id string, err error) { return id, rows.Scan(&id) })
}

// ClaimsInGroupsOf returns all of which a group of the user sees something.
func (t *Tx) ClaimsInGroupsOf(user int64) ([]string, error) {
	return many(t, `SELECT DISTINCT claim_id FROM shares JOIN group_members USING (group_id) WHERE user_id = ? ORDER BY claim_id`,
		[]any{user}, func(rows *sql.Rows) (id string, err error) { return id, rows.Scan(&id) })
}

func (t *Tx) IsMember(group string, user int64) (is bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?)`, []any{group, user}, &is)
	return is, err
}

// DeletedEntry is what stays of an entry that was deleted from a shared log.
type DeletedEntry struct {
	ParticipantID int64
	CreatedAt     time.Time // both of the entry
	MadeAt        time.Time
	DeletedAt     time.Time
}

func (t *Tx) AddDeletedEntry(e DeletedEntry) error {
	return t.exec(`INSERT INTO deleted_entries (participant_id, created_at, made_at, deleted_at) VALUES (?, ?, ?, ?)`,
		e.ParticipantID, e.CreatedAt.Unix(), orNull(e.MadeAt), e.DeletedAt.Unix())
}

// DeletedEntries are in the order in which the entries were made.
func (t *Tx) DeletedEntries(claim string) ([]DeletedEntry, error) {
	return many(t, `SELECT participant_id, created_at, made_at, deleted_at
		FROM deleted_entries JOIN participants ON participants.id = participant_id
		WHERE claim_id = ? ORDER BY ifnull(made_at, created_at), deleted_entries.rowid`, []any{claim},
		func(rows *sql.Rows) (e DeletedEntry, err error) {
			var created, deleted int64
			var made sql.NullInt64
			err = rows.Scan(&e.ParticipantID, &created, &made, &deleted)
			e.CreatedAt, e.MadeAt, e.DeletedAt = time.Unix(created, 0), timeOrZero(made), time.Unix(deleted, 0)
			return e, err
		})
}

// forgetDeletedEntries is for logs that no group sees any more.
func (t *Tx) forgetDeletedEntries() error {
	return t.exec(`DELETE FROM deleted_entries
		WHERE participant_id NOT IN (SELECT participant_id FROM shares WHERE participant_id IS NOT NULL)`)
}

// Withdrawal is what a group sees of a log that was withdrawn.
type Withdrawal struct {
	Known
	UserID      int64
	SharedAt    time.Time
	WithdrawnAt time.Time
}

func (t *Tx) AddWithdrawal(group string, w Withdrawal) error {
	return t.exec(`INSERT INTO withdrawals (group_id, user_id, shared_at, withdrawn_at) VALUES (?, ?, ?, ?)`,
		group, w.UserID, w.SharedAt.Unix(), w.WithdrawnAt.Unix())
}

// Withdrawals returns the last one first.
func (t *Tx) Withdrawals(group string) ([]Withdrawal, error) {
	return many(t, `SELECT user_id, ifnull(username, ''), ifnull(display_name, ''), shared_at, withdrawn_at
		FROM withdrawals JOIN users ON users.id = user_id WHERE group_id = ? ORDER BY withdrawn_at DESC, withdrawals.rowid DESC`,
		[]any{group}, func(rows *sql.Rows) (w Withdrawal, err error) {
			var shared, withdrawn int64
			err = rows.Scan(&w.UserID, &w.Username, &w.DisplayName, &shared, &withdrawn)
			w.SharedAt, w.WithdrawnAt = time.Unix(shared, 0), time.Unix(withdrawn, 0)
			return w, err
		})
}

// ForgetWithdrawals is for somebody who has gone from the group.
func (t *Tx) ForgetWithdrawals(group string, user int64) error {
	return t.exec(`DELETE FROM withdrawals WHERE group_id = ? AND user_id = ?`, group, user)
}
