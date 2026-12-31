package store

import (
	"errors"
	"time"
)

// PublicLink lets everybody who has it read a claim. There is at most one for each.
type PublicLink struct {
	Token     string
	Notes     bool // can be read too
	CreatedAt time.Time
}

// PublicLink returns nil if there is none.
func (t *Tx) PublicLink(claim string) (*PublicLink, error) {
	var l PublicLink
	var created int64
	err := t.one(`SELECT token, notes, created_at FROM public_links WHERE claim_id = ?`, []any{claim}, &l.Token, &l.Notes, &created)
	if errors.Is(err, ErrNotFound) {
		return nil, nil
	}
	l.CreatedAt = time.Unix(created, 0)
	return &l, err
}

// SetPublicLink replaces the one that there is.
func (t *Tx) SetPublicLink(claim string, l PublicLink) error {
	return t.exec(`INSERT INTO public_links (claim_id, token, notes, created_at) VALUES (?1, ?2, ?3, ?4)
		ON CONFLICT (claim_id) DO UPDATE SET token = ?2, notes = ?3, created_at = ?4`, claim, l.Token, l.Notes, l.CreatedAt.Unix())
}

func (t *Tx) DeletePublicLink(claim string) error {
	return t.exec(`DELETE FROM public_links WHERE claim_id = ?`, claim)
}

// ClaimWithPublicLink returns ErrNotFound if the link does not work.
func (t *Tx) ClaimWithPublicLink(token string) (claim string, err error) {
	err = t.one(`SELECT claim_id FROM public_links WHERE token = ?`, []any{token}, &claim)
	return claim, err
}
