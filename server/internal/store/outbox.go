package store

import (
	"database/sql"
	"errors"
	"time"
)

// Kinds of mails in the outbox
const (
	CodeMail   = "code"
	NoticeMail = "notice"
	LinkMail   = "link"
)

// Outgoing is a mail that is on its way.
type Outgoing struct {
	ID                                    int64
	Kind                                  string
	Recipient, Subject, Body, Unsubscribe string
	ConfirmationID                        string // of a code
	LinkHash                              []byte // of an invitation to an address
	UserID                                int64  // who invites, else 0
	ExpiresAt                             time.Time
	Tries                                 int
}

// AddOutgoing puts a mail that is due at once.
func (t *Tx) AddOutgoing(m Outgoing, now time.Time) (id int64, err error) {
	err = t.one(`INSERT INTO outbox
			(kind, recipient, subject, body, unsubscribe, confirmation_id, link_hash, user_id, expires_at, next_try_at)
			VALUES (?, ?, ?, ?, ?, nullif(?, ''), ?, nullif(?, 0), ?, ?) RETURNING id`,
		[]any{m.Kind, m.Recipient, m.Subject, m.Body, m.Unsubscribe, m.ConfirmationID, m.LinkHash,
			m.UserID, m.ExpiresAt.Unix(), now.Unix()}, &id)
	return id, err
}

// ClaimOutgoing returns the mails that are due, codes first, and puts off their next try until the given time, so that
// nobody else sends them meanwhile. It drops those that are too old.
func (t *Tx) ClaimOutgoing(now, until time.Time) ([]Outgoing, error) {
	if err := t.exec(`DELETE FROM outbox WHERE expires_at <= ? AND next_try_at <= ?`, now.Unix(), now.Unix()); err != nil {
		return nil, err
	}
	due, err := many(t, `SELECT id, kind, recipient, subject, body, unsubscribe, ifnull(confirmation_id, ''), link_hash,
			ifnull(user_id, 0), expires_at, tries
		FROM outbox WHERE next_try_at <= ? ORDER BY kind != 'code', id LIMIT 50`, []any{now.Unix()},
		func(rows *sql.Rows) (m Outgoing, err error) {
			var expires int64
			err = rows.Scan(&m.ID, &m.Kind, &m.Recipient, &m.Subject, &m.Body, &m.Unsubscribe, &m.ConfirmationID,
				&m.LinkHash, &m.UserID, &expires, &m.Tries)
			m.ExpiresAt = time.Unix(expires, 0)
			return m, err
		})
	if err != nil {
		return nil, err
	}
	for _, m := range due {
		if err := t.exec(`UPDATE outbox SET next_try_at = ? WHERE id = ?`, until.Unix(), m.ID); err != nil {
			return nil, err
		}
	}
	return due, nil
}

// ClaimOutgoingAgain puts off the next try once more. It returns false if the mail is gone, or if somebody else has
// claimed it since it was claimed until the given time.
func (t *Tx) ClaimOutgoingAgain(id int64, claimed, until time.Time) (isOurs bool, err error) {
	err = t.one(`UPDATE outbox SET next_try_at = ? WHERE id = ? AND next_try_at = ? RETURNING 1`,
		[]any{until.Unix(), id, claimed.Unix()}, &isOurs)
	if errors.Is(err, ErrNotFound) {
		return false, nil
	}
	return isOurs, err
}

// TryOutgoingAgain counts a try that has failed.
func (t *Tx) TryOutgoingAgain(id int64, at time.Time) error {
	return t.exec(`UPDATE outbox SET tries = tries + 1, next_try_at = ? WHERE id = ?`, at.Unix(), id)
}

func (t *Tx) DeleteOutgoing(id int64) error {
	return t.exec(`DELETE FROM outbox WHERE id = ?`, id)
}
