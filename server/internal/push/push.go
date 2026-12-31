// Package push sends the notifications of the app to the devices on which a user has turned that on.
package push

import (
	"context"
	"crypto/ecdh"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/url"
	"slices"
	"sync"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	perUser = 30 // a day: beyond that, the list in the app has to do
	// late is after how long a notification is no news any more, for example after a stop of the server.
	late = 24 * time.Hour
	// every is how often Run looks for what waits.
	every = 10 * time.Second
	// atOnce is how many messages are on their way at the same time, so that a slow push service holds up only a few.
	atOnce = 8
)

// ErrInvalid: what the browser has sent is no subscription.
var ErrInvalid = errors.New("no push subscription")

// Deliver gives a message to a browser. Tests replace it.
type Deliver func(ctx context.Context, to Subscription, message []byte, key *ecdh.PrivateKey, subject string) error

type Service struct {
	store   *store.Store
	baseURL string
	now     func() time.Time
	deliver Deliver
}

// New sends over the internet if deliver is nil.
func New(s *store.Store, baseURL string, now func() time.Time, deliver Deliver) *Service {
	if deliver == nil {
		deliver = send
	}
	return &Service{s, baseURL, now, deliver}
}

// PublicKey is to what browsers subscribe. The first call makes the key.
func (s *Service) PublicKey(ctx context.Context) (string, error) {
	key, err := s.key(ctx)
	if err != nil {
		return "", err
	}
	return base64url.EncodeToString(key.PublicKey().Bytes()), nil
}

func (s *Service) key(ctx context.Context) (key *ecdh.PrivateKey, err error) {
	err = s.store.Write(ctx, func(tx *store.Tx) error {
		private, err := tx.PushKey()
		switch {
		case err == nil:
			key, err = ecdh.P256().NewPrivateKey(private)
			return err
		case !errors.Is(err, store.ErrNotFound):
			return err
		}
		if key, err = NewKey(); err != nil {
			return err
		}
		return tx.SetPushKey(key.Bytes())
	})
	return key, err
}

// Device is a subscription as the browser gives it: its keys in base64url.
type Device struct {
	Endpoint string `json:"endpoint"`
	P256dh   string `json:"p256dh"`
	Auth     string `json:"auth"`
}

// longest is how long an endpoint may be.
const longest = 1000

func (d Device) check() (store.PushSubscription, error) {
	address, err := url.Parse(d.Endpoint)
	if err != nil || address.Scheme != "https" || address.Host == "" || address.User != nil || len(d.Endpoint) > longest {
		return store.PushSubscription{}, ErrInvalid
	}
	public, err := base64url.DecodeString(d.P256dh)
	if err != nil {
		return store.PushSubscription{}, ErrInvalid
	}
	if _, err := ecdh.P256().NewPublicKey(public); err != nil {
		return store.PushSubscription{}, ErrInvalid
	}
	auth, err := base64url.DecodeString(d.Auth)
	if err != nil || len(auth) != 16 {
		return store.PushSubscription{}, ErrInvalid
	}
	return store.PushSubscription{Endpoint: d.Endpoint, P256dh: public, Auth: auth}, nil
}

// Subscribe turns messages on for a device, as long as the session lasts.
func (s *Service) Subscribe(ctx context.Context, user int64, session string, d Device) error {
	subscription, err := d.check()
	if err != nil {
		return err
	}
	return s.store.Write(ctx, func(tx *store.Tx) error {
		return tx.AddPushSubscription(user, hash(session), subscription, s.now())
	})
}

// IsOn says whether the session gets messages at the endpoint.
func (s *Service) IsOn(ctx context.Context, session, endpoint string) (on bool, err error) {
	err = s.store.Read(ctx, func(tx *store.Tx) error {
		on, err = tx.HasPushSubscription(hash(session), endpoint)
		return err
	})
	return on, err
}

func (s *Service) Unsubscribe(ctx context.Context, user int64, endpoint string) error {
	return s.store.Write(ctx, func(tx *store.Tx) error { return tx.DeletePushSubscription(user, endpoint) })
}

// hash is how sessions are stored.
func hash(session string) []byte {
	sum := sha256.Sum256([]byte(session))
	return sum[:]
}

// Run sends what waits, until ctx ends.
func (s *Service) Run(ctx context.Context) {
	ticker := time.NewTicker(every)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
		if err := s.SendDue(ctx); err != nil && ctx.Err() == nil {
			slog.Error("push messages not sent", "error", err)
		}
	}
}

type message struct {
	to   store.PushSubscription
	body []byte
}

// SendDue sends for all notifications that wait. Each one is tried once: the list in the app and the mails are there
// anyway, so a message that is lost is better than one that comes twice.
func (s *Service) SendDue(ctx context.Context) error {
	var waiting []store.PendingPush
	if err := s.store.Read(ctx, func(tx *store.Tx) (err error) {
		waiting, err = tx.PendingPushes()
		return err
	}); err != nil || len(waiting) == 0 {
		return err
	}
	key, err := s.key(ctx)
	if err != nil {
		return err
	}
	var messages []message
	if err := s.store.Write(ctx, func(tx *store.Tx) (err error) {
		messages, err = s.take(tx, waiting)
		return err
	}); err != nil {
		return err
	}
	var sending sync.WaitGroup
	free := make(chan struct{}, atOnce)
	for _, m := range messages {
		free <- struct{}{}
		sending.Go(func() {
			defer func() { <-free }()
			s.sendOne(ctx, m, key)
		})
	}
	sending.Wait()
	return nil
}

// take marks them as taken care of, and returns what there is to send by how things are now.
func (s *Service) take(tx *store.Tx, waiting []store.PendingPush) (messages []message, err error) {
	now := s.now()
	for _, p := range waiting {
		devices, err := tx.PushSubscriptionsOf(p.UserID)
		if err != nil {
			return nil, err
		}
		var found *store.Notification
		if len(devices) > 0 && now.Sub(p.CreatedAt) < late {
			sent, err := tx.PushesTo(p.UserID, now.Add(-24*time.Hour))
			if err != nil {
				return nil, err
			}
			// What the list in the app would not show is not sent either
			open, err := tx.NotificationsOf(p.UserID, now)
			if err != nil {
				return nil, err
			}
			i := slices.IndexFunc(open, func(n store.Notification) bool { return n.ID == p.ID && n.IsNew })
			if i >= 0 && sent < perUser {
				found = &open[i]
			}
		}
		if err := tx.SetPushDone(p.ID, found != nil, now); err != nil {
			return nil, err
		}
		if found == nil {
			continue
		}
		user, err := tx.User(p.UserID)
		if err != nil {
			return nil, err
		}
		body, err := json.Marshal(s.payload(*found, mail.Language(user.Language)))
		if err != nil {
			return nil, err
		}
		for _, device := range devices {
			messages = append(messages, message{device, body})
		}
	}
	return messages, nil
}

func (s *Service) sendOne(ctx context.Context, m message, key *ecdh.PrivateKey) {
	err := s.deliver(ctx, Subscription(m.to), m.body, key, s.baseURL)
	if errors.Is(err, ErrGone) {
		err = s.store.Write(ctx, func(tx *store.Tx) error { return tx.DeleteGonePushSubscription(m.to.Endpoint) })
	}
	if err != nil && ctx.Err() == nil {
		slog.Warn("push message not sent", "error", err)
	}
}

type payload struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	URL   string `json:"url"`
}

// payload says what waits, not for which claim: a phone shows it also while it is locked.
func (s *Service) payload(n store.Notification, language mail.Language) payload {
	name := "@" + n.Sender
	if n.Sender == "" {
		name = language.Of("Somebody", "Jemand", "Alguien", "Quelqu'un", "Alguém")
	}
	var text string
	switch n.Kind {
	case store.InvitationNotification:
		text = language.Of("%s invites you to a wager", "%s lädt dich zu einer Wette ein",
			"%s te invita a una apuesta", "%s t'invite à un pari", "%s convida-te para uma aposta")
	case store.GroupInvitationNotification:
		text = language.Of("%s invites you to a group", "%s lädt dich in eine Gruppe ein",
			"%s te invita a un grupo", "%s t'invite dans un groupe", "%s convida-te para um grupo")
	case store.DueNotification:
		text = language.Of("Do you know the result?", "Weißt du, wie es ausging?", "¿Sabes cómo acabó?",
			"Connais-tu le résultat ?", "Sabes o resultado?")
	case "result":
		text = language.Of("%s proposes a result", "%s schlägt ein Ergebnis vor", "%s propone un resultado",
			"%s propose un résultat", "%s propõe um resultado")
	default:
		text = language.Of("%s asks for your consent", "%s bittet um deine Zustimmung", "%s pide tu consentimiento",
			"%s demande ton accord", "%s pede o teu consentimento")
	}
	if n.Kind != store.DueNotification {
		text = fmt.Sprintf(text, name)
	}
	if n.IsReminder {
		text = language.Of("Reminder: ", "Erinnerung: ", "Recordatorio: ", "Rappel : ", "Lembrete: ") + text
	}
	return payload{"HowSure", text, s.baseURL + "/notifications"}
}
