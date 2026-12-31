package auth

import (
	"context"
	"sync/atomic"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
	"github.com/omarkohl/howsure.org/server/internal/store/storetest"
)

// Behind a slow mail server, a mail can wait for its lane for longer than it is claimed.
func TestAMailThatWaitsLongForItsLaneGoesOutOnce(t *testing.T) {
	s := storetest.Open(t)
	now := time.Unix(1_800_000_000, 0)
	var sent atomic.Int32
	a := New(s, sender(func(context.Context, mail.Message) error {
		sent.Add(1)
		return nil
	}), "https://example.org", func() time.Time { return now })
	if err := s.Write(t.Context(), func(tx *store.Tx) error {
		m := outgoing(store.NoticeMail, mail.Message{To: "omar@example.org"}, now.Add(noticeLife))
		_, err := tx.AddOutgoing(m, now)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	for range cap(a.others) {
		a.others <- struct{}{} // others are being sent
	}
	for range 2 {
		if err := a.Flush(t.Context()); err != nil {
			t.Fatal(err)
		}
		now = now.Add(claimed + time.Second)
	}
	for range cap(a.others) {
		<-a.others
	}
	a.Wait()
	if got := sent.Load(); got != 1 {
		t.Errorf("sent %d times", got)
	}
}
