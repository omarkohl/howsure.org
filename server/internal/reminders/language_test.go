package reminders

import (
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// A format with a wrong value would show as "%!".
func TestMailsAreInTheLanguageOfWhoGetsThem(t *testing.T) {
	q := &Queue{mailer: mailer{baseURL: "https://x.example"}}
	r := &Reminders{mailer: q.mailer}
	expires := time.Date(2027, time.March, 4, 9, 5, 0, 0, time.UTC)
	invitation := store.InvitationMail{Sender: "bob", Token: "TOKEN", ExpiresAt: expires, Language: "de"}
	reminder := store.Reminder{ClaimID: "RAIN", ExpectedOn: "2027-12-01", IsWager: true, Language: "de"}
	for name, c := range map[string]struct {
		message       mail.Message
		subject, body string
	}{
		"invitation": {q.invitationMessage(invitation, "OFF"), "bob lädt dich zu einer Wette ein", "bis 4. März 2027, 09:05 UTC"},
		"reminder":   {r.message(reminder, "OFF"), "Kennst du das Ergebnis deiner Wette?", "am 1. Dezember 2027 erwartet"},
		"result": {q.resultMessage(store.ProposalMail{Kind: "result", Sender: "bob", ClaimID: "RAIN", Language: "de", IsReminder: true, SilenceCounts: true}, "OFF"),
			"Erinnerung: Stimmst du dem Ergebnis deiner Wette zu?", "innerhalb von 2 Tagen"},
		"text": {q.resultMessage(store.ProposalMail{Kind: store.ChangeProposal, Language: "de"}, "OFF"),
			"Stimmst du einem anderen Text für deine Wette zu?", "Jemand will"},
		"Spanish": {q.resultMessage(store.ProposalMail{Kind: "result", Sender: "bob", Language: "es", IsReminder: true, SilenceCounts: true}, "OFF"),
			"Recordatorio: ¿Estás de acuerdo con el resultado de tu apuesta?", "Si no respondes en 2 días"},
		"Spanish day": {r.message(store.Reminder{ExpectedOn: "2027-12-01", IsWager: true, Language: "es"}, "OFF"),
			"¿Conoces el resultado de tu apuesta?", "una apuesta cuyo resultado esperabas el 1 de diciembre de 2027"},
		"Spanish invitation": {q.groupInvitationMessage(store.InvitationMail{Sender: "bob", ExpiresAt: expires, Language: "es"}, "OFF"),
			"bob te invita a un grupo", "hasta el 4 de marzo de 2027, 09:05 UTC"},
		"French": {q.resultMessage(store.ProposalMail{Kind: store.ShareProposal, Language: "fr"}, "OFF"),
			"Es-tu d'accord avec qui voit ton pari ?", "Quelqu'un veut changer"},
		"French day": {r.message(store.Reminder{ExpectedOn: "2027-12-01", Language: "fr"}, "OFF"),
			"Connais-tu le résultat de ta prédiction ?", "une prédiction dont tu attendais le résultat le 1er décembre 2027"},
		"French invitation": {q.invitationMessage(store.InvitationMail{Sender: "bob", Token: "TOKEN", ExpiresAt: expires, Language: "fr"}, "OFF"),
			"bob t'invite à un pari", "jusqu'au 4 mars 2027, 09:05 UTC"},
		"Portuguese": {q.resultMessage(store.ProposalMail{Kind: "result", Sender: "bob", Language: "pt", IsReminder: true, SilenceCounts: true}, "OFF"),
			"Lembrete: Concordas com o resultado da tua aposta?", "Se não responderes no prazo de 2 dias"},
		"Portuguese day": {r.message(store.Reminder{ExpectedOn: "2027-12-01", Language: "pt"}, "OFF"),
			"Sabes o resultado da tua previsão?", "uma previsão cujo resultado esperavas em 1 de dezembro de 2027"},
		"Portuguese invitation": {q.invitationMessage(store.InvitationMail{Sender: "bob", Token: "TOKEN", ExpiresAt: expires, Language: "pt"}, "OFF"),
			"bob convida-te para uma aposta", "até 4 de março de 2027, 09:05 UTC"},
		"English": {q.resultMessage(store.ProposalMail{Kind: "result", Sender: "bob", IsReminder: true}, "OFF"),
			"Reminder: do you agree with the result of your wager?", "The user bob has said"},
	} {
		if c.message.Subject != c.subject || !strings.Contains(c.message.Body, c.body) || strings.Contains(c.message.Body, "%!") ||
			!strings.Contains(c.message.Body, "https://x.example/privacy\n") || !strings.HasSuffix(c.message.Unsubscribe, "/OFF") {
			t.Errorf("%s: %s\n%s", name, c.message.Subject, c.message.Body)
		}
	}
}
