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

// NewGroupInvitations sends the mails about invitations to groups. They have the same setting and count together.
func NewGroupInvitations(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Queue {
	q := NewInvitations(s, sender, baseURL, now)
	q.name, q.take = "invitations to groups", q.takeGroupInvitation
	return q
}

func (q *Queue) takeInvitation(ctx context.Context, without []int64) (outgoing, error) {
	return q.takeNext(ctx, without, (*store.Tx).NextInvitationMail, (*store.Tx).SetMailWaits, q.invitationMessage)
}

func (q *Queue) takeGroupInvitation(ctx context.Context, without []int64) (outgoing, error) {
	return q.takeNext(ctx, without, (*store.Tx).NextGroupInvitationMail, (*store.Tx).SetGroupMailWaits, q.groupInvitationMessage)
}

// takeNext decides about the next invitations until there is one for which a mail goes out.
func (q *Queue) takeNext(
	ctx context.Context,
	without []int64,
	nextMail func(*store.Tx, []int64, time.Time) (store.InvitationMail, error),
	setWaits func(*store.Tx, store.InvitationMail, bool) error,
	message func(m store.InvitationMail, token string) mail.Message,
) (next outgoing, err error) {
	now := q.now()
	token := rand.Text()
	found := false
	err = q.store.Write(ctx, func(tx *store.Tx) error {
		for {
			m, err := nextMail(tx, without, now)
			if errors.Is(err, store.ErrNotFound) {
				return nil // not an error here: that would undo the decisions about the others
			} else if err != nil {
				return err
			}
			if err := setWaits(tx, m, false); err != nil {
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
			next = outgoing{message(m, token), m.InvitationID, func(tx *store.Tx) error {
				return errors.Join(tx.DeleteSentMail(hash(token)), setWaits(tx, m, true))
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
		To: m.Email,
		Subject: m.Sender + language.Of(" invites you to a wager", " lädt dich zu einer Wette ein",
			" te invita a una apuesta", " t'invite à un pari",
			" convida-te para uma aposta"),
		Body: fmt.Sprintf(language.Of(
			"The user %s invites you to a wager on HowSure.\n\n"+
				"See what it is about, and join or decline:\n%s/join#%s\n\n"+
				"This link works until %s UTC.\n\n"+
				"If you do not know %[1]s, ignore this mail. You can block people in your account.\n",
			"%s lädt dich auf HowSure zu einer Wette ein.\n\n"+
				"Sieh nach, worum es geht, und mach mit oder lehne ab:\n%s/join#%s\n\n"+
				"Dieser Link funktioniert bis %s UTC.\n\n"+
				"Wenn du %[1]s nicht kennst, ignoriere diese Mail. In deinem Konto kannst du Leute blockieren.\n",
			"%s te invita a una apuesta en HowSure.\n\n"+
				"Mira de qué trata, y participa o recházala:\n%s/join#%s\n\n"+
				"Este enlace funciona hasta el %s UTC.\n\n"+
				"Si no conoces a %[1]s, ignora este correo. En tu cuenta puedes bloquear a personas.\n",
			"%s t'invite à un pari sur HowSure.\n\n"+
				"Vois de quoi il s'agit, et participe ou refuse :\n%s/join#%s\n\n"+
				"Ce lien fonctionne jusqu'au %s UTC.\n\n"+
				"Si tu ne connais pas %[1]s, ignore cet e-mail. Tu peux bloquer des personnes dans ton compte.\n",
			"%s convida-te para uma aposta no HowSure.\n\n"+
				"Vê do que se trata, e participa ou recusa:\n%s/join#%s\n\n"+
				"Esta ligação funciona até %s UTC.\n\n"+
				"Se não conheces %[1]s, ignora este email. Na tua conta podes bloquear pessoas.\n"),
			m.Sender, q.baseURL, m.Token, language.Day(until)+until.Format(", 15:04")) + q.invitationFooter(language, token),
		Unsubscribe: UnsubscribeURL(q.baseURL, "invitations", token),
	}
}

// groupInvitationMessage does not name the group either. Its link needs the login of the invited account.
func (q *Queue) groupInvitationMessage(m store.InvitationMail, token string) mail.Message {
	language := mail.Language(m.Language)
	until := m.ExpiresAt.UTC()
	return mail.Message{
		To: m.Email,
		Subject: m.Sender + language.Of(" invites you to a group", " lädt dich in eine Gruppe ein",
			" te invita a un grupo", " t'invite dans un groupe",
			" convida-te para um grupo"),
		Body: fmt.Sprintf(language.Of(
			"The user %s invites you to a group on HowSure.\n\n"+
				"See which one, and join or decline:\n%s/groups/join?invitation=%d\n\n"+
				"This invitation works until %s UTC.\n\n"+
				"If you do not know %[1]s, ignore this mail. You can block people in your account.\n",
			"%s lädt dich auf HowSure in eine Gruppe ein.\n\n"+
				"Sieh nach, in welche, und tritt bei oder lehne ab:\n%s/groups/join?invitation=%d\n\n"+
				"Diese Einladung funktioniert bis %s UTC.\n\n"+
				"Wenn du %[1]s nicht kennst, ignoriere diese Mail. In deinem Konto kannst du Leute blockieren.\n",
			"%s te invita a un grupo en HowSure.\n\n"+
				"Mira cuál es, y únete o recházala:\n%s/groups/join?invitation=%d\n\n"+
				"Esta invitación funciona hasta el %s UTC.\n\n"+
				"Si no conoces a %[1]s, ignora este correo. En tu cuenta puedes bloquear a personas.\n",
			"%s t'invite dans un groupe sur HowSure.\n\n"+
				"Vois lequel, et rejoins-le ou refuse :\n%s/groups/join?invitation=%d\n\n"+
				"Cette invitation fonctionne jusqu'au %s UTC.\n\n"+
				"Si tu ne connais pas %[1]s, ignore cet e-mail. Tu peux bloquer des personnes dans ton compte.\n",
			"%s convida-te para um grupo no HowSure.\n\n"+
				"Vê qual é, e entra ou recusa:\n%s/groups/join?invitation=%d\n\n"+
				"Este convite funciona até %s UTC.\n\n"+
				"Se não conheces %[1]s, ignora este email. Na tua conta podes bloquear pessoas.\n"),
			m.Sender, q.baseURL, m.InvitationID, language.Day(until)+until.Format(", 15:04")) + q.invitationFooter(language, token),
		Unsubscribe: UnsubscribeURL(q.baseURL, "invitations", token),
	}
}

func (q *Queue) invitationFooter(language mail.Language, token string) string {
	return mail.Footer(language, q.baseURL, mail.HasAccount(language),
		mail.TurnedOffWith(language, language.Of("mails about invitations", "Mails über Einladungen",
			"correos sobre invitaciones", "d'e-mails sur les invitations",
			"emails sobre convites"), q.baseURL+"/invitations#"+token))
}

// keepGroupInvitations is how long the admins see that somebody has not joined.
const keepGroupInvitations = 30 * 24 * time.Hour

// CleanUp deletes what nobody needs any more, and what a clock that was wrong has left in the future. The
// time is between earlier and later. It does so for the mails of all kinds. Who has caused a mail is only needed for the limit of a day.
func (q *Queue) CleanUp(ctx context.Context, earlier, later time.Time) error {
	const day = 24 * time.Hour
	return q.store.Write(ctx, func(tx *store.Tx) error {
		return errors.Join(
			tx.DeleteInvitationCounts(earlier.Add(-day), later.Add(day)),
			tx.ForgetSenders(earlier.Add(-day)),
			tx.ForgetClaimMails(earlier.Add(-perClaim), later.Add(day)),
			tx.DeleteGroupInvitations(earlier.Add(-keepGroupInvitations)),
			tx.DeleteSentMails(earlier.Add(-keep), later.Add(day)),
		)
	})
}
