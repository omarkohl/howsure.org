package reminders

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// causedByUser are the mails that one user can cause to others in a day. Without a mail, something is only on the
// start page.
const causedByUser = 50

// Queue sends mails that one user causes to another. They wait in the database, so that no request waits for them,
// and none is lost by a stop.
type Queue struct {
	mailer
	name string // for the log
	kind store.MailKind
	take func(ctx context.Context, without []int64) (outgoing, error)
	// off changes the setting of a user
	off  func(tx *store.Tx, user int64) error
	wake chan struct{}
}

func newQueue(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Queue {
	return &Queue{mailer: mailer{s, sender, baseURL, now}, wake: make(chan struct{}, 1)}
}

// Wake says that there may be something to send. It does not wait for it.
func (q *Queue) Wake() {
	select {
	case q.wake <- struct{}{}:
	default: // awake already
	}
}

// Run sends mails after each Wake until ctx ends. It finishes the one that it is sending.
func (q *Queue) Run(ctx context.Context) {
	for {
		select {
		case <-ctx.Done():
			return
		case <-q.wake:
		}
		if err := q.SendDue(ctx); err != nil && (ctx.Err() == nil || !errors.Is(err, context.Canceled)) {
			slog.Error(q.name+" not sent, next try within an hour or after the next start", "error", err)
		}
	}
}

// SendDue sends all mails that wait. It can run at any time, also twice at the same time.
func (q *Queue) SendDue(ctx context.Context) error {
	return q.sendAll(ctx, q.name, q.take)
}

// TurnOff is for the link in the mail, which works without a login.
func (q *Queue) TurnOff(ctx context.Context, token string) error {
	return q.turnOff(ctx, func(tx *store.Tx) error {
		user, err := tx.UserOfSentMail(q.kind, hash(token))
		if err != nil {
			return err
		}
		return q.off(tx, user)
	})
}

// isFull says whether a limit forbids a mail from one user to another now. sender is 0 if the account is gone.
func (q *Queue) isFull(tx *store.Tx, sender, user int64) (bool, error) {
	now := q.now()
	yesterday := now.Add(-24 * time.Hour)
	if sender != 0 {
		if caused, err := tx.MailsCausedBy(sender, yesterday, now); err != nil || caused >= causedByUser {
			return true, err
		}
	}
	if got, err := tx.MailsFromOthers(user, yesterday, now); err != nil || got >= perUser {
		return true, err
	}
	hasRoom, err := q.hasRoom(tx)
	return !hasRoom, err
}
