package store

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"errors"
	"time"
)

type User struct {
	ID       int64
	Key      string // random; tells accounts apart outside of the server, where an id would show how many there are
	Email    string
	Username string // empty until chosen
	// DisplayName is shown instead of the username. Empty if there is none; several users can have the same.
	DisplayName string
	// RemindResult: wants a mail when the result of a claim is expected
	RemindResult bool
	// MailInvitation: wants a mail when somebody invites them
	MailInvitation bool
	// MailResult: wants a mail when somebody proposes a result
	MailResult bool
	// Language and Stakes are what the user has chosen last. Empty until then.
	Language, Stakes string
	// Amount is what the user had at stake last, in hundredths; 0 until then
	Amount int64
	// How the user likes to use the app
	Shortcuts, StartsWithTable bool
	// DateFormat is such as "DD.MM.YYYY", or "auto"
	DateFormat string
}

const userColumns = `users.id, users.key, users.email, ifnull(users.username, ''), ifnull(users.display_name, ''),
	users.remind_result, users.mail_invitation, users.mail_result, ifnull(users.language, ''), ifnull(users.preferred_stakes, ''),
	ifnull(users.preferred_amount, 0), users.uses_shortcuts, users.starts_with_table, users.date_format`

func (u *User) fields() []any {
	return []any{&u.ID, &u.Key, &u.Email, &u.Username, &u.DisplayName, &u.RemindResult, &u.MailInvitation, &u.MailResult,
		&u.Language, &u.Stakes, &u.Amount, &u.Shortcuts, &u.StartsWithTable, &u.DateFormat}
}

// EnsureUser returns the account of an address, and creates it first if there is none.
func (t *Tx) EnsureUser(email string, now time.Time) (User, error) {
	var u User
	err := t.one(`SELECT `+userColumns+` FROM users WHERE email = ?`, []any{email}, u.fields()...)
	if errors.Is(err, ErrNotFound) {
		err = t.one(`INSERT INTO users (key, email, created_at) VALUES (?, ?, ?) RETURNING `+userColumns,
			[]any{rand.Text(), email, now.Unix()}, u.fields()...)
	}
	return u, err
}

// UsernameTaken says whether somebody has the name, or had it before.
func (t *Tx) UsernameTaken(name string) (taken bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM users WHERE username = ?)
		OR EXISTS (SELECT 1 FROM former_usernames WHERE name_hash = ?)`, []any{name, hashOfName(name)}, &taken)
	return taken, err
}

// hashOfName has no key, as names stay taken for longer than the server runs.
func hashOfName(name string) []byte {
	sum := sha256.Sum256([]byte(name))
	return sum[:]
}

// ChangeUsername keeps the present name from everybody, also from the same user.
func (t *Tx) ChangeUsername(u User, name string) error {
	return errors.Join(t.keepUsername(u), t.exec(`UPDATE users SET username = ? WHERE id = ?`, name, u.ID))
}

func (t *Tx) keepUsername(u User) error {
	if u.Username == "" {
		return nil
	}
	return t.exec(`INSERT INTO former_usernames (name_hash) VALUES (?) ON CONFLICT DO NOTHING`, hashOfName(u.Username))
}

func (t *Tx) SetDisplayName(user int64, name string) error {
	return t.exec(`UPDATE users SET display_name = nullif(?, '') WHERE id = ?`, name, user)
}

func (t *Tx) User(id int64) (User, error) {
	var u User
	err := t.one(`SELECT `+userColumns+` FROM users WHERE id = ?`, []any{id}, u.fields()...)
	return u, err
}

// FindUser returns the id of the account with a username or an address, or 0. The other one is empty.
func (t *Tx) FindUser(username, email string) (id int64, err error) {
	err = t.one(`SELECT ifnull(max(id), 0) FROM users WHERE username = ? OR email = ?`, []any{username, email}, &id)
	return id, err
}

func (t *Tx) EmailTaken(email string) (taken bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM users WHERE email = ?)`, []any{email}, &taken)
	return taken, err
}

func (t *Tx) SetEmail(user int64, email string) error {
	return t.exec(`UPDATE users SET email = ? WHERE id = ?`, email, user)
}

func (t *Tx) SetRemindResult(user int64, on bool) error {
	return t.exec(`UPDATE users SET remind_result = ? WHERE id = ?`, on, user)
}

func (t *Tx) SetMailInvitation(user int64, on bool) error {
	return t.exec(`UPDATE users SET mail_invitation = ? WHERE id = ?`, on, user)
}

func (t *Tx) SetMailResult(user int64, on bool) error {
	return t.exec(`UPDATE users SET mail_result = ? WHERE id = ?`, on, user)
}

func (t *Tx) SetLanguage(user int64, language string) error {
	return t.exec(`UPDATE users SET language = ? WHERE id = ?`, language, user)
}

func (t *Tx) SetUserStakes(user int64, stakes string) error {
	return t.exec(`UPDATE users SET preferred_stakes = ? WHERE id = ?`, stakes, user)
}

func (t *Tx) SetUserAmount(user, amount int64) error {
	return t.exec(`UPDATE users SET preferred_amount = ? WHERE id = ?`, amount, user)
}

func (t *Tx) SetShortcuts(user int64, on bool) error {
	return t.exec(`UPDATE users SET uses_shortcuts = ? WHERE id = ?`, on, user)
}

func (t *Tx) SetStartsWithTable(user int64, on bool) error {
	return t.exec(`UPDATE users SET starts_with_table = ? WHERE id = ?`, on, user)
}

func (t *Tx) SetDateFormat(user int64, format string) error {
	return t.exec(`UPDATE users SET date_format = ? WHERE id = ?`, format, user)
}

// DeleteUser also deletes the sessions, all mails to the address, and the claims that the user owns. Those
// with other people need another owner before. What stays are hashes: of the username, which nobody else gets, and of
// the addresses, as the mails still count.
func (t *Tx) DeleteUser(u User) error {
	if err := t.keepMailCounts(u); err != nil {
		return err
	}
	return errors.Join(
		t.keepUsername(u),
		t.exec(`DELETE FROM claims WHERE owner_id = ?`, u.ID),
		t.exec(`DELETE FROM confirmations WHERE email = ?`, u.Email),
		t.exec(`DELETE FROM users WHERE id = ?`, u.ID),
	)
}

// keepMailCounts is for the mails that go with the account. The next clean-up deletes those that are older than a day.
func (t *Tx) keepMailCounts(u User) error {
	type sent struct {
		address string
		at      int64
	}
	codes, err := many(t, `SELECT email, created_at FROM confirmations WHERE user_id = ? OR email = ?`,
		[]any{u.ID, u.Email}, func(rows *sql.Rows) (s sent, err error) { return s, rows.Scan(&s.address, &s.at) })
	for _, s := range codes {
		err = errors.Join(err, t.exec(`INSERT INTO forgotten_mails (address_hash, sent_at) VALUES (?, ?)`,
			t.hashOf(s.address), s.at))
	}
	return errors.Join(err, t.exec(`INSERT INTO forgotten_mails (sent_at) SELECT sent_at FROM reminders WHERE user_id = ?`, u.ID))
}

// Records are what is written down about a user besides the claims.
type Records struct {
	CreatedAt time.Time
	Sessions  []time.Time // when each was seen last
	Mails     []SentMail
	Reminders []SentReminder
	// InvitationMails is when the mails about invitations went out.
	InvitationMails []time.Time
	// ResultMails is when the mails about proposed results went out.
	ResultMails []time.Time
	Blocked     []Known
	Picture     []byte // nil if there is none
}

type SentMail struct {
	Purpose string
	Email   string
	SentAt  time.Time
	UsedAt  *time.Time
}

type SentReminder struct {
	ExpectedOn string
	SentAt     time.Time
}

func (t *Tx) RecordsOf(u User) (r Records, err error) {
	var created int64
	if err := t.one(`SELECT created_at FROM users WHERE id = ?`, []any{u.ID}, &created); err != nil {
		return r, err
	}
	r.CreatedAt = time.Unix(created, 0)
	r.Sessions, err = many(t, `SELECT last_seen_at FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC`,
		[]any{u.ID}, func(rows *sql.Rows) (time.Time, error) {
			var seen int64
			err := rows.Scan(&seen)
			return time.Unix(seen, 0), err
		})
	if err != nil {
		return r, err
	}
	r.Mails, err = many(t, `SELECT purpose, email, created_at, used_at FROM confirmations
		WHERE user_id = ? OR email = ? ORDER BY rowid`,
		[]any{u.ID, u.Email}, func(rows *sql.Rows) (m SentMail, err error) {
			var sent int64
			var used sql.NullInt64
			err = rows.Scan(&m.Purpose, &m.Email, &sent, &used)
			m.SentAt = time.Unix(sent, 0)
			if used.Valid {
				at := time.Unix(used.Int64, 0)
				m.UsedAt = &at
			}
			return m, err
		})
	if err != nil {
		return r, err
	}
	// Without those of SkipReminders
	r.Reminders, err = many(t, `SELECT expected_on, sent_at FROM reminders
		WHERE user_id = ? AND length(token_hash) = 32 ORDER BY rowid`,
		[]any{u.ID}, func(rows *sql.Rows) (m SentReminder, err error) {
			var sent int64
			err = rows.Scan(&m.ExpectedOn, &sent)
			m.SentAt = time.Unix(sent, 0)
			return m, err
		})
	if err != nil {
		return r, err
	}
	if r.InvitationMails, err = t.sentMails(InvitationMails, u.ID); err != nil {
		return r, err
	}
	if r.ResultMails, err = t.sentMails(ResultMails, u.ID); err != nil {
		return r, err
	}
	if r.Blocked, err = t.BlockedBy(u.ID); err != nil {
		return r, err
	}
	r.Picture, err = t.PictureOf(u.ID)
	return r, err
}

func (t *Tx) sentMails(kind MailKind, user int64) ([]time.Time, error) {
	return many(t, `SELECT sent_at FROM sent_mails WHERE kind = ? AND user_id = ? ORDER BY rowid`, []any{kind, user},
		func(rows *sql.Rows) (time.Time, error) {
			var sent int64
			err := rows.Scan(&sent)
			return time.Unix(sent, 0), err
		})
}
