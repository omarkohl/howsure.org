package reminders

import (
	"context"
	"crypto/rand"
	"fmt"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	// days is how long a mail can still go out. After a longer stop, old ones would only be a flood.
	days    = 3
	perUser = 10 // a day; also of invitations
)

// Reminders sends a mail when the day has come on which somebody expects a result.
type Reminders struct{ mailer }

func New(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Reminders {
	return &Reminders{mailer{s, sender, baseURL, now}}
}

// SendDue sends all mails that are due. It can run at any time, also twice at the same time.
func (r *Reminders) SendDue(ctx context.Context) error {
	return r.sendAll(ctx, "reminders", r.take)
}

func (r *Reminders) take(ctx context.Context, without []int64) (next outgoing, err error) {
	now := r.now()
	yesterday := now.Add(-24 * time.Hour)
	last := now.Add(-store.DayBegun).UTC()
	token := rand.Text()
	var due store.Reminder
	err = r.store.Write(ctx, func(tx *store.Tx) error {
		hasRoom, err := r.hasRoom(tx)
		if err != nil {
			return err
		}
		if !hasRoom {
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
	return outgoing{r.message(due, token), due.UserID, func(tx *store.Tx) error {
		return tx.DeleteReminder(hash(token))
	}, nil}, err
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
	return r.turnOff(ctx, func(tx *store.Tx) error {
		user, err := tx.UserOfReminder(hash(token))
		if err != nil {
			return err
		}
		return tx.SetRemindResult(user, false)
	})
}

// CleanUp deletes what nobody needs any more, and what a clock that was wrong has left in the future. The
// time is between earlier and later.
func (r *Reminders) CleanUp(ctx context.Context, earlier, later time.Time) error {
	return r.store.Write(ctx, func(tx *store.Tx) error {
		return tx.DeleteReminders(earlier.Add(-keep), later.Add(24*time.Hour))
	})
}
