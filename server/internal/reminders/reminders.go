// Package reminders sends a mail when the day has come on which somebody expects a result.
package reminders

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	// days is how long a mail can still go out. After a longer stop, old ones would only be a flood.
	days    = 3
	perUser = 10 // a day
	// keptForLogins are the mails of a day that reminders leave to people who want to log in.
	keptForLogins = 200
	// failures end a run: if the mail server does not answer, each try takes long.
	failures = 3
	// keep is how long the link in a mail works.
	keep = 90 * 24 * time.Hour
)

// finishTime is how long a mail that is being sent can still take after the server was asked to stop. It closes the
// database 8 seconds after that. A test does not wait that long.
var finishTime = 5 * time.Second

// ErrOver says that a link is unknown or too old.
var ErrOver = errors.New("unknown link")

type Reminders struct {
	store   *store.Store
	mail    mail.Sender
	baseURL string
	now     func() time.Time
}

func New(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Reminders {
	return &Reminders{s, sender, baseURL, now}
}

// SendDue sends all mails that are due. It can run at any time, also twice at the same time.
func (r *Reminders) SendDue(ctx context.Context) error {
	sent := 0
	defer func() {
		if sent > 0 {
			slog.Info("reminders sent", "count", sent)
		}
	}()
	var failed []error
	var without []int64
	for ctx.Err() == nil {
		due, token, err := r.take(ctx, without)
		if errors.Is(err, store.ErrNotFound) {
			break
		} else if err != nil {
			return errors.Join(append(failed, err)...)
		}
		err = r.send(ctx, r.message(due, token))
		if err == nil {
			sent++
			continue
		}
		without = append(without, due.UserID)
		switch {
		case errors.Is(err, mail.ErrNoMailbox):
			slog.Warn("reminder refused", "error", err)
			continue // not a problem of the mail server, and it would be the same in an hour
		case !errors.Is(err, mail.ErrMaybeSent):
			err = errors.Join(err, r.store.Write(context.WithoutCancel(ctx), func(tx *store.Tx) error { return tx.DeleteReminder(hash(token)) }))
		}
		if failed = append(failed, err); len(failed) == failures {
			break
		}
	}
	return errors.Join(failed...)
}

// send goes on for a while during a stop: if it was cut off, nobody could tell whether the mail has arrived.
func (r *Reminders) send(ctx context.Context, m mail.Message) error {
	finishing, cancel := context.WithCancel(context.WithoutCancel(ctx))
	defer cancel()
	defer context.AfterFunc(ctx, func() { time.AfterFunc(finishTime, cancel) })()
	return r.mail.Send(finishing, m)
}

// take notes a mail as sent before it is: after a crash in between there is none, but never a second one.
func (r *Reminders) take(ctx context.Context, without []int64) (due store.Reminder, token string, err error) {
	now := r.now()
	yesterday := now.Add(-24 * time.Hour)
	last := now.Add(-store.DayBegun).UTC()
	token = rand.Text()
	err = r.store.Write(ctx, func(tx *store.Tx) error {
		mails, err := tx.Mails(yesterday, now)
		if err != nil {
			return err
		}
		if mails >= auth.MailsPerDay-keptForLogins {
			return store.ErrNotFound
		}
		due, err = tx.NextReminder(store.ReminderRules{
			First:   last.AddDate(0, 0, 1-days).Format(time.DateOnly),
			Last:    last.Format(time.DateOnly),
			PerUser: perUser,
			After:   yesterday,
			Until:   now,
			Without: without,
		})
		if err != nil {
			return err
		}
		return tx.AddReminder(due, hash(token), now)
	})
	return due, token, err
}

// message does not say what the claim is: a phone shows mails also while it is locked.
func (r *Reminders) message(due store.Reminder, token string) mail.Message {
	kind := "prediction"
	if due.IsWager {
		kind = "wager"
	}
	what := "Say what happened, or choose a later day if it is not known yet"
	if due.IsShared { // the day is not everybody's to choose
		what = "If you know what happened, say so"
	}
	day := due.ExpectedOn
	if date, err := time.Parse(time.DateOnly, day); err == nil {
		day = date.Format("2 January 2006")
	}
	return mail.Message{
		To:      due.Email,
		Subject: fmt.Sprintf("Do you know the result of your %s?", kind),
		Body: fmt.Sprintf("You have a %s whose result you expected on %s.\n\n"+
			"%s:\n%s/claims/%s\n\n"+
			"To get no more mails like this one, open this link:\n%s/reminders#%s\n",
			kind, day, what, r.baseURL, due.ClaimID, r.baseURL, token),
	}
}

// TurnOff is for the link in the mail, which works without a login.
func (r *Reminders) TurnOff(ctx context.Context, token string) error {
	err := r.store.Write(ctx, func(tx *store.Tx) error {
		user, err := tx.UserOfReminder(hash(token))
		if err != nil {
			return err
		}
		return tx.SetRemindResult(user, false)
	})
	if errors.Is(err, store.ErrNotFound) {
		err = ErrOver
	}
	return err
}

// CleanUp deletes what nobody needs any more, and what a clock that was wrong has left in the future. The
// time is between earlier and later.
func (r *Reminders) CleanUp(ctx context.Context, earlier, later time.Time) error {
	return r.store.Write(ctx, func(tx *store.Tx) error {
		return tx.DeleteReminders(earlier.Add(-keep), later.Add(24*time.Hour))
	})
}

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
