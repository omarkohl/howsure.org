package store

import (
	"crypto/hmac"
	"crypto/sha256"
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

// InvitationMail is an invitation for which the server has not decided yet whether a mail goes out.
type InvitationMail struct {
	InvitationID int64
	Token        string // of the invitation
	SenderID     int64
	Sender       string // the username
	ExpiresAt    time.Time
	UserID       int64 // 0 if nobody with an account is invited
	Email        string
	// Wanted: the person can still join, wants such mails and has not blocked the sender, who still has an account
	Wanted bool
}

// NextInvitationMail returns any one, but none of the given ones, or ErrNotFound. With the oldest first, a few that
// always fail would hold up all others.
func (t *Tx) NextInvitationMail(without []int64, now time.Time) (m InvitationMail, err error) {
	not, err := json.Marshal(append([]int64{}, without...)) // not null
	if err != nil {
		return m, err
	}
	var expires int64
	err = t.one(`SELECT invitations.id, token, ifnull(sender.id, 0), ifnull(sender.username, ''), expires_at,
			ifnull(users.id, 0), ifnull(users.email, ''),
			ifnull(sender.id AND users.mail_invitation AND declined_at IS NULL AND participant_id IS NULL AND expires_at > ?
				AND revealed_at IS NULL
				AND NOT EXISTS (SELECT 1 FROM participants WHERE claim_id = claims.id AND user_id = users.id)
				AND NOT EXISTS (SELECT 1 FROM blocks WHERE user_id = users.id AND blocked_id = sender.id), 0)
		FROM invitations
		JOIN rounds ON rounds.id = round_id
		JOIN claims ON claims.id = rounds.claim_id
		LEFT JOIN users AS sender ON sender.id = inviter_id
		LEFT JOIN users ON users.id = invitations.user_id
		WHERE mail_waits AND frozen_at IS NULL AND invitations.id NOT IN (SELECT value FROM json_each(?))
		ORDER BY random() LIMIT 1`, []any{now.Unix(), string(not)},
		&m.InvitationID, &m.Token, &m.SenderID, &m.Sender, &expires, &m.UserID, &m.Email, &m.Wanted)
	m.ExpiresAt = time.Unix(expires, 0)
	return m, err
}

// SetMailWaits says whether the server still has to decide about a mail for an invitation. It does nothing if the
// invitation has another token by now: the new one has a mail of its own.
func (t *Tx) SetMailWaits(m InvitationMail, waits bool) error {
	return t.exec(`UPDATE invitations SET mail_waits = ? WHERE id = ? AND token = ?`, waits, m.InvitationID, m.Token)
}

// RoundMail is for a participant of earlier rounds who has not heard of a new one.
type RoundMail struct {
	ID       int64
	ClaimID  string
	SenderID int64
	Sender   string // the username
	UserID   int64
	Email    string
	// Wanted: the round still waits for the person, who wants such mails and has not blocked the sender. The sender
	// still has an account.
	Wanted bool
	// LastAt is when the person got a mail about a round of this claim before, or zero
	LastAt        time.Time
	ParticipantID int64
}

func (t *Tx) AddRoundMail(round, participant int64) error {
	return t.exec(`INSERT INTO round_mails (round_id, participant_id) VALUES (?, ?)`, round, participant)
}

// NextRoundMail returns any one, but none of the given ones, or ErrNotFound. While a result is proposed the mails wait:
// nobody could answer. For the order, see NextInvitationMail.
func (t *Tx) NextRoundMail(without []int64) (m RoundMail, err error) {
	not, err := json.Marshal(append([]int64{}, without...)) // not null
	if err != nil {
		return m, err
	}
	var last sql.NullInt64
	err = t.one(`SELECT round_mails.id, rounds.claim_id, ifnull(sender.id, 0), ifnull(sender.username, ''), users.id, users.email,
			ifnull(sender.id AND users.mail_invitation AND revealed_at IS NULL
				AND NOT EXISTS (SELECT 1 FROM round_participants AS bets
					WHERE bets.round_id = rounds.id AND bets.participant_id = participants.id)
				AND NOT EXISTS (SELECT 1 FROM round_declines AS declines
					WHERE declines.round_id = rounds.id AND declines.participant_id = participants.id)
				AND NOT EXISTS (SELECT 1 FROM blocks WHERE user_id = users.id AND blocked_id = sender.id), 0),
			participants.round_mail_at, participants.id
		FROM round_mails
		JOIN rounds ON rounds.id = round_id
		JOIN participants ON participants.id = participant_id
		JOIN users ON users.id = participants.user_id
		LEFT JOIN participants AS proposer ON proposer.id = rounds.proposer_id
		LEFT JOIN users AS sender ON sender.id = proposer.user_id
		WHERE waits AND frozen_at IS NULL AND round_mails.id NOT IN (SELECT value FROM json_each(?))
		ORDER BY random() LIMIT 1`, []any{string(not)},
		&m.ID, &m.ClaimID, &m.SenderID, &m.Sender, &m.UserID, &m.Email, &m.Wanted, &last, &m.ParticipantID)
	m.LastAt = timeOrZero(last)
	return m, err
}

// SetRoundMailAt takes zero if the mail was not sent after all.
func (t *Tx) SetRoundMailAt(participant int64, at time.Time) error {
	return t.exec(`UPDATE participants SET round_mail_at = ? WHERE id = ?`, orNull(at), participant)
}

// SetRoundMailWaits says whether the server still has to decide about a mail. It does nothing if the round is over.
func (t *Tx) SetRoundMailWaits(id int64, waits bool) error {
	return t.exec(`UPDATE round_mails SET waits = ? WHERE id = ?`, waits, id)
}

// addressHash stands for the address of a user where the account can be gone before what is written down.
func (t *Tx) addressHash(user int64) ([]byte, error) {
	u, err := t.User(user)
	return t.hashOf(u.Email), err
}

func (t *Tx) hashOf(address string) []byte {
	mac := hmac.New(sha256.New, t.addressKey)
	mac.Write([]byte(address))
	return mac.Sum(nil)
}

// MailKind says which setting a mail belongs to.
type MailKind string

const (
	InvitationMails MailKind = "invitation"
	ResultMails     MailKind = "result"
)

// AddSentMail takes 0 for a sender whose account is gone.
func (t *Tx) AddSentMail(kind MailKind, sender, user int64, tokenHash []byte, now time.Time) (err error) {
	var hash []byte
	if sender != 0 {
		if hash, err = t.addressHash(sender); err != nil {
			return err
		}
	}
	return t.exec(`INSERT INTO sent_mails (kind, sender_hash, user_id, token_hash, sent_at) VALUES (?, ?, ?, ?, ?)`,
		kind, hash, user, tokenHash, now.Unix())
}

func (t *Tx) DeleteSentMail(tokenHash []byte) error {
	return t.exec(`DELETE FROM sent_mails WHERE token_hash = ?`, tokenHash)
}

// MailsCausedBy counts the mails to others in the given time.
func (t *Tx) MailsCausedBy(sender int64, after, until time.Time) (n int, err error) {
	hash, err := t.addressHash(sender)
	if err != nil {
		return 0, err
	}
	err = t.one(`SELECT count(*) FROM sent_mails WHERE sender_hash = ? AND sent_at > ? AND sent_at <= ?`,
		[]any{hash, after.Unix(), until.Unix()}, &n)
	return n, err
}

// MailsFromOthers counts those that a user has got in the given time.
func (t *Tx) MailsFromOthers(user int64, after, until time.Time) (n int, err error) {
	err = t.one(`SELECT count(*) FROM sent_mails WHERE user_id = ? AND sent_at > ? AND sent_at <= ?`,
		[]any{user, after.Unix(), until.Unix()}, &n)
	return n, err
}

// UserOfSentMail returns to whom the mail of this kind with this token went.
func (t *Tx) UserOfSentMail(kind MailKind, tokenHash []byte) (user int64, err error) {
	err = t.one(`SELECT user_id FROM sent_mails WHERE kind = ? AND token_hash = ? AND user_id IS NOT NULL`, []any{kind, tokenHash}, &user)
	return user, err
}

// EndSentMailLinks makes the links that turn mails off useless in all mails to a user.
func (t *Tx) EndSentMailLinks(user int64) error {
	return t.exec(`UPDATE sent_mails SET token_hash = randomblob(32) WHERE user_id = ?`, user)
}

// ForgetSenders is for mails from before the given time: they do not count for a limit any more.
func (t *Tx) ForgetSenders(before time.Time) error {
	return t.exec(`UPDATE sent_mails SET sender_hash = NULL WHERE sender_hash IS NOT NULL AND sent_at <= ?`, before.Unix())
}

// DeleteSentMails deletes those from outside of the given time.
func (t *Tx) DeleteSentMails(after, until time.Time) error {
	return t.exec(`DELETE FROM sent_mails WHERE sent_at <= ? OR sent_at > ?`, after.Unix(), until.Unix())
}

// ForgetClaimMails removes when somebody has got a mail about a round or a result, from outside of the given time.
func (t *Tx) ForgetClaimMails(after, until time.Time) error {
	return errors.Join(
		t.exec(`UPDATE participants SET round_mail_at = NULL WHERE round_mail_at <= ? OR round_mail_at > ?`, after.Unix(), until.Unix()),
		t.exec(`UPDATE participants SET result_mail_at = NULL WHERE result_mail_at <= ? OR result_mail_at > ?`, after.Unix(), until.Unix()))
}

// CountInvitation notes that a user has given one, whatever becomes of it.
func (t *Tx) CountInvitation(user int64, now time.Time) error {
	hash, err := t.addressHash(user)
	if err != nil {
		return err
	}
	return t.exec(`INSERT INTO given_invitations (address_hash, created_at) VALUES (?, ?)`, hash, now.Unix())
}

func (t *Tx) InvitationsGivenBy(user int64, after, until time.Time) (n int, err error) {
	hash, err := t.addressHash(user)
	if err != nil {
		return 0, err
	}
	err = t.one(`SELECT count(*) FROM given_invitations WHERE address_hash = ? AND created_at > ? AND created_at <= ?`,
		[]any{hash, after.Unix(), until.Unix()}, &n)
	return n, err
}

// DeleteInvitationCounts deletes those from outside of the given time.
func (t *Tx) DeleteInvitationCounts(after, until time.Time) error {
	return t.exec(`DELETE FROM given_invitations WHERE created_at <= ? OR created_at > ?`, after.Unix(), until.Unix())
}

// Block does nothing if it is so already.
func (t *Tx) Block(user, blocked int64, now time.Time) error {
	return t.exec(`INSERT INTO blocks (user_id, blocked_id, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`,
		user, blocked, now.Unix())
}

func (t *Tx) Unblock(user, blocked int64) error {
	return t.exec(`DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?`, user, blocked)
}

// HasBlocked says whether user has blocked the other one.
func (t *Tx) HasBlocked(user, other int64) (blocked bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?)`, []any{user, other}, &blocked)
	return blocked, err
}

// Known is somebody whom a user can choose from a list.
type Known struct {
	Username, DisplayName string
	Since                 time.Time // when the user has blocked them; zero in PartnersOf
}

// BlockedBy returns whom a user has blocked, by username.
func (t *Tx) BlockedBy(user int64) ([]Known, error) {
	return many(t, `SELECT ifnull(username, ''), ifnull(display_name, ''), blocks.created_at
		FROM blocks JOIN users ON users.id = blocked_id WHERE user_id = ? ORDER BY username`, []any{user},
		func(rows *sql.Rows) (k Known, err error) {
			var since int64
			err = rows.Scan(&k.Username, &k.DisplayName, &since)
			k.Since = time.Unix(since, 0)
			return k, err
		})
}

// PartnersOf returns with whom a user has been in a revealed round, the latest first, without those whom the
// user has blocked.
func (t *Tx) PartnersOf(user int64) ([]Known, error) {
	return many(t, `SELECT username, ifnull(display_name, '')
		FROM participants AS me
		JOIN round_participants AS mine ON mine.participant_id = me.id
		JOIN rounds ON rounds.id = mine.round_id AND revealed_at IS NOT NULL
		JOIN round_participants AS theirs ON theirs.round_id = rounds.id
		JOIN participants AS they ON they.id = theirs.participant_id
		JOIN users ON users.id = they.user_id
		WHERE me.user_id = ?1 AND users.id <> ?1
			AND NOT EXISTS (SELECT 1 FROM blocks WHERE user_id = ?1 AND blocked_id = users.id)
		GROUP BY users.id ORDER BY max(revealed_at) DESC, username`, []any{user},
		func(rows *sql.Rows) (k Known, err error) { return k, rows.Scan(&k.Username, &k.DisplayName) })
}
