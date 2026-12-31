// Package auth logs people in with a mail instead of a password, and changes what belongs to the account.
package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"errors"
	"fmt"
	"math/big"
	netmail "net/mail"
	"regexp"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/names"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	mailLife        = 15 * time.Minute
	codeAttempts    = 5
	mailsPerAddress = 3  // an hour
	mailsPerDay     = 12 // to one address, so that nobody can fill the mailbox of somebody else
	mailsPerClient  = 20 // an hour
	namesPerAccount = 3  // a day, as nobody can take the old ones
	clientMailsADay = 50 // so that one client cannot use up what is left for all others

	// MailsPerDay is for the whole site, to protect the mail account. It counts all kinds.
	MailsPerDay = 500

	// SessionLife is how long a session lasts after the last visit.
	SessionLife = 90 * 24 * time.Hour
	// seenPrecision saves a write for each request.
	seenPrecision = time.Hour

	purposeLogin  = "login"
	purposeEmail  = "email"
	purposeDelete = "delete"
	purposeAdmin  = "admin"
)

var (
	ErrInvalidAddress     = errors.New("not an email address")
	ErrSameAddress        = errors.New("the present address")
	ErrAddressTaken       = errors.New("address has an account")
	ErrTheirAddress       = errors.New("the present address of this account")
	ErrTheirAddressTaken  = errors.New("this address has an account of its own")
	ErrNoUser             = errors.New("no such user")
	ErrTooManyMails       = errors.New("too many mails to this address")
	ErrTooManyInDay       = errors.New("too many mails to this address today")
	ErrTooManyRequests    = errors.New("too many mails for this client")
	ErrTooManyToday       = errors.New("too many mails today")
	ErrMail               = errors.New("mail not sent")
	ErrOver               = errors.New("mail used, too old or unknown")
	ErrNoSession          = errors.New("not logged in")
	ErrInvalidUsername    = errors.New("invalid username")
	ErrUsernameTaken      = errors.New("username taken")
	ErrTooManyNames       = errors.New("too many usernames")
	ErrTooManyMisses      = errors.New("too many usernames that nobody has")
	ErrInvalidDisplayName = errors.New("invalid display name")
	ErrInvalidLanguage    = errors.New("unknown language")
	ErrInvalidStakes      = errors.New("invalid stakes")
	ErrInvalidAmount      = errors.New("invalid amount")
	ErrInvalidDateFormat  = errors.New("unknown date format")
)

// stakesID is as for wagers: the server does not know the list of units.
var stakesID = regexp.MustCompile(`^[a-z-]{1,20}$`)

// WrongCodeError says how many tries are left.
type WrongCodeError struct{ Left int }

func (e WrongCodeError) Error() string { return "wrong code" }

type Auth struct {
	store   *store.Store
	mail    mail.Sender
	baseURL string
	now     func() time.Time
	// The two limits for each client
	hourly, daily *limiter
	// For each account that changes its username
	renames *limiter
	// For each client that sends links to other people
	links *limiter
	// For each account that types usernames which nobody has
	misses *limiter
	// Patience is how long a request waits for the send of a code. Tests change it.
	Patience time.Duration
	// The mails that are being sent, and the lanes that limit how many at a time
	sending       sync.WaitGroup
	codes, others chan struct{}
	// The requests that wait for a mail, by its id in the outbox
	mu       sync.Mutex
	expected map[int64]chan sent
}

func New(s *store.Store, sender mail.Sender, baseURL string, now func() time.Time) *Auth {
	return &Auth{
		store:   s,
		mail:    sender,
		baseURL: baseURL,
		now:     now,
		hourly:  newLimiter(mailsPerClient, time.Hour),
		daily:   newLimiter(clientMailsADay, 24*time.Hour),
		renames: newLimiter(namesPerAccount, 24*time.Hour),
		links:   newLimiter(linksPerClient, 24*time.Hour),
		misses:  newMisses(),

		Patience: patience,
		codes:    make(chan struct{}, 8),
		others:   make(chan struct{}, 4),
		expected: map[int64]chan sent{},
	}
}

// StartLogin sends the mail and returns the id that the code belongs to. client identifies the
// computer that asks, for the limit.
//
// It does not look for an account, so neither the answer nor its duration can tell whether there is
// one: the account is created with the first login. So the mail has the language of the page that asked.
func (a *Auth) StartLogin(ctx context.Context, address, client string, language mail.Language) (id string, err error) {
	address, ok := NormalizeAddress(address)
	if !ok {
		return "", ErrInvalidAddress
	}
	token := rand.Text()
	c := store.Confirmation{Purpose: purposeLogin, Email: address, TokenHash: hash(token)}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		return loginMail(address, code, a.baseURL, token, language)
	})
}

// sendCode sends the mail with a new code for c to its address, within the limits. It returns the id
// that the code belongs to.
func (a *Auth) sendCode(ctx context.Context, client string, c store.Confirmation, compose func(code string) mail.Message) (id string, err error) {
	now := a.now()
	if !a.hourly.allow(client, now) || !a.daily.allow(client, now) {
		return "", ErrTooManyRequests
	}
	code := newCode()
	c.ID = rand.Text()
	c.CodeHash = hash(c.ID + code)
	c.CreatedAt = now
	var mailID int64
	var result chan sent
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		toAddress, err := tx.MailsTo(c.Email, now.Add(-time.Hour), now)
		if err != nil {
			return err
		}
		if toAddress >= mailsPerAddress {
			return ErrTooManyMails
		}
		if inDay, err := tx.MailsTo(c.Email, now.Add(-24*time.Hour), now); err != nil {
			return err
		} else if inDay >= mailsPerDay {
			return ErrTooManyInDay
		}
		today, err := tx.Mails(now.Add(-24*time.Hour), now)
		if err != nil {
			return err
		}
		if today >= MailsPerDay {
			return ErrTooManyToday
		}
		if err := tx.AddConfirmation(c); err != nil {
			return err
		}
		m := outgoing(store.CodeMail, compose(code), now.Add(mailLife))
		m.ConfirmationID = c.ID
		if mailID, err = tx.AddOutgoing(m, now); err != nil {
			return err
		}
		result = a.expect(mailID)
		return nil
	})
	if err != nil {
		a.waiter(mailID)
		return "", err
	}
	a.wake(ctx)
	// Its code has to work if it is in the mailbox, or gets there later
	err = a.await(mailID, result)
	if err != nil && !errors.Is(err, mail.ErrMaybeSent) && !errors.Is(err, errNotYet) {
		return "", errors.Join(ErrMail, err)
	}
	return c.ID, nil
}

func loginMail(address, code, baseURL, token string, language mail.Language) mail.Message {
	link := baseURL + "/login#" + token
	return mail.Message{
		To:      address,
		Subject: codeSubject(code, language),
		Body: language.Of(
			"Your code to log in to HowSure: "+code+"\n\n"+
				"Or open this link, on any device:\n"+link+"\n\n"+
				"Use one of them within 15 minutes. It works once.\n\n"+
				"If you did not ask for this mail, ignore it. Nobody can log in without it.\n",
			"Dein Code, um dich bei HowSure anzumelden: "+code+"\n\n"+
				"Oder öffne diesen Link, auf einem beliebigen Gerät:\n"+link+"\n\n"+
				"Verwende eines davon innerhalb von 15 Minuten. Es funktioniert einmal.\n\n"+
				"Wenn du diese Mail nicht angefordert hast, ignoriere sie. Ohne sie kann sich niemand anmelden.\n",
			"Tu código para iniciar sesión en HowSure: "+code+"\n\n"+
				"O abre este enlace, en cualquier dispositivo:\n"+link+"\n\n"+
				"Usa uno de los dos en menos de 15 minutos. Funciona una vez.\n\n"+
				"Si no has pedido este correo, ignóralo. Sin él, nadie puede iniciar sesión.\n",
			"Ton code pour te connecter à HowSure : "+code+"\n\n"+
				"Ou ouvre ce lien, sur n'importe quel appareil :\n"+link+"\n\n"+
				"Utilise l'un des deux dans les 15 minutes. Il fonctionne une fois.\n\n"+
				"Si tu n'as pas demandé cet e-mail, ignore-le. Sans lui, personne ne peut se connecter.\n",
			"O teu código para iniciar sessão no HowSure: "+code+"\n\n"+
				"Ou abre esta ligação, em qualquer dispositivo:\n"+link+"\n\n"+
				"Usa um dos dois no prazo de 15 minutos. Funciona uma vez.\n\n"+
				"Se não pediste este email, ignora-o. Ninguém pode iniciar sessão sem ele.\n",
		) + mail.Footer(language, baseURL, typedThere(language), mail.SafeToIgnore(language)),
	}
}

// typedThere is why whoever has perhaps no account gets a code.
func typedThere(language mail.Language) string {
	return language.Of("somebody, probably you, has typed this address there", "jemand, wahrscheinlich du, diese Adresse dort eingetippt hat",
		"alguien, probablemente tú, ha escrito allí esta dirección", "quelqu'un, probablement toi, y a saisi cette adresse",
		"alguém, provavelmente tu, escreveu lá este endereço")
}

func codeSubject(code string, language mail.Language) string {
	return code + language.Of(" is your code for HowSure", " ist dein Code für HowSure", " es tu código de HowSure", " est ton code pour HowSure",
		" é o teu código do HowSure")
}

// LoginWithCode ends the confirmation with the code from the mail and starts a session.
func (a *Auth) LoginWithCode(ctx context.Context, id, code string) (session string, user store.User, err error) {
	err = a.withCode(ctx, purposeLogin, 0, id, code, func(tx *store.Tx, c store.Confirmation) error {
		session, user, err = logIn(tx, c, a.now())
		return err
	})
	return session, user, err
}

// withCode runs fn if the code is right. user is who asked for it, or 0 for a login.
func (a *Auth) withCode(ctx context.Context, purpose string, user int64, id, code string, fn func(*store.Tx, store.Confirmation) error) error {
	var wrong error
	err := a.store.Write(ctx, func(tx *store.Tx) error {
		c, err := tx.TryCode(id, purpose, user, a.now().Add(-mailLife), codeAttempts)
		if errors.Is(err, store.ErrNotFound) {
			return ErrOver
		} else if err != nil {
			return err
		}
		if subtle.ConstantTimeCompare(c.CodeHash, hash(id+code)) != 1 {
			wrong = WrongCodeError{Left: codeAttempts - c.Attempts}
			return nil // not an error here: that would undo the count
		}
		return fn(tx, c)
	})
	return errors.Join(err, wrong)
}

// LinkAddress returns whose login a link is, without using it up. The user sees it before the login:
// somebody could have sent them a link into another account.
func (a *Auth) LinkAddress(ctx context.Context, token string) (address string, err error) {
	err = a.store.Read(ctx, func(tx *store.Tx) error {
		c, err := tx.ConfirmationByToken(hash(token), purposeLogin, a.now().Add(-mailLife))
		address = c.Email
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		err = ErrOver
	}
	return address, err
}

// LoginWithToken does the same as LoginWithCode with the token from the link.
func (a *Auth) LoginWithToken(ctx context.Context, token string) (session string, user store.User, err error) {
	now := a.now()
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		// Found by its hash: how long that takes tells nothing about the token
		c, err := tx.ConfirmationByToken(hash(token), purposeLogin, now.Add(-mailLife))
		if err != nil {
			return err
		}
		session, user, err = logIn(tx, c, now)
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		err = ErrOver
	}
	return session, user, err
}

func logIn(tx *store.Tx, c store.Confirmation, now time.Time) (session string, user store.User, err error) {
	if err := tx.UseConfirmation(c.ID, now); err != nil {
		return "", user, err
	}
	if user, err = tx.EnsureUser(c.Email, now); err != nil {
		return "", user, err
	}
	session = rand.Text()
	return session, user, tx.AddSession(hash(session), user.ID, now)
}

// Session returns the user of a session. extended says that its 90 days started again.
func (a *Auth) Session(ctx context.Context, session string) (user store.User, extended bool, err error) {
	now := a.now()
	var seen time.Time
	err = a.store.Read(ctx, func(tx *store.Tx) (err error) {
		user, seen, err = tx.SessionUser(hash(session), now.Add(-SessionLife))
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		return user, false, ErrNoSession
	}
	// A time in the future is left to the clean-up: if the present one is wrong, to write it down would end the
	// session once the clock is right
	if err != nil || now.Sub(seen) < seenPrecision {
		return user, false, err
	}
	err = a.store.Write(ctx, func(tx *store.Tx) error { return tx.TouchSession(hash(session), now) })
	return user, true, err
}

// Logout ends one session.
func (a *Auth) Logout(ctx context.Context, session string) error {
	return a.store.Write(ctx, func(tx *store.Tx) error { return tx.DeleteSession(hash(session)) })
}

// LogoutEverywhere ends all sessions of a user.
func (a *Auth) LogoutEverywhere(ctx context.Context, user int64) error {
	return a.store.Write(ctx, func(tx *store.Tx) error { return tx.DeleteSessionsOf(user) })
}

// CleanUp deletes what does not work any more, and mends what a clock that was wrong has left in the future.
// The time is between earlier and later. Confirmations stay for a day, as the limits count them.
func (a *Auth) CleanUp(ctx context.Context, earlier, later time.Time) error {
	return a.store.Write(ctx, func(tx *store.Tx) error {
		return errors.Join(
			tx.DeleteConfirmations(earlier.Add(-24*time.Hour), later.Add(24*time.Hour)),
			tx.DeleteLinkMails(earlier.Add(-linkRefusal), later.Add(24*time.Hour), earlier.Add(-24*time.Hour)),
			tx.DeleteSessions(earlier.Add(-SessionLife)),
			tx.CorrectSessions(later),
		)
	})
}

var usernamePattern = regexp.MustCompile(`^[a-z0-9_-]{3,20}$`)

// CanBeUsername does not say whether somebody has it.
func CanBeUsername(name string) bool { return usernamePattern.MatchString(name) }

// SetNames sets the names that are not nil, both or none. An empty display name takes it away. Asking again
// for the same names is no error, as the first answer may have got lost.
func (a *Auth) SetNames(ctx context.Context, user store.User, username, displayName *string) (updated store.User, err error) {
	if username != nil && !CanBeUsername(*username) {
		return updated, ErrInvalidUsername
	}
	if displayName != nil {
		clean := names.Clean(*displayName)
		if utf8.RuneCountInString(clean) > names.MaxLength || clean == "" && *displayName != "" {
			return updated, ErrInvalidDisplayName
		}
		displayName = &clean
	}
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		present, err := tx.User(user.ID)
		if err != nil {
			return err
		}
		if username != nil && *username != present.Username {
			if taken, err := tx.UsernameTaken(*username); err != nil {
				return err
			} else if taken {
				return ErrUsernameTaken
			}
			// The first name takes no other one away
			if present.Username != "" && !a.renames.allow(present.Key, a.now()) {
				return ErrTooManyNames
			}
			if err := tx.ChangeUsername(present, *username); err != nil {
				return err
			}
		}
		if displayName != nil {
			if err := tx.SetDisplayName(user.ID, *displayName); err != nil {
				return err
			}
		}
		updated, err = tx.User(user.ID)
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		err = ErrNoSession // the account was deleted in the meantime
	}
	return updated, err
}

// NormalizeAddress accepts a plain address and nothing around it: no name, no second address, no line
// breaks. Capital letters make no difference in practice, so nobody gets two accounts by mistake.
func NormalizeAddress(address string) (string, bool) {
	address = strings.ToLower(strings.TrimSpace(address))
	parsed, err := netmail.ParseAddress(address)
	if err != nil || parsed.Address != address || len(address) > 254 {
		return "", false
	}
	for _, r := range address {
		if r <= ' ' || r > '~' {
			return "", false
		}
	}
	return address, true
}

func newCode() string {
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		panic(err) // crypto/rand never fails
	}
	return fmt.Sprintf("%06d", n)
}

// hash needs no salt and no slow function for tokens, as they are random and long. A code is short,
// but works for 15 minutes only, so whoever steals the database cannot use it for long.
func hash(secret string) []byte {
	sum := sha256.Sum256([]byte(secret))
	return sum[:]
}
