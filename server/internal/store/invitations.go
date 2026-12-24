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
	Label         string // what the inviter sees
	Token         string
	InviterID     int64 // who has made or renewed it last; 0 if the account is deleted
	UserID        int64 // who is invited; 0 if they have no account, which the inviter must not find out
	CreatedAt     time.Time
	ExpiresAt     time.Time
	DeclinedAt    time.Time // zero: not declined
	ParticipantID int64     // 0: has not joined
}

const invitationColumns = `invitations.id, rounds.claim_id, round_id, label, token, ifnull(inviter_id, 0),
	ifnull(user_id, 0), invitations.created_at, expires_at, declined_at, ifnull(participant_id, 0)
	FROM invitations JOIN rounds ON rounds.id = round_id`

func readInvitation(scan func(...any) error) (i Invitation, err error) {
	var created, expires int64
	var declined sql.NullInt64
	err = scan(&i.ID, &i.ClaimID, &i.RoundID, &i.Label, &i.Token, &i.InviterID, &i.UserID, &created, &expires,
		&declined, &i.ParticipantID)
	i.CreatedAt, i.ExpiresAt, i.DeclinedAt = time.Unix(created, 0), time.Unix(expires, 0), timeOrZero(declined)
	return i, err
}

func (t *Tx) AddInvitation(i Invitation) error {
	return t.exec(`INSERT INTO invitations
		(round_id, label, token, inviter_id, user_id, created_at, expires_at, mail_waits)
		VALUES (?, ?, ?, ?, nullif(?, 0), ?, ?, 1)`,
		i.RoundID, i.Label, i.Token, i.InviterID, i.UserID, i.CreatedAt.Unix(), i.ExpiresAt.Unix())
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

// RenewInvitation ends the old link, and there can be another mail.
func (t *Tx) RenewInvitation(id, inviter int64, token string, expires time.Time) error {
	return t.exec(`UPDATE invitations SET inviter_id = ?, token = ?, expires_at = ?, declined_at = NULL, mail_waits = 1
		WHERE id = ?`, inviter, token, expires.Unix(), id)
}

func (t *Tx) DeleteInvitation(id int64) error {
	return t.exec(`DELETE FROM invitations WHERE id = ?`, id)
}

// ClaimsWithoutMissing returns those with a waiting round for which no invitation was open any more at the
// given time.
func (t *Tx) ClaimsWithoutMissing(at time.Time) ([]string, error) {
	return many(t, `SELECT claim_id FROM rounds WHERE revealed_at IS NULL AND NOT EXISTS (
			SELECT 1 FROM invitations WHERE round_id = rounds.id AND participant_id IS NULL
				AND declined_at IS NULL AND expires_at > ?)`, []any{at.Unix()},
		func(rows *sql.Rows) (id string, err error) { return id, rows.Scan(&id) })
}
