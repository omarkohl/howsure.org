package store

import (
	"database/sql"
	"time"
)

// Kinds of notices
const (
	Declined = "declined" // the person does not take part
	Expired  = "expired"  // nobody has answered in time
	NotMine  = "not_mine" // whoever has opened the link of a guest is somebody else
)

// Notice tells a user what has become of something. It stays until they close it.
type Notice struct {
	ID         int64
	UserID     int64
	ClaimID    string // empty: it is about no single one
	Text       string // of the claim
	IsWager    bool   // the claim is one, perhaps one that waits
	Kind       string
	Name       string
	ByUsername bool // the name is a username
	CreatedAt  time.Time
}

func (t *Tx) AddNotice(n Notice) error {
	return t.exec(`INSERT INTO notices (user_id, claim_id, kind, name, by_username, created_at) VALUES (?, nullif(?, ''), ?, ?, ?, ?)`,
		n.UserID, n.ClaimID, n.Kind, n.Name, n.ByUsername, n.CreatedAt.Unix())
}

// NoticesTo returns the latest first.
func (t *Tx) NoticesTo(user int64) ([]Notice, error) {
	return many(t, `SELECT id, user_id, ifnull(claim_id, ''), ifnull((SELECT text FROM claims WHERE claims.id = claim_id), ''),
			EXISTS (SELECT 1 FROM rounds WHERE rounds.claim_id = notices.claim_id), kind, name, by_username, created_at
		FROM notices WHERE user_id = ? ORDER BY id DESC`, []any{user},
		func(rows *sql.Rows) (n Notice, err error) {
			var created int64
			err = rows.Scan(&n.ID, &n.UserID, &n.ClaimID, &n.Text, &n.IsWager, &n.Kind, &n.Name, &n.ByUsername, &created)
			n.CreatedAt = time.Unix(created, 0)
			return n, err
		})
}

func (t *Tx) DeleteNotice(user, id int64) error {
	return t.exec(`DELETE FROM notices WHERE user_id = ? AND id = ?`, user, id)
}

// DeleteNoticesOfGuest is for a guest who gets another link.
func (t *Tx) DeleteNoticesOfGuest(user int64, name string) error {
	return t.exec(`DELETE FROM notices WHERE user_id = ? AND claim_id IS NULL AND name = ?`, user, name)
}

// DeleteNoticesAbout is for somebody who is invited to the claim again.
func (t *Tx) DeleteNoticesAbout(claim, name string) error {
	return t.exec(`DELETE FROM notices WHERE claim_id = ? AND name = ?`, claim, name)
}
