package auth

import (
	"context"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
	"github.com/omarkohl/howsure.org/server/internal/store/storetest"
)

type sender func(context.Context, mail.Message) error

func (f sender) Send(ctx context.Context, m mail.Message) error { return f(ctx, m) }

// Whoever takes over an account could close the page at once, so that nobody learns of it.
func TestTheNoticeGoesOutWithoutTheBrowser(t *testing.T) {
	s := storetest.Open(t)
	var user store.User
	if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
		user, err = tx.EnsureUser("old@example.org", time.Now())
		return err
	}); err != nil {
		t.Fatal(err)
	}

	ctx, closePage := context.WithCancel(t.Context())
	defer closePage()
	sent := map[string]string{}
	a := New(s, sender(func(ctx context.Context, m mail.Message) error {
		if strings.Contains(m.Subject, "was changed") {
			closePage()
		}
		if ctx.Err() == nil {
			sent[m.To] = m.Subject
		}
		return ctx.Err()
	}), "https://example.org", time.Now)

	id, err := a.StartEmailChange(ctx, user, "new@example.org", "client", "en")
	if err != nil {
		t.Fatal(err)
	}
	code := func(address string) string { return regexp.MustCompile(`\d{6}`).FindString(sent[address]) }
	id, err = a.AskNewAddress(ctx, user, "new@example.org", id, code("old@example.org"), "client", "en")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := a.ConfirmEmailChange(ctx, user, "", id, code("new@example.org"), "en"); err != nil {
		t.Fatal(err)
	}
	a.Wait() // it goes out beside the request
	if !strings.Contains(sent["old@example.org"], "was changed") {
		t.Errorf("sent: %q", sent)
	}
}
