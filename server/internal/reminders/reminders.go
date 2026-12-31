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

// SendDue notifies of the claims that are due, and sends their mails. It can run at any time, also twice at the same
// time.
func (r *Reminders) SendDue(ctx context.Context) error {
	if err := r.store.Write(ctx, func(tx *store.Tx) error { return tx.NotifyDue(r.rules()) }); err != nil {
		return err
	}
	return r.sendAll(ctx, "reminders", r.take)
}

// rules say which claims are due now.
func (r *Reminders) rules() store.ReminderRules {
	now := r.now()
	last := now.Add(-store.DayBegun).UTC()
	return store.ReminderRules{
		First:   last.AddDate(0, 0, 1-days).Format(time.DateOnly),
		Last:    last.Format(time.DateOnly),
		PerUser: perUser,
		After:   now.Add(-24 * time.Hour),
		Until:   now,
	}
}

func (r *Reminders) take(ctx context.Context, without []int64) (next outgoing, err error) {
	rules := r.rules()
	rules.Without = without
	now := rules.Until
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
		due, err = tx.NextReminder(rules)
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
	language := mail.Language(due.Language)
	kind := language.Of("prediction", "Vorhersage", "predicción", "une prédiction",
		"uma previsão")
	subject := language.Of("Do you know the result of your prediction?", "Kennst du das Ergebnis deiner Vorhersage?",
		"¿Conoces el resultado de tu predicción?", "Connais-tu le résultat de ta prédiction ?",
		"Sabes o resultado da tua previsão?")
	if due.IsWager {
		kind = language.Of("wager", "Wette", "apuesta", "un pari",
			"uma aposta")
		subject = language.Of("Do you know the result of your wager?", "Kennst du das Ergebnis deiner Wette?",
			"¿Conoces el resultado de tu apuesta?", "Connais-tu le résultat de ton pari ?",
			"Sabes o resultado da tua aposta?")
	}
	what := language.Of("Say what happened, or choose a later day if it is not known yet",
		"Sag, was passiert ist, oder wähle einen späteren Tag, wenn es noch nicht bekannt ist",
		"Di qué pasó, o elige un día posterior si aún no se sabe",
		"Dis ce qui s'est passé, ou choisis un jour plus tard si on ne le sait pas encore",
		"Diz o que aconteceu, ou escolhe um dia mais tarde se ainda não se sabe")
	if due.IsShared { // the day is not everybody's to choose
		what = language.Of("If you know what happened, say so", "Wenn du weißt, was passiert ist, sag es",
			"Si sabes qué pasó, dilo", "Si tu sais ce qui s'est passé, dis-le",
			"Se sabes o que aconteceu, diz")
	}
	day := due.ExpectedOn
	if date, err := time.Parse(time.DateOnly, day); err == nil {
		day = language.Day(date)
	}
	return mail.Message{
		To:      due.Email,
		Subject: subject,
		Body: fmt.Sprintf(language.Of(
			"You have a %s whose result you expected on %s.\n\n"+
				"%s:\n%s/wagers/%s\n",
			"Du hast eine %s, deren Ergebnis du am %s erwartet hast.\n\n"+
				"%s:\n%s/wagers/%s\n",
			"Tienes una %s cuyo resultado esperabas el %s.\n\n"+
				"%s:\n%s/wagers/%s\n",
			"Tu as %s dont tu attendais le résultat le %s.\n\n"+
				"%s :\n%s/wagers/%s\n",
			"Tens %s cujo resultado esperavas em %s.\n\n"+
				"%s:\n%s/wagers/%s\n"),
			kind, day, what, r.baseURL, due.ClaimID) + mail.Footer(language, r.baseURL, mail.HasAccount(language),
			mail.TurnedOffWith(language, language.Of("mails like this one", "solchen Mails", "correos como este", "d'e-mails comme celui-ci",
				"emails como este"), r.baseURL+"/reminders#"+token)),
		Unsubscribe: UnsubscribeURL(r.baseURL, "reminders", token),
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
