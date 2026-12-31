package store

import (
	"database/sql"
	"errors"
	"time"
)

// GuestLink turns a guest of the owner into an account.
type GuestLink struct {
	Token     string
	OwnerID   int64
	Name      string
	ExpiresAt time.Time
	UserID    int64 // who has used it, or 0
}

// GuestPlace is a guest in one claim.
type GuestPlace struct {
	ParticipantID int64
	ClaimID, Text string
	Name          string
}

func (t *Tx) AddGuestLink(l GuestLink) error {
	return t.exec(`INSERT INTO guest_links (token, owner_id, guest_name, expires_at) VALUES (?, ?, ?, ?)`,
		l.Token, l.OwnerID, l.Name, l.ExpiresAt.Unix())
}

func (t *Tx) GuestLink(token string) (l GuestLink, err error) {
	var expires int64
	err = t.one(`SELECT token, owner_id, guest_name, expires_at, ifnull(user_id, 0) FROM guest_links WHERE token = ?`,
		[]any{token}, &l.Token, &l.OwnerID, &l.Name, &expires, &l.UserID)
	l.ExpiresAt = time.Unix(expires, 0)
	return l, err
}

func (t *Tx) GuestLinksOf(owner int64) ([]GuestLink, error) {
	return many(t, `SELECT token, owner_id, guest_name, expires_at, ifnull(user_id, 0) FROM guest_links WHERE owner_id = ?`,
		[]any{owner}, func(rows *sql.Rows) (l GuestLink, err error) {
			var expires int64
			err = rows.Scan(&l.Token, &l.OwnerID, &l.Name, &expires, &l.UserID)
			l.ExpiresAt = time.Unix(expires, 0)
			return l, err
		})
}

func (t *Tx) DeleteGuestLink(token string) error {
	return t.exec(`DELETE FROM guest_links WHERE token = ?`, token)
}

func (t *Tx) UseGuestLink(token string, user int64) error {
	return t.exec(`UPDATE guest_links SET user_id = ? WHERE token = ?`, user, token)
}

// GuestPlaces returns all guests in the claims of an owner, the latest claim first.
func (t *Tx) GuestPlaces(owner int64) ([]GuestPlace, error) {
	return many(t, `SELECT participants.id, claims.id, claims.text, guest_name
		FROM participants JOIN claims ON claims.id = claim_id
		WHERE owner_id = ? AND guest_name IS NOT NULL ORDER BY claims.created_at DESC, participants.id DESC`,
		[]any{owner}, func(rows *sql.Rows) (p GuestPlace, err error) {
			return p, rows.Scan(&p.ParticipantID, &p.ClaimID, &p.Text, &p.Name)
		})
}

// GiveGuestPlace makes a guest the user, with everything that they have in the claim.
func (t *Tx) GiveGuestPlace(participant, user, version int64) error {
	return errors.Join(
		t.exec(`UPDATE participants SET user_id = ?, guest_name = NULL, version = ? WHERE id = ? AND guest_name IS NOT NULL`,
			user, version, participant),
		// They have not agreed to it
		t.exec(`DELETE FROM public_links WHERE claim_id = (SELECT claim_id FROM participants WHERE id = ?)`, participant))
}
