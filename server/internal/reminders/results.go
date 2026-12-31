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

// NewResults sends the mails about proposed results, and about other questions in a wager.
func NewResults(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Queue {
	q := newQueue(s, sender, baseURL, now)
	q.name, q.kind, q.take = "result mails", store.ResultMails, q.takeResult
	q.off = func(tx *store.Tx, user int64) error { return tx.SetMailResult(user, false) }
	return q
}

// reminderTries is after how many runs a reminder counts as sent although the mailbox was refused or the mail server gave
// no clear answer. A dead address must not hold up the others for good.
const reminderTries = 3

// perClaim is the time between two mails to one person about one claim. Otherwise somebody could propose and withdraw
// all day, until the person gets no mails about anything else.
const perClaim = 24 * time.Hour

// takeResult decides about the next proposals until there is one for which a mail goes out. If a limit forbids a
// reminder, it waits: without it, the silence of the person would not count. A first mail does not wait.
func (q *Queue) takeResult(ctx context.Context, without []int64) (next outgoing, err error) {
	now := q.now()
	token := rand.Text()
	found := false
	err = q.store.Write(ctx, func(tx *store.Tx) error {
		for {
			m, err := tx.NextProposalMail(without)
			if errors.Is(err, store.ErrNotFound) {
				return nil // not an error here: that would undo the decisions about the others
			} else if err != nil {
				return err
			}
			full := m.Wanted && !m.LastAt.IsZero() && now.Before(m.LastAt.Add(perClaim))
			if m.Wanted && !full {
				if full, err = q.isFull(tx, m.SenderID, m.UserID); err != nil {
					return err
				}
			}
			if full && m.IsReminder {
				without = append(without, m.ID)
				continue
			}
			if err := tx.SetProposalMailDone(m.ID, now); err != nil {
				return err
			}
			if !m.Wanted || full {
				continue
			}
			found = true
			next = outgoing{q.resultMessage(m, token), m.ID, func(tx *store.Tx) error {
				return errors.Join(tx.DeleteSentMail(hash(token)), tx.SetProposalMailDone(m.ID, time.Time{}),
					tx.SetResultMailAt(m.ParticipantID, time.Time{}))
			}, nil}
			if m.IsReminder { // rather twice than not at all: afterwards silence is a yes
				next.again = func(tx *store.Tx) error {
					return errors.Join(tx.TryProposalMailAgain(m.ID, reminderTries), tx.SetResultMailAt(m.ParticipantID, time.Time{}))
				}
			}
			return errors.Join(tx.AddSentMail(q.kind, m.SenderID, m.UserID, hash(token), now), tx.SetResultMailAt(m.ParticipantID, now))
		}
	})
	if err == nil && !found {
		err = store.ErrNotFound
	}
	return next, err
}

// resultMessage has only the username of the sender, as with invitations: a claim or an outcome can say anything.
func (q *Queue) resultMessage(m store.ProposalMail, token string) mail.Message {
	language := mail.Language(m.Language)
	sender := language.Of("Somebody", "Jemand", "Alguien", "Quelqu'un",
		"Alguém")
	if m.Sender != "" {
		sender = language.Of("The user ", "", "", "",
			"O utilizador ") + m.Sender
	}
	subject := language.Of("Do you agree with the result of your wager?", "Stimmst du dem Ergebnis deiner Wette zu?",
		"¿Estás de acuerdo con el resultado de tu apuesta?", "Es-tu d'accord avec le résultat de ton pari ?",
		"Concordas com o resultado da tua aposta?")
	about := language.Of("has said on HowSure what happened in a wager with you", "hat auf HowSure gesagt, wie eine Wette mit dir ausgegangen ist",
		"ha dicho en HowSure qué pasó en una apuesta contigo", "a dit sur HowSure ce qui s'est passé dans un pari avec toi",
		"disse no HowSure o que aconteceu numa aposta contigo")
	switch m.Kind {
	case store.ChangeProposal:
		subject = language.Of("Do you agree with another text for your wager?", "Stimmst du einem anderen Text für deine Wette zu?",
			"¿Estás de acuerdo con otro texto para tu apuesta?", "Es-tu d'accord avec un autre texte pour ton pari ?",
			"Concordas com outro texto para a tua aposta?")
		about = language.Of("wants to change the text of a wager with you on HowSure", "will auf HowSure den Text einer Wette mit dir ändern",
			"quiere cambiar en HowSure el texto de una apuesta contigo", "veut changer sur HowSure le texte d'un pari avec toi",
			"quer mudar no HowSure o texto de uma aposta contigo")
	case store.ShareProposal:
		subject = language.Of("Do you agree with who sees your wager?", "Stimmst du zu, wer deine Wette sieht?",
			"¿Estás de acuerdo con quién ve tu apuesta?", "Es-tu d'accord avec qui voit ton pari ?",
			"Concordas com quem vê a tua aposta?")
		about = language.Of("wants to change on HowSure which group sees a wager with you", "will auf HowSure ändern, welche Gruppe eine Wette mit dir sieht",
			"quiere cambiar en HowSure qué grupo ve una apuesta contigo", "veut changer sur HowSure quel groupe voit un pari avec toi",
			"quer mudar no HowSure que grupo vê uma aposta contigo")
	}
	days := 7
	if m.IsReminder {
		subject = language.Of("Reminder: d"+subject[1:], "Erinnerung: "+subject, "Recordatorio: "+subject, "Rappel : "+subject,
			"Lembrete: "+subject)
		days = 2
	}
	silence := language.Of("Nothing is decided without your answer.", "Ohne deine Antwort wird nichts entschieden.",
		"No se decide nada sin tu respuesta.", "Rien n'est décidé sans ta réponse.",
		"Nada se decide sem a tua resposta.")
	if m.SilenceCounts {
		silence = fmt.Sprintf(language.Of("If you do not answer within %d days, that counts as a yes.",
			"Wenn du nicht innerhalb von %d Tagen antwortest, zählt das als Ja.",
			"Si no respondes en %d días, cuenta como un sí.",
			"Si tu ne réponds pas dans les %d jours, cela compte comme un oui.",
			"Se não responderes no prazo de %d dias, isso conta como um sim."), days)
	}
	return mail.Message{
		To:      m.Email,
		Subject: subject,
		Body: fmt.Sprintf(language.Of(
			"%s %s.\n\n"+
				"See it, and say whether you agree:\n%s/wagers/%s\n\n%s\n",
			"%s %s.\n\n"+
				"Sieh es dir an, und sag, ob du zustimmst:\n%s/wagers/%s\n\n%s\n",
			"%s %s.\n\n"+
				"Míralo, y di si estás de acuerdo:\n%s/wagers/%s\n\n%s\n",
			"%s %s.\n\n"+
				"Regarde, et dis si tu es d'accord :\n%s/wagers/%s\n\n%s\n",
			"%s %s.\n\n"+
				"Vê, e diz se concordas:\n%s/wagers/%s\n\n%s\n"),
			sender, about, q.baseURL, m.ClaimID, silence) + mail.Footer(language, q.baseURL, mail.HasAccount(language),
			mail.TurnedOffWith(language, language.Of("mails about results and other questions", "Mails über Ergebnisse und andere Fragen",
				"correos sobre resultados y otras preguntas", "d'e-mails sur les résultats et les autres questions",
				"emails sobre resultados e outras perguntas"),
				q.baseURL+"/results#"+token)),
		Unsubscribe: UnsubscribeURL(q.baseURL, "results", token),
	}
}
