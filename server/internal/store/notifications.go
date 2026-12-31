package store

import (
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
