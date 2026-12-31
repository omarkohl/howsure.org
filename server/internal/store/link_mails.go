package store

import (
	"crypto/sha256"
	"errors"
	"time"
)

// plainHash has no key, as it has to be the same after a restart.
func plainHash(address string) []byte {
	sum := sha256.Sum256([]byte(address))
	return sum[:]
}

// AddLinkMail notes that a user sends a link to an address.
func (t *Tx) AddLinkMail(sender int64, address string, tokenHash []byte, now time.Time) error {
	hash, err := t.addressHash(sender)
	if err != nil {
		return err
	}
	return t.exec(`INSERT INTO link_mails (sender_hash, address_hash, token_hash, sent_at) VALUES (?, ?, ?, ?)`,
		hash, plainHash(address), tokenHash, now.Unix())
}

func (t *Tx) DeleteLinkMail(tokenHash []byte) error {
	return t.exec(`DELETE FROM link_mails WHERE token_hash = ?`, tokenHash)
}

// LinkMails counts those of a sender, and those to an address, in the given time.
func (t *Tx) LinkMails(sender int64, address string, after, until time.Time) (from, to int, err error) {
	hash, err := t.addressHash(sender)
	if err != nil {
		return 0, 0, err
	}
	err = t.one(`SELECT (SELECT count(*) FROM link_mails WHERE sender_hash = ?1 AND sent_at > ?3 AND sent_at <= ?4),
			(SELECT count(*) FROM link_mails WHERE address_hash = ?2 AND sent_at > ?3 AND sent_at <= ?4)`,
		[]any{hash, plainHash(address), after.Unix(), until.Unix()}, &from, &to)
	return from, to, err
}

// RefuseLinkMails is for whoever has got the mail with this token. ErrNotFound: there is none. Those that are still on
// their way to the address do not go out any more.
func (t *Tx) RefuseLinkMails(tokenHash []byte) error {
	var address []byte
	if err := t.one(`SELECT address_hash FROM link_mails WHERE token_hash = ?`, []any{tokenHash}, &address); err != nil {
		return err
	}
	return errors.Join(
		t.exec(`INSERT INTO refused_addresses (address_hash) VALUES (?) ON CONFLICT DO NOTHING`, address),
		t.exec(`DELETE FROM outbox WHERE link_hash IN (SELECT token_hash FROM link_mails WHERE address_hash = ?)`, address))
}

func (t *Tx) RefusesLinkMails(address string) (refuses bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM refused_addresses WHERE address_hash = ?)`, []any{plainHash(address)}, &refuses)
	return refuses, err
}

// DeleteLinkMails deletes those from outside of the given time. Senders do not count any more after the given one.
func (t *Tx) DeleteLinkMails(after, until, senders time.Time) error {
	return errors.Join(
		t.exec(`DELETE FROM link_mails WHERE sent_at <= ? OR sent_at > ?`, after.Unix(), until.Unix()),
		t.exec(`UPDATE link_mails SET sender_hash = NULL WHERE sender_hash IS NOT NULL AND sent_at <= ?`, senders.Unix()),
	)
}
