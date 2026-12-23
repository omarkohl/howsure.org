package store

import "time"

// Confirmation is a mail with a link and a code. Only the hashes of both are known here.
type Confirmation struct {
	ID        string
	Purpose   string
	Email     string
	TokenHash []byte
	CodeHash  []byte
	Attempts  int // how often a code was tried
	CreatedAt time.Time
}

func (t *Tx) AddConfirmation(c Confirmation) error {
	return t.exec(`INSERT INTO confirmations (id, purpose, email, token_hash, code_hash, created_at)
		VALUES (?, ?, ?, ?, ?, ?)`, c.ID, c.Purpose, c.Email, c.TokenHash, c.CodeHash, c.CreatedAt.Unix())
}

func (t *Tx) DeleteConfirmation(id string) error {
	return t.exec(`DELETE FROM confirmations WHERE id = ?`, id)
}

// MailsTo counts the confirmations for an address after the given time.
func (t *Tx) MailsTo(email string, after time.Time) (n int, err error) {
	err = t.one(`SELECT count(*) FROM confirmations WHERE email = ? AND created_at > ?`,
		[]any{email, after.Unix()}, &n)
	return n, err
}

// Mails counts all confirmations after the given time.
func (t *Tx) Mails(after time.Time) (n int, err error) {
	err = t.one(`SELECT count(*) FROM confirmations WHERE created_at > ?`, []any{after.Unix()}, &n)
	return n, err
}

const confirmationColumns = `id, purpose, email, token_hash, code_hash, attempts`

func (c *Confirmation) fields() []any {
	return []any{&c.ID, &c.Purpose, &c.Email, &c.TokenHash, &c.CodeHash, &c.Attempts}
}

// TryCode returns an unused confirmation from after the given time and counts the attempt, as long as
// there were fewer than maxAttempts. Whether the code is right is up to the caller.
func (t *Tx) TryCode(id, purpose string, after time.Time, maxAttempts int) (Confirmation, error) {
	var c Confirmation
	err := t.one(`UPDATE confirmations SET attempts = attempts + 1
		WHERE id = ? AND purpose = ? AND used_at IS NULL AND created_at > ? AND attempts < ?
		RETURNING `+confirmationColumns, []any{id, purpose, after.Unix(), maxAttempts}, c.fields()...)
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

func (t *Tx) DeleteSessionsOf(user int64) error {
	return t.exec(`DELETE FROM sessions WHERE user_id = ?`, user)
}
