package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	netmail "net/mail"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

var errUsage = errors.New(`unknown command. There are:
  howsure                      starts the server
  howsure version              says which one this is
  howsure health               asks the running server if it works, for the check of a container
  howsure test-mail <address>  sends a mail, to try out the configuration
  howsure change-address <username> <new address>
                               for somebody who has lost their mailbox
  howsure group-admin <group id> <username>
                               makes a member an admin, for a group whose admins do not answer`)

// command runs what is not the server itself. The image has no shell, so these help its operator.
func command(ctx context.Context, args []string, getenv func(string) string, out io.Writer) error {
	switch {
	case len(args) == 1 && args[0] == "version":
		_, err := fmt.Fprintln(out, version)
		return err
	case len(args) == 1 && args[0] == "health":
		return checkHealth(ctx, listenAddress(getenv))
	case len(args) == 3 && args[0] == "group-admin":
		return makeGroupAdmin(ctx, databasePath(getenv), args[1], args[2], out)
	case len(args) == 3 && args[0] == "change-address":
		cfg, err := readConfig(getenv)
		if err != nil {
			return err
		}
		return changeAddress(ctx, cfg, args[1], args[2], out)
	case len(args) == 2 && args[0] == "test-mail":
		if to, err := netmail.ParseAddress(args[1]); err != nil || to.Address != args[1] {
			return errUsage
		}
		cfg, err := readConfig(getenv)
		if err != nil {
			return err
		}
		return testMail(ctx, cfg, args[1], out)
	}
	return errUsage
}

func checkHealth(ctx context.Context, address string) error {
	host, port, err := net.SplitHostPort(address)
	if err != nil {
		return err
	}
	if ip := net.ParseIP(host); host == "" || ip != nil && ip.IsUnspecified() {
		host = "127.0.0.1" // it listens everywhere
	}
	ctx, cancel := context.WithTimeout(ctx, 4*time.Second)
	defer cancel()
	request, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://"+net.JoinHostPort(host, port)+"/api/health", nil)
	if err != nil {
		return err
	}
	request.Close = true // a stopping server waits for connections that nobody uses
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		return err
	}
	defer func() { _ = response.Body.Close() }()
	if response.StatusCode != http.StatusOK {
		return fmt.Errorf("the server answers %s", response.Status)
	}
	return nil
}

// makeGroupAdmin works beside the running server.
func makeGroupAdmin(ctx context.Context, db, group, username string, out io.Writer) (err error) {
	data, err := store.OpenExisting(ctx, db)
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, data.Close()) }()
	if err := groups.New(data, time.Now).AppointByOperator(ctx, group, username); err != nil {
		return err
	}
	_, err = fmt.Fprintf(out, "%s is an admin of this group now.\n", username)
	return err
}

// changeAddress works beside the running server.
func changeAddress(ctx context.Context, cfg config, username, address string, out io.Writer) (err error) {
	sender, err := newMailSender(cfg)
	if err != nil {
		return err
	}
	data, err := store.OpenExisting(ctx, cfg.db)
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, data.Close()) }()
	user, notice, err := auth.New(data, sender, cfg.baseURL, time.Now).ChangeEmailByOperator(ctx, username, address)
	if err != nil {
		return err
	}
	if _, err := fmt.Fprintf(out, "%s logs in with %s now, and is logged out on all devices.\n", user.Username, user.Email); err != nil {
		return err
	}
	if notice != nil {
		_, err = fmt.Fprintf(out, "The old address got no notice: %v\n", notice)
	}
	return err
}

func testMail(ctx context.Context, cfg config, to string, out io.Writer) error {
	message := mail.Message{
		To:      to,
		Subject: "Test mail from HowSure",
		Body: "The mails of " + cfg.baseURL + " reach you.\n" + mail.Footer("en", cfg.baseURL,
			"whoever runs the site has tested its mails", "This was only one mail."),
	}
	if cfg.mailDir != "" {
		folder, err := mail.NewFolder(cfg.mailDir, cfg.from())
		if err != nil {
			return err
		}
		if err := folder.Send(ctx, message); err != nil {
			return err
		}
		_, err = fmt.Fprintf(out, "Not sent, but written to the folder %s, as HOWSURE_MAIL_DIR is set.\n", cfg.mailDir)
		return err
	}
	if err := mail.NewSMTP(*cfg.smtp, cfg.from()).Try(ctx, message); err != nil {
		return err
	}
	_, err := fmt.Fprintf(out, "The mail server %s has taken the mail. If it does not arrive, look in the spam folder.\n", cfg.smtp.Address())
	return err
}
