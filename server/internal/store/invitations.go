package store

import (
	"database/sql"
	"time"
)

// Invitation is a place in a waiting round for one new person.
type Invitation struct {
	ID            int64
	ClaimID       string
	RoundID       int64
	Label         string // what the inviter has typed
	DisplayName   string // of whoever was invited by username; not for everybody, see hideNames
	ByUsername    bool   // the label is one, whether or not somebody has it
	Token         string
	InviterID     int64 // who has made or renewed it last; 0 if the account is deleted
	UserID        int64 // who is invited; 0 if they have no account, which the inviter must not find out
	CreatedAt     time.Time
	ExpiresAt     time.Time
	DeclinedAt    time.Time // zero: not declined
	ParticipantID int64     // 0: has not joined
	IsTold        bool      // the owner knows that it has expired
}

const invitationColumns = `invitations.id, rounds.claim_id, round_id, label, token, ifnull(inviter_id, 0),
	ifnull(user_id, 0), invitations.created_at, expires_at, declined_at, ifnull(participant_id, 0),
	by_username, is_told, ifnull((SELECT display_name FROM users WHERE users.id = invitations.user_id AND by_username), '')
	FROM invitations JOIN rounds ON rounds.id = round_id`

func readInvitation(scan func(...any) error) (i Invitation, err error) {
	var created, expires int64
	var declined sql.NullInt64
	err = scan(&i.ID, &i.ClaimID, &i.RoundID, &i.Label, &i.Token, &i.InviterID, &i.UserID, &created, &expires,
		&declined, &i.ParticipantID, &i.ByUsername, &i.IsTold, &i.DisplayName)
	i.CreatedAt, i.ExpiresAt, i.DeclinedAt = time.Unix(created, 0), time.Unix(expires, 0), timeOrZero(declined)
	return i, err
}

// AddInvitation returns the id.
func (t *Tx) AddInvitation(i Invitation) (id int64, err error) {
	err = t.one(`INSERT INTO invitations
		(round_id, label, token, inviter_id, user_id, created_at, expires_at, by_username)
		VALUES (?, ?, ?, ?, nullif(?, 0), ?, ?, ?) RETURNING id`,
		[]any{i.RoundID, i.Label, i.Token, i.InviterID, i.UserID, i.CreatedAt.Unix(), i.ExpiresAt.Unix(), i.ByUsername}, &id)
	return id, err
}

// Invitations returns all of a claim, in the order in which they were made.
func (t *Tx) Invitations(claim string) ([]Invitation, error) {
	return many(t, `SELECT `+invitationColumns+` WHERE rounds.claim_id = ? ORDER BY invitations.id`, []any{claim},
		func(rows *sql.Rows) (Invitation, error) { return readInvitation(rows.Scan) })
}

// InvitationsTo returns those to a user who has not joined with them, the oldest first. The user does not hear of
// those from people whom they have blocked.
func (t *Tx) InvitationsTo(user int64) ([]Invitation, error) {
	return many(t, `SELECT `+invitationColumns+`
		WHERE user_id = ? AND participant_id IS NULL
			AND NOT EXISTS (SELECT 1 FROM blocks WHERE blocks.user_id = invitations.user_id AND blocked_id = inviter_id)
		ORDER BY invitations.id`, []any{user},
		func(rows *sql.Rows) (Invitation, error) { return readInvitation(rows.Scan) })
}

func (t *Tx) Invitation(id int64) (Invitation, error) {
	return t.invitation(`invitations.id = ?`, id)
}

func (t *Tx) InvitationByToken(token string) (Invitation, error) {
	return t.invitation(`token = ?`, token)
}

func (t *Tx) invitation(where string, arg any) (i Invitation, err error) {
	return readInvitation(func(into ...any) error {
		return t.one(`SELECT `+invitationColumns+` WHERE `+where, []any{arg}, into...)
	})
}

// UseInvitation notes who has joined with it.
func (t *Tx) UseInvitation(id, participant int64) error {
	return t.exec(`UPDATE invitations SET participant_id = ? WHERE id = ?`, participant, id)
}

func (t *Tx) DeclineInvitation(id int64, now time.Time) error {
	return t.exec(`UPDATE invitations SET declined_at = ? WHERE id = ?`, now.Unix(), id)
}

// GiveBackInvitation is for somebody who had joined with it and does not take part any more.
func (t *Tx) GiveBackInvitation(participant int64, now time.Time) error {
	return t.exec(`UPDATE invitations SET participant_id = NULL, declined_at = ? WHERE participant_id = ?`,
		now.Unix(), participant)
}

// ForgetInvitation deletes the one that somebody has joined with.
func (t *Tx) ForgetInvitation(participant int64) error {
	return t.exec(`DELETE FROM invitations WHERE participant_id = ?`, participant)
}

// RenewInvitation ends the old link.
func (t *Tx) RenewInvitation(id, inviter int64, token string, expires time.Time) error {
	return t.exec(`UPDATE invitations SET inviter_id = ?, token = ?, expires_at = ?, declined_at = NULL, is_told = 0
		WHERE id = ?`, inviter, token, expires.Unix(), id)
}

// SetTold is for one that has expired.
func (t *Tx) SetTold(id int64) error {
	return t.exec(`UPDATE invitations SET is_told = 1 WHERE id = ?`, id)
}

func (t *Tx) DeleteInvitation(id int64) error {
	return t.exec(`DELETE FROM invitations WHERE id = ?`, id)
}

// ClaimsWithExpired returns those with a waiting round for which no invitation was open any more at the given time, or one
// has expired of which the owner does not know yet.
func (t *Tx) ClaimsWithExpired(at time.Time) ([]string, error) {
	return many(t, `SELECT claim_id FROM rounds WHERE revealed_at IS NULL AND (NOT EXISTS (
			SELECT 1 FROM invitations WHERE round_id = rounds.id AND participant_id IS NULL
				AND declined_at IS NULL AND expires_at > ?1) OR EXISTS (
			SELECT 1 FROM invitations WHERE round_id = rounds.id AND participant_id IS NULL
				AND declined_at IS NULL AND expires_at <= ?1 AND NOT is_told))`, []any{at.Unix()},
		func(rows *sql.Rows) (id string, err error) { return id, rows.Scan(&id) })
}
