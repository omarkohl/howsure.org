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

// NewInvitations sends the mails about invitations.
func NewInvitations(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Queue {
	q := newQueue(s, sender, baseURL, now)
	q.name, q.kind, q.take = "invitations", store.InvitationMails, q.takeInvitation
	q.off = func(tx *store.Tx, user int64) error { return tx.SetMailInvitation(user, false) }
	return q
}

// takeInvitation decides about the next invitations until there is one for which a mail goes out.
func (q *Queue) takeInvitation(ctx context.Context, without []int64) (next outgoing, err error) {
	now := q.now()
	token := rand.Text()
	found := false
	err = q.store.Write(ctx, func(tx *store.Tx) error {
		for {
			m, err := tx.NextInvitationMail(without, now)
			if errors.Is(err, store.ErrNotFound) {
				return nil // not an error here: that would undo the decisions about the others
			} else if err != nil {
				return err
			}
			if err := tx.SetMailWaits(m, false); err != nil {
				return err
			}
			if !m.Wanted {
				continue
			}
			if full, err := q.isFull(tx, m.SenderID, m.UserID); err != nil {
				return err
			} else if full {
				continue
			}
			found = true
			next = outgoing{q.invitationMessage(m, token), m.InvitationID, func(tx *store.Tx) error {
				return errors.Join(tx.DeleteSentMail(hash(token)), tx.SetMailWaits(m, true))
			}, nil}
			return tx.AddSentMail(q.kind, m.SenderID, m.UserID, hash(token), now)
		}
	})
	if err == nil && !found {
		err = store.ErrNotFound
	}
	return next, err
}

// message has nothing in it that the sender could use to write something to a stranger: a username has only a
// few letters, but a claim or a display name can say anything.
func (q *Queue) invitationMessage(m store.InvitationMail, token string) mail.Message {
	language := mail.Language(m.Language)
	until := m.ExpiresAt.UTC()
	return mail.Message{
		To:      m.Email,
		Subject: m.Sender + language.Of(" invites you to a wager", " lädt dich zu einer Wette ein"),
		Body: fmt.Sprintf(language.Of(
			"The user %s invites you to a wager on HowSure.\n\n"+
				"See what it is about, and join or decline:\n%s/join#%s\n\n"+
				"This link works until %s UTC.\n\n"+
				"If you do not know %[1]s, ignore this mail. You can block people in your account.\n\n"+
				"To get no more mails about invitations, open this link:\n%[2]s/invitations#%[5]s\n",
			"%s lädt dich auf HowSure zu einer Wette ein.\n\n"+
				"Sieh nach, worum es geht, und mach mit oder lehne ab:\n%s/join#%s\n\n"+
				"Dieser Link funktioniert bis %s UTC.\n\n"+
				"Wenn du %[1]s nicht kennst, ignoriere diese Mail. In deinem Konto kannst du Leute blockieren.\n\n"+
				"Um keine Mails über Einladungen mehr zu bekommen, öffne diesen Link:\n%[2]s/invitations#%[5]s\n"),
			m.Sender, q.baseURL, m.Token, language.Day(until)+until.Format(", 15:04"), token),
	}
}

// CleanUp deletes what nobody needs any more, and what a clock that was wrong has left in the future. The
// time is between earlier and later. It does so for the mails of all kinds. Who has caused a mail is only needed for the limit of a day.
func (q *Queue) CleanUp(ctx context.Context, earlier, later time.Time) error {
	const day = 24 * time.Hour
	return q.store.Write(ctx, func(tx *store.Tx) error {
		return errors.Join(
			tx.DeleteInvitationCounts(earlier.Add(-day), later.Add(day)),
			tx.ForgetSenders(earlier.Add(-day)),
			tx.ForgetClaimMails(earlier.Add(-perClaim), later.Add(day)),
			tx.DeleteSentMails(earlier.Add(-keep), later.Add(day)),
		)
	})
}
