package auth

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Codes, notices about the security of an account and invitations to an address go through the outbox: they are saved
// with what causes them, and sent beside the request.

const (
	// patience is how long a request waits for the send of a code, to say on the page that it has failed.
	patience = 3 * time.Second
	// claimed is for how long a mail that is being sent is left alone. After a crash, it is tried again then.
	claimed = 5 * time.Minute
	// every is how often Run looks for what is due.
	every = 10 * time.Second

	noticeLife = 3 * 24 * time.Hour
	linkLife   = 24 * time.Hour
)

// sent is what comes back to a request that waits.
type sent struct{ err error }

// Run sends what is due until ctx ends, also what a command line or an earlier run of the server has left.
func (a *Auth) Run(ctx context.Context) {
	ticker := time.NewTicker(every)
	defer ticker.Stop()
	for {
		if err := a.Flush(ctx); err != nil && ctx.Err() == nil {
			slog.Error("mails not sent", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

// Flush starts to send what is due. Wait returns when that is done.
func (a *Auth) Flush(ctx context.Context) error {
	var due []store.Outgoing
	now := a.now()
	until := now.Add(claimed)
	err := a.store.Write(ctx, func(tx *store.Tx) (err error) {
		due, err = tx.ClaimOutgoing(now, until)
		return err
	})
	if err != nil {
		return err
	}
	for _, m := range due {
		// Codes have lanes of their own, so that they never wait behind the others
		lane := a.others
		if m.Kind == store.CodeMail {
			lane = a.codes
		}
		a.sending.Go(func() {
			lane <- struct{}{}
			defer func() { <-lane }()
			ctx := context.WithoutCancel(ctx)
			if isOurs, err := a.start(ctx, m.ID, until); err != nil {
				slog.Error("a mail was not sent", "kind", m.Kind, "error", err)
			} else if isOurs {
				a.sendOne(ctx, m)
			}
		})
	}
	return nil
}

// start is for when a mail has got its lane. It can have waited there for so long that another run has claimed it, or
// that it is not wanted any more: then it is not ours. If it is, it is claimed anew for the send.
func (a *Auth) start(ctx context.Context, id int64, until time.Time) (isOurs bool, err error) {
	err = a.store.Write(ctx, func(tx *store.Tx) (err error) {
		isOurs, err = tx.ClaimOutgoingAgain(id, until, a.now().Add(claimed))
		return err
	})
	return isOurs, err
}

// wake is for after a mail was put into the outbox.
func (a *Auth) wake(ctx context.Context) {
	ctx = context.WithoutCancel(ctx)
	a.sending.Go(func() {
		if err := a.Flush(ctx); err != nil {
			slog.Error("mails not sent", "error", err)
		}
	})
}

// expect is for a request that waits for a mail. It has to be called in the transaction that adds it, as the mail
// cannot be taken before that ends.
func (a *Auth) expect(id int64) chan sent {
	result := make(chan sent, 1)
	a.mu.Lock()
	defer a.mu.Unlock()
	a.expected[id] = result
	return result
}

// waiter takes the one who waits for a mail, or nil.
func (a *Auth) waiter(id int64) chan sent {
	a.mu.Lock()
	defer a.mu.Unlock()
	result := a.expected[id]
	delete(a.expected, id)
	return result
}

// errNotYet: the mail is still on its way.
var errNotYet = errors.New("not sent yet")

// await returns the result of the send, or errNotYet if it takes too long.
func (a *Auth) await(id int64, result chan sent) error {
	select {
	case r := <-result:
		return r.err
	case <-time.After(a.Patience):
	}
	if a.waiter(id) != nil {
		return errNotYet
	}
	return (<-result).err // it has been sent just now
}

// sendOne tries a mail, and decides what becomes of it. A code whose failure a request still waits for is not tried
// again: the page says so, and the person asks for another. All else is tried again, ever more rarely.
func (a *Auth) sendOne(ctx context.Context, m store.Outgoing) {
	err := a.mail.Send(ctx, mail.Message{To: m.Recipient, Subject: m.Subject, Body: m.Body, Unsubscribe: m.Unsubscribe})
	waiting := a.waiter(m.ID)
	// Never twice: one that may have arrived is done. Whoever waits learns of the doubt
	var doubt error
	if errors.Is(err, mail.ErrMaybeSent) {
		slog.Warn("a mail may be missing", "kind", m.Kind, "error", err)
		doubt, err = err, nil
	}
	stored := a.store.Write(ctx, func(tx *store.Tx) error {
		if err == nil {
			return tx.DeleteOutgoing(m.ID)
		}
		next := a.now().Add(min(time.Minute<<min(m.Tries, 6), time.Hour))
		if (waiting == nil || m.Kind == store.NoticeMail) && !errors.Is(err, mail.ErrNoMailbox) && next.Before(m.ExpiresAt) {
			return tx.TryOutgoingAgain(m.ID, next)
		}
		return errors.Join(tx.DeleteOutgoing(m.ID), giveUp(tx, m, err))
	})
	if err != nil || stored != nil {
		slog.Warn("a mail was not sent", "kind", m.Kind, "error", errors.Join(err, stored))
	}
	if waiting != nil {
		// Not what is wrong with the outbox: the mail has gone out or not all the same
		waiting <- sent{errors.Join(doubt, err)}
	}
}

// giveUp takes back what counts for the limits, as the mail was not sent. An address that does not exist stays counted
// for an invitation: the same would happen again.
func giveUp(tx *store.Tx, m store.Outgoing, err error) error {
	switch {
	case m.Kind == store.CodeMail:
		return tx.DeleteConfirmation(m.ConfirmationID)
	case m.Kind == store.LinkMail && !errors.Is(err, mail.ErrNoMailbox):
		return tx.DeleteLinkMail(m.LinkHash)
	}
	return nil
}

func outgoing(kind string, m mail.Message, expires time.Time) store.Outgoing {
	return store.Outgoing{Kind: kind, Recipient: m.To, Subject: m.Subject, Body: m.Body, Unsubscribe: m.Unsubscribe,
		ExpiresAt: expires}
}
