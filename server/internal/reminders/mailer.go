// Package reminders sends the mails for which the person who gets them has not asked: that the day has come on
// which they expect a result, that somebody invites them, and that somebody proposes a result.
package reminders

import (
	"context"
	"crypto/sha256"
	"errors"
	"log/slog"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	// failures end a run: if the mail server does not answer, each try takes long.
	failures = 3
	// keep is how long the link in a mail works that turns such mails off.
	keep = 90 * 24 * time.Hour
)

// finishTime is how long a mail that is being sent can still take after the server was asked to stop. It closes the
// database 8 seconds after that. A test does not wait that long.
var finishTime = 5 * time.Second

// ErrOver says that a link is unknown or too old.
var ErrOver = errors.New("unknown link")

type mailer struct {
	store   *store.Store
	mail    mail.Sender
	baseURL string
	now     func() time.Time
}

// outgoing is a mail that is noted as sent already.
type outgoing struct {
	message mail.Message
	// skip goes into without if the mail could not be sent
	skip int64
	// undo is for a mail that was not sent, so that the next run tries it again
	undo func(*store.Tx) error
	// again is for a mail that was refused, or of which nobody knows whether it has arrived. Nil: that is the end of it.
	again func(*store.Tx) error
}

// sendAll sends all mails that take returns, until it returns ErrNotFound. take notes a mail as sent before it
// is: after a crash in between there is none, but never a second one, except where it has again.
func (r *mailer) sendAll(ctx context.Context, kind string, take func(ctx context.Context, without []int64) (outgoing, error)) error {
	sent := 0
	defer func() {
		if sent > 0 {
			slog.Info(kind+" sent", "count", sent)
		}
	}()
	var failed []error
	var without []int64
	for ctx.Err() == nil {
		next, err := take(ctx, without)
		if errors.Is(err, store.ErrNotFound) {
			break
		} else if err != nil {
			return errors.Join(append(failed, err)...)
		}
		err = r.send(ctx, next.message)
		if err == nil {
			sent++
			continue
		}
		without = append(without, next.skip)
		if next.again != nil && (errors.Is(err, mail.ErrNoMailbox) || errors.Is(err, mail.ErrMaybeSent)) {
			if e := r.store.Write(context.WithoutCancel(ctx), next.again); e != nil {
				return errors.Join(append(failed, err, e)...)
			}
		}
		switch {
		case errors.Is(err, mail.ErrNoMailbox):
			slog.Warn(kind+" refused", "error", err)
			continue // not a problem of the mail server, and it would be the same in an hour
		case !errors.Is(err, mail.ErrMaybeSent):
			err = errors.Join(err, r.store.Write(context.WithoutCancel(ctx), next.undo))
		}
		if failed = append(failed, err); len(failed) == failures {
			break
		}
	}
	return errors.Join(failed...)
}

// send goes on for a while during a stop: if it was cut off, nobody could tell whether the mail has arrived.
func (r *mailer) send(ctx context.Context, m mail.Message) error {
	finishing, cancel := context.WithCancel(context.WithoutCancel(ctx))
	defer cancel()
	limit := finishTime // not in the function: it can run after a test has ended, and the next one changes the time
	defer context.AfterFunc(ctx, func() { time.AfterFunc(limit, cancel) })()
	return r.mail.Send(finishing, m)
}

// hasRoom says whether the site can send one more mail today.
func (r *mailer) hasRoom(tx *store.Tx) (bool, error) {
	now := r.now()
	mails, err := tx.Mails(now.Add(-24*time.Hour), now)
	return mails < auth.MailsPerDay-auth.KeptForLogins, err
}

func (r *mailer) turnOff(ctx context.Context, fn func(*store.Tx) error) error {
	err := r.store.Write(ctx, fn)
	if errors.Is(err, store.ErrNotFound) {
		err = ErrOver
	}
	return err
}

// UnsubscribeURL turns the mails of a kind off with a POST, for the button of a mail program.
func UnsubscribeURL(baseURL, kind, token string) string {
	return baseURL + "/api/unsubscribe/" + kind + "/" + token
}

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
