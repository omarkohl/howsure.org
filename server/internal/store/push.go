package store

import (
	"database/sql"
	"time"
)

// PushSubscription is a browser to which the server sends.
type PushSubscription struct {
	Endpoint     string
	P256dh, Auth []byte
}

// PushKey returns the key of the server, or ErrNotFound if it has none yet.
func (t *Tx) PushKey() (private []byte, err error) {
	err = t.one(`SELECT private FROM push_key`, nil, &private)
	return private, err
}

func (t *Tx) SetPushKey(private []byte) error {
	return t.exec(`INSERT INTO push_key (id, private) VALUES (1, ?)`, private)
}

// subscriptions is how many devices of one user get messages.
const subscriptions = 20

// AddPushSubscription also takes over a browser that another account has used before. The oldest ones of a user go if
// there are too many.
func (t *Tx) AddPushSubscription(user int64, sessionHash []byte, s PushSubscription, now time.Time) error {
	if err := t.exec(`INSERT INTO push_subscriptions (endpoint, user_id, session_hash, p256dh, auth, created_at)
			VALUES (?1, ?2, ?3, ?4, ?5, ?6)
			ON CONFLICT (endpoint) DO UPDATE SET user_id = ?2, session_hash = ?3, p256dh = ?4, auth = ?5, created_at = ?6`,
		s.Endpoint, user, sessionHash, s.P256dh, s.Auth, now.Unix()); err != nil {
		return err
	}
	return t.exec(`DELETE FROM push_subscriptions WHERE user_id = ?1 AND endpoint NOT IN
		(SELECT endpoint FROM push_subscriptions WHERE user_id = ?1 ORDER BY created_at DESC, rowid DESC LIMIT ?2)`,
		user, subscriptions)
}

// HasPushSubscription says whether this session gets messages there.
func (t *Tx) HasPushSubscription(sessionHash []byte, endpoint string) (has bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM push_subscriptions WHERE session_hash = ? AND endpoint = ?)`,
		[]any{sessionHash, endpoint}, &has)
	return has, err
}

func (t *Tx) DeletePushSubscription(user int64, endpoint string) error {
	return t.exec(`DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?`, user, endpoint)
}

// DeleteGonePushSubscription is for one that the push service does not know any more.
func (t *Tx) DeleteGonePushSubscription(endpoint string) error {
	return t.exec(`DELETE FROM push_subscriptions WHERE endpoint = ?`, endpoint)
}

func (t *Tx) PushSubscriptionsOf(user int64) ([]PushSubscription, error) {
	return many(t, `SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ? ORDER BY rowid`, []any{user},
		func(rows *sql.Rows) (s PushSubscription, err error) {
			err = rows.Scan(&s.Endpoint, &s.P256dh, &s.Auth)
			return s, err
		})
}

// PendingPush is a notification that waits to go to the devices.
type PendingPush struct {
	ID, UserID int64
	CreatedAt  time.Time
}

func (t *Tx) PendingPushes() ([]PendingPush, error) {
	return many(t, `SELECT id, user_id, created_at FROM notifications WHERE push_done_at IS NULL ORDER BY id LIMIT 100`, nil,
		func(rows *sql.Rows) (p PendingPush, err error) {
			var created int64
			err = rows.Scan(&p.ID, &p.UserID, &created)
			p.CreatedAt = time.Unix(created, 0)
			return p, err
		})
}

func (t *Tx) SetPushDone(id int64, sent bool, now time.Time) error {
	return t.exec(`UPDATE notifications SET push_done_at = ?, push_sent = ? WHERE id = ?`, now.Unix(), sent, id)
}

// PushesTo counts what has gone to the devices of a user.
func (t *Tx) PushesTo(user int64, after time.Time) (n int, err error) {
	err = t.one(`SELECT count(*) FROM notifications WHERE user_id = ? AND push_sent AND push_done_at > ?`,
		[]any{user, after.Unix()}, &n)
	return n, err
}
