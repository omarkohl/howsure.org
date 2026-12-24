package reminders

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// causedByUser are the mails that one user can cause to others in a day. Without a mail, an invitation is only
// on the start page.
const causedByUser = 50

// Invitations sends the mails about invitations. They wait in the database, so that no answer to an inviter
// waits for them, and none is lost by a stop.
type Invitations struct {
	mailer
	wake chan struct{}
}

func NewInvitations(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Invitations {
	return &Invitations{mailer{s, sender, baseURL, now}, make(chan struct{}, 1)}
}

// Wake says that there may be something to send. It does not wait for it.
func (v *Invitations) Wake() {
	select {
	case v.wake <- struct{}{}:
	default: // awake already
	}
}

// Run sends mails after each Wake until ctx ends. It finishes the one that it is sending.
func (v *Invitations) Run(ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			return
		case <-v.wake:
		}
		if err := v.SendDue(ctx); err != nil && (ctx.Err() == nil || !errors.Is(err, context.Canceled)) {
			slog.Error("invitations not sent, next try within an hour or after the next start", "error", err)
		}
	}
}

// SendDue sends all mails that wait. It can run at any time, also twice at the same time.
func (v *Invitations) SendDue(ctx context.Context) error {
	return v.sendAll(ctx, "invitations", v.take)
}

// take decides about the next invitations until there is one for which a mail goes out.
func (v *Invitations) take(ctx context.Context, without []int64) (next outgoing, err error) {
	now := v.now()
	yesterday := now.Add(-24 * time.Hour)
	token := rand.Text()
	found := false
	err = v.store.Write(ctx, func(tx *store.Tx) error {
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
			caused, err := tx.MailsCausedBy(m.SenderID, yesterday, now)
			if err != nil {
				return err
			}
			got, err := tx.MailsFromOthers(m.UserID, yesterday, now)
			if err != nil {
				return err
			}
			hasRoom, err := v.hasRoom(tx)
			if err != nil {
				return err
			}
			if caused >= causedByUser || got >= perUser || !hasRoom {
				continue
			}
			found = true
			next = outgoing{v.message(m, token), m.InvitationID, func(tx *store.Tx) error {
				return errors.Join(tx.DeleteSentMail(hash(token)), tx.SetMailWaits(m, true))
			}}
			return tx.AddSentMail(m.SenderID, m.UserID, hash(token), now)
		}
	})
	if err == nil && !found {
		err = store.ErrNotFound
	}
	return next, err
}

// message has nothing in it that the sender could use to write something to a stranger: a username has only a
// few letters, but a claim or a display name can say anything.
func (v *Invitations) message(m store.InvitationMail, token string) mail.Message {
	return mail.Message{
		To:      m.Email,
		Subject: fmt.Sprintf("%s invites you to a wager", m.Sender),
		Body: fmt.Sprintf("The user %s invites you to a wager on HowSure.\n\n"+
			"See what it is about, and join or decline:\n%s/join#%s\n\n"+
			"This link works until %s UTC.\n\n"+
			"If you do not know %[1]s, ignore this mail. You can block people in your account.\n\n"+
			"To get no more mails about invitations, open this link:\n%[2]s/invitations#%[5]s\n",
			m.Sender, v.baseURL, m.Token, m.ExpiresAt.UTC().Format("2 January 2006, 15:04"), token),
	}
}

// TurnOff is for the link in the mail, which works without a login.
func (v *Invitations) TurnOff(ctx context.Context, token string) error {
	return v.turnOff(ctx, func(tx *store.Tx) error {
		user, err := tx.UserOfSentMail(hash(token))
		if err != nil {
			return err
		}
		return tx.SetMailInvitation(user, false)
	})
}

// CleanUp deletes what nobody needs any more, and what a clock that was wrong has left in the future. The
// time is between earlier and later. Who has caused a mail is only needed for the limit of a day.
func (v *Invitations) CleanUp(ctx context.Context, earlier, later time.Time) error {
	const day = 24 * time.Hour
	return v.store.Write(ctx, func(tx *store.Tx) error {
		return errors.Join(
			tx.DeleteInvitationCounts(earlier.Add(-day), later.Add(day)),
			tx.ForgetSenders(earlier.Add(-day)),
			tx.DeleteSentMails(earlier.Add(-keep), later.Add(day)),
		)
	})
}
