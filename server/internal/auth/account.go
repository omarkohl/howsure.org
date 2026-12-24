package auth

import (
	"context"
	"errors"
	"log/slog"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// StartEmailChange sends a code to a new address and returns the id that the code belongs to. The answer
// does not tell whether the address has an account: only its owner learns that, from the mail.
func (a *Auth) StartEmailChange(ctx context.Context, user store.User, address, client string) (id string, err error) {
	address, ok := NormalizeAddress(address)
	if !ok {
		return "", ErrInvalidAddress
	}
	if address == user.Email {
		return "", ErrSameAddress
	}
	var taken bool
	err = a.store.Read(ctx, func(tx *store.Tx) (err error) {
		taken, err = tx.EmailTaken(address)
		return err
	})
	if err != nil {
		return "", err
	}
	c := store.Confirmation{Purpose: purposeEmail, Email: address, UserID: user.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		if taken {
			return takenMail(address, a.baseURL)
		}
		return newAddressMail(address, code)
	})
}

func newAddressMail(address, code string) mail.Message {
	return mail.Message{
		To:      address,
		Subject: code + " is your code for HowSure",
		Body: "Your code to use this address for your HowSure account: " + code + "\n\n" +
			"Enter it where you asked for it, within 15 minutes. It works once.\n\n" +
			"If you did not ask for this mail, ignore it. Nothing changes without the code.\n",
	}
}

func takenMail(address, baseURL string) mail.Message {
	return mail.Message{
		To:      address,
		Subject: "This address has a HowSure account already",
		Body: "Somebody, probably you, wants to use this address for another HowSure account. That is not " +
			"possible, as it has an account already.\n\n" +
			"To use the address there, log in with it here first, and delete this account or give it another " +
			"address:\n" + baseURL + "/account\n\n" +
			"If that was not you, ignore this mail. Nothing has changed.\n",
	}
}

// ConfirmEmailChange takes the code from the mail and tells the old address.
func (a *Auth) ConfirmEmailChange(ctx context.Context, user store.User, id, code string) (updated store.User, err error) {
	var old string
	err = a.withCode(ctx, purposeEmail, user.ID, id, code, func(tx *store.Tx, c store.Confirmation) error {
		if taken, err := tx.EmailTaken(c.Email); err != nil {
			return err
		} else if taken {
			return ErrAddressTaken
		}
		before, err := tx.User(user.ID) // the address may have changed since the session was read
		if err != nil {
			return err
		}
		old = before.Email
		// Whoever reads the old mailbox must not get in, or change anything, with a mail from before
		if err := errors.Join(
			tx.EndConfirmations(before, a.now()), tx.EndReminderLinks(user.ID), tx.EndSentMailLinks(user.ID),
		); err != nil {
			return err
		}
		if err := tx.SetEmail(user.ID, c.Email); err != nil {
			return err
		}
		updated, err = tx.User(user.ID)
		return err
	})
	if err != nil {
		return updated, err
	}
	// The change stands without it: the old mailbox may be gone, which is a good reason for a change
	if err := a.mail.Send(context.WithoutCancel(ctx), changedMail(old, a.baseURL)); err != nil {
		slog.Error("notice of a changed address not sent", "error", err)
	}
	return updated, nil
}

// changedMail does not name the new address: somebody else may read the old mailbox by now.
func changedMail(address, baseURL string) mail.Message {
	return mail.Message{
		To:      address,
		Subject: "The address of your HowSure account was changed",
		Body: "The email address of your account at " + baseURL + " was changed. This address does not log " +
			"in to it any more.\n\n" +
			"If you did not do this, somebody has used a device on which you are logged in. On a device that " +
			"is still logged in, first change the address back, and only then log out on all devices:\n" +
			baseURL + "/account\n\n" +
			"If you have no such device, ask whoever runs the site for help.\n",
	}
}

// StartDeletion sends the code to delete an account and returns the id that the code belongs to.
func (a *Auth) StartDeletion(ctx context.Context, user store.User, client string) (id string, err error) {
	c := store.Confirmation{Purpose: purposeDelete, Email: user.Email, UserID: user.ID}
	return a.sendCode(ctx, client, c, func(code string) mail.Message {
		return deletionMail(user.Email, code, a.baseURL)
	})
}

func deletionMail(address, code, baseURL string) mail.Message {
	return mail.Message{
		To:      address,
		Subject: code + " is your code to delete your HowSure account",
		Body: "Your code to delete your HowSure account: " + code + "\n\n" +
			"Enter it where you asked for it, within 15 minutes. Everything in the account is deleted at " +
			"once, and nobody can bring it back.\n\n" +
			"If you did not ask for this mail, somebody is using a device on which you are logged in. Log " +
			"out on all devices:\n" + baseURL + "/account\n",
	}
}

// Delete takes the code from the mail and deletes the account with everything in it. leave runs before that, in
// the same transaction: it takes the user out of what others have a part in.
func (a *Auth) Delete(ctx context.Context, user store.User, id, code string, leave func(*store.Tx, int64) error) error {
	err := a.withCode(ctx, purposeDelete, user.ID, id, code, func(tx *store.Tx, _ store.Confirmation) error {
		present, err := tx.User(user.ID)
		if err != nil {
			return err
		}
		if err := leave(tx, user.ID); err != nil {
			return err
		}
		return tx.DeleteUser(present)
	})
	if err != nil {
		return err
	}
	// Not a reason to report a failure: the account is deleted
	if err := a.store.EmptyLog(context.WithoutCancel(ctx)); err != nil {
		slog.Error("database log not emptied", "error", err)
	}
	return nil
}

// SetMails turns the mails about expected results and about invitations on or off. Nil changes nothing.
func (a *Auth) SetMails(ctx context.Context, user store.User, remindResult, mailInvitation, mailResult *bool) (updated store.User, err error) {
	err = a.store.Write(ctx, func(tx *store.Tx) error {
		if remindResult != nil {
			if err := tx.SetRemindResult(user.ID, *remindResult); err != nil {
				return err
			}
		}
		if mailInvitation != nil {
			if err := tx.SetMailInvitation(user.ID, *mailInvitation); err != nil {
				return err
			}
		}
		if mailResult != nil {
			if err := tx.SetMailResult(user.ID, *mailResult); err != nil {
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

// Records returns what is written down about a user besides the claims.
func (a *Auth) Records(ctx context.Context, user store.User) (r store.Records, err error) {
	err = a.store.Read(ctx, func(tx *store.Tx) error {
		r, err = tx.RecordsOf(user)
		return err
	})
	return r, err
}
