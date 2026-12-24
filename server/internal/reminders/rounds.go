package reminders

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// NewRounds sends the mails to those who take part in a wager already, about a new round. They count as invitations:
// for the setting, and for the link in them, which NewInvitations takes.
func NewRounds(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Queue {
	q := newQueue(s, sender, baseURL, now)
	q.name, q.kind, q.take = "round mails", store.InvitationMails, q.takeRound
	return q
}

// takeRound decides about the next participants until there is one to whom a mail goes out.
func (q *Queue) takeRound(ctx context.Context, without []int64) (next outgoing, err error) {
	now := q.now()
	token := rand.Text()
	found := false
	err = q.store.Write(ctx, func(tx *store.Tx) error {
		for {
			m, err := tx.NextRoundMail(without)
			if errors.Is(err, store.ErrNotFound) {
				return nil // not an error here: that would undo the decisions about the others
			} else if err != nil {
				return err
			}
			if err := tx.SetRoundMailWaits(m.ID, false); err != nil {
				return err
			}
			if !m.Wanted || !m.LastAt.IsZero() && now.Before(m.LastAt.Add(perClaim)) {
				continue
			}
			if full, err := q.isFull(tx, m.SenderID, m.UserID); err != nil {
				return err
			} else if full {
				continue
			}
			found = true
			next = outgoing{q.roundMessage(m, token), m.ID, func(tx *store.Tx) error {
				return errors.Join(tx.DeleteSentMail(hash(token)), tx.SetRoundMailWaits(m.ID, true),
					tx.SetRoundMailAt(m.ParticipantID, time.Time{}))
			}, nil}
			return errors.Join(tx.AddSentMail(q.kind, m.SenderID, m.UserID, hash(token), now), tx.SetRoundMailAt(m.ParticipantID, now))
		}
	})
	if err == nil && !found {
		err = store.ErrNotFound
	}
	return next, err
}

// roundMessage has only the username of the sender, as with invitations: a claim can say anything.
func (q *Queue) roundMessage(m store.RoundMail, token string) mail.Message {
	return mail.Message{
		To:      m.Email,
		Subject: fmt.Sprintf("%s proposes a new round of your wager", m.Sender),
		Body: fmt.Sprintf("The user %s proposes a new round of a wager with you on HowSure.\n\n"+
			"See it, and take part or decline:\n%s/claims/%s\n\n"+
			"The earlier rounds stay as they are.\n\n"+
			"To get no more mails about invitations and new rounds, open this link:\n%[2]s/invitations#%[4]s\n",
			m.Sender, q.baseURL, m.ClaimID, token),
	}
}
