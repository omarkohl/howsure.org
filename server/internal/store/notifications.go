package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

// Event is something that a user is told about. One of Proposal, Invitation and GroupInvitation is set.
type Event struct {
	Proposal    int64
	Participant int64 // whom a proposal is for
	// IsReminder: the first one about the proposal was not answered
	IsReminder      bool
	Invitation      int64
	GroupInvitation int64
	At              time.Time
}

// Notify notes the event for whoever it is for, if that person has an account. How they hear of it is decided later, when
// it is sent: by their settings, the limits and how things are by then. Call it in the transaction of the event.
//
// It takes the place of an earlier one that says the same: one of an invitation that is renewed, and a first one about a
// proposal whose mail still waits.
func (t *Tx) Notify(e Event) error {
	switch {
	case e.Proposal != 0:
		return errors.Join(
			t.exec(`DELETE FROM notifications WHERE proposal_id = ? AND participant_id = ? AND mail_done_at IS NULL`,
				e.Proposal, e.Participant),
			t.exec(`INSERT INTO notifications (user_id, proposal_id, participant_id, is_reminder, created_at)
				SELECT user_id, ?, id, ?, ? FROM participants WHERE id = ? AND user_id IS NOT NULL`,
				e.Proposal, e.IsReminder, e.At.Unix(), e.Participant))
	case e.Invitation != 0:
		return errors.Join(
			t.exec(`DELETE FROM notifications WHERE invitation_id = ?`, e.Invitation),
			t.exec(`INSERT INTO notifications (user_id, invitation_id, created_at)
				SELECT user_id, id, ? FROM invitations WHERE id = ? AND user_id IS NOT NULL`, e.At.Unix(), e.Invitation))
	default:
		return t.exec(`INSERT INTO notifications (user_id, group_invitation_id, created_at)
			SELECT user_id, id, ? FROM group_invitations WHERE id = ? AND user_id IS NOT NULL`,
			e.At.Unix(), e.GroupInvitation)
	}
}

// NotifyDue notes for each user the claims for which the day has come on which they expect a result. It does nothing for
// those that are noted already, or of which SkipReminders has taken care.
func (t *Tx) NotifyDue(r ReminderRules) error {
	return t.exec(`INSERT INTO notifications (user_id, claim_id, expected_on, created_at)
		SELECT users.id, claims.id, claims.expected_on, ? `+dueClaims+`
		ON CONFLICT DO NOTHING`, r.Until.Unix(), r.First, r.Last, int64(DayBegun.Seconds()))
}

// SetMailDone takes the time from which on the person knows of the event, or zero if the mail still waits.
func (t *Tx) SetMailDone(id int64, at time.Time) error {
	return t.exec(`UPDATE notifications SET mail_done_at = ? WHERE id = ?`, orNull(at), id)
}

// Kinds of notifications. That of a proposal is the kind of the proposal.
const (
	InvitationNotification      = "invitation"
	GroupInvitationNotification = "group_invitation"
	DueNotification             = "due"
)

// Notification is an event that still asks for something from the user.
type Notification struct {
	ID         int64
	Kind       string
	IsReminder bool
	CreatedAt  time.Time
	Sender     string // the username; empty: nobody, or the account is gone
	ClaimID    string // empty with an invitation: its claim is not to be read yet
	Text       string // of the claim
	IsWager    bool
	Group      string // its name
	Invitation int64  // the id of one to a wager or a group, else 0
}

// shownNotifications is how many the app gets.
const shownNotifications = 50

// NotificationsOf returns the unread ones, the latest first. It leaves out what is answered or over by now, invitations from somebody whom
// the user has blocked, and of a proposal all but the latest.
//
// Proposals of a blocked person are there on purpose: a block stops only what is new. The wager goes on, and silence can
// count as a yes in it, so the user has to hear of them.
func (t *Tx) NotificationsOf(user int64, now time.Time) ([]Notification, error) {
	return many(t, `SELECT n.id,
			CASE WHEN n.invitation_id IS NOT NULL THEN 'invitation'
				WHEN n.group_invitation_id IS NOT NULL THEN 'group_invitation'
				WHEN n.claim_id IS NOT NULL THEN 'due' ELSE p.kind END,
			n.is_reminder, n.created_at, ifnull(sender.username, ''), ifnull(c.id, ''), ifnull(c.text, ''),
			EXISTS (SELECT 1 FROM rounds WHERE rounds.claim_id = c.id), ifnull(groups.name, ''),
			coalesce(n.invitation_id, n.group_invitation_id, 0)
		FROM notifications AS n
		LEFT JOIN proposals AS p ON p.id = n.proposal_id
		LEFT JOIN participants AS proposer ON proposer.id = p.proposer_id
		LEFT JOIN invitations AS i ON i.id = n.invitation_id
		LEFT JOIN rounds AS r ON r.id = i.round_id
		LEFT JOIN group_invitations AS g ON g.id = n.group_invitation_id
		LEFT JOIN groups ON groups.id = g.group_id
		LEFT JOIN users AS sender ON sender.id = coalesce(proposer.user_id, i.inviter_id, g.inviter_id)
		LEFT JOIN claims AS c ON c.id = coalesce(p.claim_id, n.claim_id)
		WHERE n.user_id = ?1 AND n.read_at IS NULL
			AND (n.proposal_id IS NOT NULL
				OR NOT EXISTS (SELECT 1 FROM blocks WHERE blocks.user_id = ?1 AND blocked_id = sender.id))
			AND CASE
				WHEN p.id IS NOT NULL THEN
					NOT EXISTS (SELECT 1 FROM votes WHERE proposal_id = p.id AND votes.participant_id = n.participant_id)
					AND n.id = (SELECT max(id) FROM notifications AS m
						WHERE m.proposal_id = n.proposal_id AND m.participant_id = n.participant_id)
				WHEN i.id IS NOT NULL THEN
					i.participant_id IS NULL AND i.declined_at IS NULL AND i.expires_at > ?2 AND r.revealed_at IS NULL
					AND NOT EXISTS (SELECT 1 FROM participants WHERE claim_id = r.claim_id AND user_id = ?1)
				WHEN g.id IS NOT NULL THEN
					g.declined_at IS NULL AND g.expires_at > ?2
					AND NOT EXISTS (SELECT 1 FROM group_members AS m WHERE m.group_id = g.group_id AND m.user_id = ?1)
				ELSE
					c.result IS NULL AND c.expected_on = n.expected_on
					AND EXISTS (SELECT 1 FROM participants WHERE claim_id = c.id AND user_id = ?1 AND left_at IS NULL)
					AND NOT EXISTS (SELECT 1 FROM proposals WHERE claim_id = c.id AND kind = 'result')
			END
		ORDER BY n.id DESC LIMIT ?3`, []any{user, now.Unix(), shownNotifications},
		scanNotification)
}

func scanNotification(rows *sql.Rows) (n Notification, err error) {
	var created int64
	err = rows.Scan(&n.ID, &n.Kind, &n.IsReminder, &created, &n.Sender, &n.ClaimID, &n.Text, &n.IsWager, &n.Group,
		&n.Invitation)
	n.CreatedAt = time.Unix(created, 0)
	return n, err
}

// KeptRead is how long a notification is listed after the user has read it.
const KeptRead = 30 * 24 * time.Hour

// ReadNotifications marks those of the given ids as read that are the user's. It copies what they say, as a row of
// notifications goes with what it is about.
func (t *Tx) ReadNotifications(user int64, ids []int64, now time.Time) error {
	list, err := json.Marshal(append([]int64{}, ids...)) // not null
	if err != nil {
		return err
	}
	const theirs = ` user_id = ?1 AND read_at IS NULL AND id IN (SELECT value FROM json_each(?2))`
	return errors.Join(
		t.exec(`INSERT INTO read_notifications (id, user_id, kind, is_reminder, sender_id, claim_id, group_name,
				invitation_id, group_invitation_id, created_at, read_at)
			SELECT n.id, n.user_id,
				CASE WHEN n.invitation_id IS NOT NULL THEN 'invitation'
					WHEN n.group_invitation_id IS NOT NULL THEN 'group_invitation'
					WHEN n.claim_id IS NOT NULL THEN 'due' ELSE p.kind END,
				n.is_reminder, coalesce(proposer.user_id, i.inviter_id, g.inviter_id), coalesce(p.claim_id, n.claim_id),
				groups.name, n.invitation_id, n.group_invitation_id, n.created_at, ?3
			FROM (SELECT * FROM notifications WHERE`+theirs+`) AS n
			LEFT JOIN proposals AS p ON p.id = n.proposal_id
			LEFT JOIN participants AS proposer ON proposer.id = p.proposer_id
			LEFT JOIN invitations AS i ON i.id = n.invitation_id
			LEFT JOIN group_invitations AS g ON g.id = n.group_invitation_id
			LEFT JOIN groups ON groups.id = g.group_id`, user, string(list), now.Unix()),
		t.exec(`UPDATE notifications SET read_at = ?3 WHERE`+theirs, user, string(list), now.Unix()))
}

// ReadNotificationsOf returns those read not longer ago than KeptRead, the last read first. It leaves out claims in
// which the user no longer takes part, and invitations from somebody whom the user has blocked.
func (t *Tx) ReadNotificationsOf(user int64, now time.Time) ([]Notification, error) {
	return many(t, `SELECT r.id, r.kind, r.is_reminder, r.created_at, ifnull(sender.username, ''), ifnull(c.id, ''),
			ifnull(c.text, ''), EXISTS (SELECT 1 FROM rounds WHERE rounds.claim_id = c.id), ifnull(r.group_name, ''),
			coalesce(i.id, g.id, 0)
		FROM read_notifications AS r
		LEFT JOIN users AS sender ON sender.id = r.sender_id
		LEFT JOIN claims AS c ON c.id = r.claim_id
		LEFT JOIN invitations AS i ON i.id = r.invitation_id AND i.user_id = r.user_id
		LEFT JOIN group_invitations AS g ON g.id = r.group_invitation_id AND g.user_id = r.user_id
		WHERE r.user_id = ?1 AND r.read_at > ?2
			AND CASE
				WHEN r.claim_id IS NULL THEN
					NOT EXISTS (SELECT 1 FROM blocks WHERE blocks.user_id = ?1 AND blocked_id = sender.id)
				ELSE EXISTS (SELECT 1 FROM participants WHERE claim_id = r.claim_id AND user_id = ?1 AND left_at IS NULL)
			END
		ORDER BY r.read_at DESC, r.id DESC LIMIT 100`, []any{user, now.Add(-KeptRead).Unix()}, scanNotification)
}

// ForgetReadNotifications deletes those read before the given time.
func (t *Tx) ForgetReadNotifications(before time.Time) error {
	return t.exec(`DELETE FROM read_notifications WHERE read_at <= ?`, before.Unix())
}
