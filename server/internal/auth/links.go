package auth

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"log/slog"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Somebody could use these mails to bother strangers. So they have no text of the sender but the username, there are
// few of them, and whoever gets one can refuse all others.
const (
	linksPerUser    = 10 // a day
	linksPerAddress = 2  // a day, whoever sends them
	linksPerClient  = 20 // a day, whatever the account
	// KeptForLogins are the mails of a day that all others leave to people who want to log in.
	KeptForLogins = 200
	// linkRefusal is how long the link works with which somebody refuses such mails.
	linkRefusal = 90 * 24 * time.Hour
)

var (
	ErrTooManyLinks  = errors.New("too many mails with links")
	ErrTooManyToThem = errors.New("too many mails with links to this address")
	ErrRefusesMails  = errors.New("the address wants no mails")
)

// addressToken begins a token that is about an address, and not about an account: the page says other things then.
const addressToken = "address."

// IsAboutAddress says who knows the token of a mail: RefuseLinks, or what sends the mails about invitations.
func IsAboutAddress(token string) bool { return strings.HasPrefix(token, addressToken) }

// Link is for one person, who gets it from a user.
type Link struct {
	URL       string
	ExpiresAt time.Time
	// IsGuest: they are in wagers of the user already, as a guest
	IsGuest bool
	// IsToGroup: it is for a group and not for a wager
	IsToGroup bool
	// HasMail: they have an account, and get a mail about it anyway
	HasMail bool
}

// SendLink does not tell whether the address has an account. If its owner has blocked the user, or wants no mails about
// invitations, it seems to be sent. So does a mail that fails: the user has the link too.
func (a *Auth) SendLink(ctx context.Context, user store.User, address, client string, l Link, language mail.Language) error {
	address, ok := NormalizeAddress(address)
	if !ok {
		return ErrInvalidAddress
	}
	if address == user.Email {
		return ErrSameAddress
	}
	now := a.now()
	if !a.links.allow(client, now) {
		return ErrTooManyLinks
	}
	token := addressToken + rand.Text()
	isSilent := l.HasMail
	err := a.store.Write(ctx, func(tx *store.Tx) error {
		yesterday := now.Add(-24 * time.Hour)
		from, to, err := tx.LinkMails(user.ID, address, yesterday, now)
		if err != nil {
			return err
		}
		all, err := tx.Mails(yesterday, now)
		if err != nil {
			return err
		}
		refuses, err := tx.RefusesLinkMails(address)
		if err != nil {
			return err
		}
		switch {
		case from >= linksPerUser:
			return ErrTooManyLinks
		case refuses:
			return ErrRefusesMails
		case to >= linksPerAddress:
			return ErrTooManyToThem
		case all >= MailsPerDay-KeptForLogins:
			return ErrTooManyToday
		}
		id, err := tx.FindUser("", address)
		if err != nil {
			return err
		}
		if id != 0 {
			owner, err := tx.User(id)
			if err != nil {
				return err
			}
			blocked, err := tx.HasBlocked(id, user.ID)
			if err != nil {
				return err
			}
			isSilent = isSilent || blocked || !owner.MailInvitation
			if owner.Language != "" {
				language = mail.Language(owner.Language)
			}
		}
		return tx.AddLinkMail(user.ID, address, hash(token), now)
	})
	if err != nil || isSilent {
		return err
	}
	// In the background: with an answer only after the mail, its duration would tell who has an account
	ctx = context.WithoutCancel(ctx)
	a.sending.Go(func() {
		err := a.mail.Send(ctx, linkMail(address, user.Username, a.baseURL, token, l, language))
		if err == nil || errors.Is(err, mail.ErrMaybeSent) || errors.Is(err, mail.ErrNoMailbox) {
			if err != nil {
				slog.Warn("a mail with a link may be missing", "error", err)
			}
			return
		}
		undo := a.store.Write(ctx, func(tx *store.Tx) error { return tx.DeleteLinkMail(hash(token)) })
		slog.Error("a mail with a link was not sent", "error", errors.Join(err, undo))
	})
	return nil
}

// Wait returns when no mail is on its way any more.
func (a *Auth) Wait() { a.sending.Wait() }

// RefuseLinks is for the link in such a mail, which works without a login.
func (a *Auth) RefuseLinks(ctx context.Context, token string) error {
	err := a.store.Write(ctx, func(tx *store.Tx) error { return tx.RefuseLinkMails(hash(token)) })
	if errors.Is(err, store.ErrNotFound) {
		err = ErrOver
	}
	return err
}

// linkMail has nothing in it that the sender has typed: see linksPerUser.
func linkMail(address, sender, baseURL, token string, l Link, language mail.Language) mail.Message {
	until := l.ExpiresAt.UTC()
	subject := sender + language.Of(" invites you to a wager", " lädt dich zu einer Wette ein",
		" te invita a una apuesta", " t'invite à un pari",
		" convida-te para uma aposta")
	what := language.Of(
		"The user %s invites you to a wager on HowSure, a site for friendly wagers.\n\nSee what it is about, and join or decline:",
		"%s lädt dich auf HowSure zu einer Wette ein. Das ist eine Seite für freundschaftliche Wetten.\n\nSieh nach, worum es geht, und mach mit oder lehne ab:",
		"%s te invita a una apuesta en HowSure, un sitio para apuestas entre amistades.\n\nMira de qué trata, y participa o recházala:",
		"%s t'invite à un pari sur HowSure, un site de paris entre amis.\n\nVois de quoi il s'agit, et participe ou refuse :",
		"%s convida-te para uma aposta no HowSure, um site de apostas entre amigos.\n\nVê do que se trata, e participa ou recusa:")
	if l.IsGuest {
		subject = sender + language.Of(" has a wager with you", " hat eine Wette mit dir",
			" tiene una apuesta contigo", " a un pari avec toi",
			" tem uma aposta contigo")
		what = language.Of(
			"The user %s has written down a wager with you on HowSure, a site for friendly wagers.\n\nWith an account you see it, and how good your numbers were:",
			"%s hat auf HowSure eine Wette mit dir aufgeschrieben. Das ist eine Seite für freundschaftliche Wetten.\n\nMit einem Konto siehst du sie, und wie gut deine Zahlen waren:",
			"%s ha anotado una apuesta contigo en HowSure, un sitio para apuestas entre amistades.\n\nCon una cuenta la ves, y también lo buenos que fueron tus números:",
			"%s a noté un pari avec toi sur HowSure, un site de paris entre amis.\n\nAvec un compte, tu le vois, et tu vois ce que valaient tes nombres :",
			"%s anotou uma aposta contigo no HowSure, um site de apostas entre amigos.\n\nCom uma conta vês a aposta, e quão bons foram os teus números:")
	}
	if l.IsToGroup {
		subject = sender + language.Of(" invites you to a group", " lädt dich in eine Gruppe ein",
			" te invita a un grupo", " t'invite dans un groupe",
			" convida-te para um grupo")
		what = language.Of(
			"The user %s invites you to a group on HowSure, a site for friendly wagers.\n\nSee which one, and join or decline:",
			"%s lädt dich auf HowSure in eine Gruppe ein. Das ist eine Seite für freundschaftliche Wetten.\n\nSieh nach, in welche, und tritt bei oder lehne ab:",
			"%s te invita a un grupo en HowSure, un sitio para apuestas entre amistades.\n\nMira cuál es, y únete o recházala:",
			"%s t'invite dans un groupe sur HowSure, un site de paris entre amis.\n\nVois lequel, et rejoins-le ou refuse :",
			"%s convida-te para um grupo no HowSure, um site de apostas entre amigos.\n\nVê qual é, e entra ou recusa:")
	}
	return mail.Message{
		To:      address,
		Subject: subject,
		Body: fmt.Sprintf(what, sender) + "\n" + l.URL + "\n\n" + fmt.Sprintf(language.Of(
			"This link is only for you. It works until %s UTC.\n\n"+
				"If you do not know %s, ignore this mail.\n",
			"Dieser Link ist nur für dich. Er funktioniert bis %s UTC.\n\n"+
				"Wenn du %s nicht kennst, ignoriere diese Mail.\n",
			"Este enlace es solo para ti. Funciona hasta el %s UTC.\n\n"+
				"Si no conoces a %s, ignora este correo.\n",
			"Ce lien n'est que pour toi. Il fonctionne jusqu'au %s UTC.\n\n"+
				"Si tu ne connais pas %s, ignore cet e-mail.\n",
			"Esta ligação é só para ti. Funciona até %s UTC.\n\n"+
				"Se não conheces %s, ignora este email.\n"),
			language.Day(until)+until.Format(", 15:04"), sender) + mail.Footer(language, baseURL,
			language.Of("a user has typed your address", "jemand dort deine Adresse eingetippt hat",
				"alguien ha escrito allí tu dirección", "quelqu'un y a saisi ton adresse",
				"um utilizador escreveu lá o teu endereço"),
			language.Of("To get no more invitations from anybody, open this link:\n", "Um von niemandem mehr Einladungen zu bekommen, öffne diesen Link:\n",
				"Para no recibir más invitaciones de nadie, abre este enlace:\n", "Pour ne plus recevoir d'invitations de personne, ouvre ce lien :\n",
				"Para não receberes mais convites de ninguém, abre esta ligação:\n")+
				baseURL+"/invitations#"+token),
		Unsubscribe: baseURL + "/api/unsubscribe/invitations/" + token, // see reminders.UnsubscribeURL
	}
}
