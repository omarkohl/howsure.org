package store

import (
	"database/sql"
	"encoding/json"
	"time"
)

// GroupInvitation asks one user to join a group. It stays while they are in the group, as the answer to their request
// can get lost, and goes when they leave.
type GroupInvitation struct {
	ID         int64
	GroupID    string
	UserID     int64 // who is invited
	User       Known
	InviterID  int64
	Inviter    Known
	CreatedAt  time.Time
	ExpiresAt  time.Time
	DeclinedAt time.Time // zero: not declined
}

// IsOpen says whether the user can still join with it.
func (i GroupInvitation) IsOpen(at time.Time) bool {
	return i.DeclinedAt.IsZero() && at.Before(i.ExpiresAt)
}

// AddGroupInvitation takes the place of an earlier one of the same user.
func (t *Tx) AddGroupInvitation(i GroupInvitation) error {
	if err := t.ForgetGroupInvitation(i.GroupID, i.UserID); err != nil {
		return err
	}
	return t.exec(`INSERT INTO group_invitations (group_id, user_id, inviter_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`,
		i.GroupID, i.UserID, i.InviterID, i.CreatedAt.Unix(), i.ExpiresAt.Unix())
}

const notInGroup = `NOT EXISTS (SELECT 1 FROM group_members AS m WHERE m.group_id = i.group_id AND m.user_id = i.user_id)`

// GroupInvitations returns those of a group to people who are not in it, the oldest first.
func (t *Tx) GroupInvitations(group string) ([]GroupInvitation, error) {
	return t.groupInvitations(`i.group_id = ? AND `+notInGroup, group)
}

// GroupInvitationsTo returns those to a user who is not in the group, the oldest first. The user does not hear of those
// from people whom they have blocked.
func (t *Tx) GroupInvitationsTo(user int64) ([]GroupInvitation, error) {
	return t.groupInvitations(`i.user_id = ? AND `+notInGroup+`
		AND NOT EXISTS (SELECT 1 FROM blocks WHERE blocks.user_id = i.user_id AND blocked_id = inviter_id)`, user)
}

func (t *Tx) GroupInvitation(id int64) (GroupInvitation, error) {
	all, err := t.groupInvitations(`i.id = ?`, id)
	if err == nil && len(all) == 0 {
		err = ErrNotFound
	}
	if err != nil {
		return GroupInvitation{}, err
	}
	return all[0], nil
}

func (t *Tx) groupInvitations(where string, arg any) ([]GroupInvitation, error) {
	return many(t, `SELECT i.id, group_id, user_id, ifnull(users.username, ''), ifnull(users.display_name, ''),
			inviter_id, ifnull(inviter.username, ''), ifnull(inviter.display_name, ''), i.created_at, expires_at, declined_at
		FROM group_invitations AS i JOIN users ON users.id = user_id JOIN users AS inviter ON inviter.id = inviter_id
		WHERE `+where+` ORDER BY i.id`, []any{arg},
		func(rows *sql.Rows) (i GroupInvitation, err error) {
			var created, expires int64
			var declined sql.NullInt64
			err = rows.Scan(&i.ID, &i.GroupID, &i.UserID, &i.User.Username, &i.User.DisplayName,
				&i.InviterID, &i.Inviter.Username, &i.Inviter.DisplayName, &created, &expires, &declined)
			i.CreatedAt, i.ExpiresAt, i.DeclinedAt = time.Unix(created, 0), time.Unix(expires, 0), timeOrZero(declined)
			return i, err
		})
}

func (t *Tx) DeclineGroupInvitation(id int64, now time.Time) error {
	return t.exec(`UPDATE group_invitations SET declined_at = ? WHERE id = ?`, now.Unix(), id)
}

func (t *Tx) DeleteGroupInvitation(group string, id int64) error {
	return t.exec(`DELETE FROM group_invitations WHERE group_id = ? AND id = ?`, group, id)
}

// ForgetGroupInvitation deletes the one of a user, if there is one.
func (t *Tx) ForgetGroupInvitation(group string, user int64) error {
	return t.exec(`DELETE FROM group_invitations WHERE group_id = ? AND user_id = ?`, group, user)
}

// DeleteGroupInvitations deletes those that nobody could use any more at the given time.
func (t *Tx) DeleteGroupInvitations(before time.Time) error {
	return t.exec(`DELETE FROM group_invitations WHERE expires_at <= ?`, before.Unix())
}

// Knows says whether two users are in a common claim or group.
func (t *Tx) Knows(user, other int64) (knows bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM participants AS mine JOIN participants AS theirs USING (claim_id)
			WHERE mine.user_id = ?1 AND theirs.user_id = ?2)
		OR EXISTS (SELECT 1 FROM group_members AS mine JOIN group_members AS theirs USING (group_id)
			WHERE mine.user_id = ?1 AND theirs.user_id = ?2)`, []any{user, other}, &knows)
	return knows, err
}

// NextGroupInvitationMail is like NextInvitationMail. There is no token: only the invited account can use the id.
func (t *Tx) NextGroupInvitationMail(without []int64, now time.Time) (m InvitationMail, err error) {
	not, err := json.Marshal(append([]int64{}, without...)) // not null
	if err != nil {
		return m, err
	}
	var expires int64
	err = t.one(`SELECT i.id, inviter_id, ifnull(sender.username, ''), expires_at, users.id, users.email, ifnull(users.language, ''),
			users.mail_invitation AND declined_at IS NULL AND expires_at > ? AND `+notInGroup+`
				AND NOT EXISTS (SELECT 1 FROM blocks WHERE blocks.user_id = users.id AND blocked_id = inviter_id)
		FROM group_invitations AS i JOIN users ON users.id = i.user_id JOIN users AS sender ON sender.id = inviter_id
		WHERE mail_waits AND i.id NOT IN (SELECT value FROM json_each(?))
		ORDER BY random() LIMIT 1`, []any{now.Unix(), string(not)},
		&m.InvitationID, &m.SenderID, &m.Sender, &expires, &m.UserID, &m.Email, &m.Language, &m.Wanted)
	m.ExpiresAt = time.Unix(expires, 0)
	return m, err
}

// SetGroupMailWaits is like SetMailWaits. A new invitation has another id.
func (t *Tx) SetGroupMailWaits(m InvitationMail, waits bool) error {
	return t.exec(`UPDATE group_invitations SET mail_waits = ? WHERE id = ?`, waits, m.InvitationID)
}
