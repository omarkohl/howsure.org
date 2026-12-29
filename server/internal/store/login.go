package store

import (
	"errors"
	"time"
)

// Confirmation is a mail with a code, and with a link for a login. Only the hashes of both are known here.
type Confirmation struct {
	ID        string
	Purpose   string
	Email     string
	UserID    int64  // who asked for it; 0 for a login
	TokenHash []byte // nil without a link
	CodeHash  []byte
	Attempts  int // how often a code was tried
	CreatedAt time.Time
}

func (t *Tx) AddConfirmation(c Confirmation) error {
	return t.exec(`INSERT INTO confirmations (id, purpose, email, user_id, token_hash, code_hash, created_at)
		VALUES (?, ?, ?, nullif(?, 0), ?, ?, ?)`,
		c.ID, c.Purpose, c.Email, c.UserID, c.TokenHash, c.CodeHash, c.CreatedAt.Unix())
}

func (t *Tx) DeleteConfirmation(id string) error {
	return t.exec(`DELETE FROM confirmations WHERE id = ?`, id)
}

// DeleteConfirmations deletes those from outside of the given time, also what is left of deleted accounts.
func (t *Tx) DeleteConfirmations(after, until time.Time) error {
	return errors.Join(
		t.exec(`DELETE FROM confirmations WHERE created_at <= ? OR created_at > ?`, after.Unix(), until.Unix()),
		t.exec(`DELETE FROM forgotten_mails WHERE sent_at <= ? OR sent_at > ?`, after.Unix(), until.Unix()),
	)
}

// MailsTo counts the mails with a code to an address in the given time. There can be some from the future, if
// the clock was wrong.
func (t *Tx) MailsTo(email string, after, until time.Time) (n int, err error) {
	err = t.one(`SELECT (SELECT count(*) FROM confirmations WHERE email = ?1 AND created_at > ?3 AND created_at <= ?4)
		+ (SELECT count(*) FROM forgotten_mails WHERE address_hash = ?2 AND sent_at > ?3 AND sent_at <= ?4)`,
		[]any{email, t.hashOf(email), after.Unix(), until.Unix()}, &n)
	return n, err
}

// Mails counts all mails in the given time.
func (t *Tx) Mails(after, until time.Time) (n int, err error) {
	err = t.one(`SELECT (SELECT count(*) FROM confirmations WHERE created_at > ?1 AND created_at <= ?2)
		+ (SELECT count(*) FROM reminders WHERE sent_at > ?1 AND sent_at <= ?2)
		+ (SELECT count(*) FROM sent_mails WHERE sent_at > ?1 AND sent_at <= ?2)
		+ (SELECT count(*) FROM link_mails WHERE sent_at > ?1 AND sent_at <= ?2)
		+ (SELECT count(*) FROM forgotten_mails WHERE sent_at > ?1 AND sent_at <= ?2)`,
		[]any{after.Unix(), until.Unix()}, &n)
	return n, err
}

const confirmationColumns = `id, purpose, email, ifnull(user_id, 0), token_hash, code_hash, attempts`

func (c *Confirmation) fields() []any {
	return []any{&c.ID, &c.Purpose, &c.Email, &c.UserID, &c.TokenHash, &c.CodeHash, &c.Attempts}
}

// TryCode returns an unused confirmation from after the given time and counts the attempt, as long as
// there were fewer than maxAttempts. user is who asked for it, or 0 for a login. Whether the code is right
// is up to the caller.
func (t *Tx) TryCode(id, purpose string, user int64, after time.Time, maxAttempts int) (Confirmation, error) {
	var c Confirmation
	err := t.one(`UPDATE confirmations SET attempts = attempts + 1
		WHERE id = ? AND purpose = ? AND ifnull(user_id, 0) = ? AND used_at IS NULL AND created_at > ?
			AND attempts < ?
		RETURNING `+confirmationColumns, []any{id, purpose, user, after.Unix(), maxAttempts}, c.fields()...)
	return c, err
}

// ConfirmationByToken returns an unused confirmation from after the given time.
func (t *Tx) ConfirmationByToken(tokenHash []byte, purpose string, after time.Time) (Confirmation, error) {
	var c Confirmation
	err := t.one(`SELECT `+confirmationColumns+` FROM confirmations
		WHERE token_hash = ? AND purpose = ? AND used_at IS NULL AND created_at > ?`,
		[]any{tokenHash, purpose, after.Unix()}, c.fields()...)
	return c, err
}

// UseConfirmation ends both the link and the code.
func (t *Tx) UseConfirmation(id string, now time.Time) error {
	return t.exec(`UPDATE confirmations SET used_at = ? WHERE id = ?`, now.Unix(), id)
}

// EndConfirmations ends all mails that a user has asked for, and those to the address of the user. It also
// writes down whose they are, as the user is about to get another address.
func (t *Tx) EndConfirmations(u User, now time.Time) error {
	return t.exec(`UPDATE confirmations SET used_at = ifnull(used_at, ?1), user_id = ifnull(user_id, ?2)
		WHERE user_id = ?2 OR email = ?3`, now.Unix(), u.ID, u.Email)
}

func (t *Tx) AddSession(tokenHash []byte, user int64, now time.Time) error {
	return t.exec(`INSERT INTO sessions (token_hash, user_id, last_seen_at) VALUES (?, ?, ?)`,
		tokenHash, user, now.Unix())
}

// SessionUser returns who has a session that was seen after the given time, and when it was seen last.
func (t *Tx) SessionUser(tokenHash []byte, after time.Time) (User, time.Time, error) {
	var u User
	var seen int64
	err := t.one(`SELECT `+userColumns+`, last_seen_at FROM sessions JOIN users ON users.id = user_id
		WHERE token_hash = ? AND last_seen_at > ?`, []any{tokenHash, after.Unix()}, append(u.fields(), &seen)...)
	return u, time.Unix(seen, 0), err
}

func (t *Tx) TouchSession(tokenHash []byte, now time.Time) error {
	return t.exec(`UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?`, now.Unix(), tokenHash)
}

func (t *Tx) DeleteSession(tokenHash []byte) error {
	return t.exec(`DELETE FROM sessions WHERE token_hash = ?`, tokenHash)
}

// DeleteSessions deletes those that were seen last at the given time or before.
func (t *Tx) DeleteSessions(until time.Time) error {
	return t.exec(`DELETE FROM sessions WHERE last_seen_at <= ?`, until.Unix())
}

// CorrectSessions brings those back from the future that were used while the clock was wrong.
func (t *Tx) CorrectSessions(now time.Time) error {
	return t.exec(`UPDATE sessions SET last_seen_at = ?1 WHERE last_seen_at > ?1`, now.Unix())
}

// DeleteOtherSessions leaves the user logged in only where they are now.
func (t *Tx) DeleteOtherSessions(user int64, tokenHash []byte) error {
	return t.exec(`DELETE FROM sessions WHERE user_id = ? AND token_hash != ?`, user, tokenHash)
}

func (t *Tx) DeleteSessionsOf(user int64) error {
	return t.exec(`DELETE FROM sessions WHERE user_id = ?`, user)
}
