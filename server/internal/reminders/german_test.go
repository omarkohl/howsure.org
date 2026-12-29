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
		"English": {q.resultMessage(store.ProposalMail{Kind: "result", Sender: "bob", IsReminder: true}, "OFF"),
			"Reminder: do you agree with the result of your wager?", "The user bob has said"},
	} {
		if c.message.Subject != c.subject || !strings.Contains(c.message.Body, c.body) || strings.Contains(c.message.Body, "%!") ||
			!strings.Contains(c.message.Body, "https://x.example/privacy\n") || !strings.HasSuffix(c.message.Unsubscribe, "/OFF") {
			t.Errorf("%s: %s\n%s", name, c.message.Subject, c.message.Body)
		}
	}
}
