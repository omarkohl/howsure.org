package mail

import (
	"context"
	"crypto/tls"
	"errors"
	"fmt"
	"net"
	"net/mail"
	"net/smtp"
	"net/textproto"
	"net/url"
	"regexp"
	"strings"
	"time"
)

const smtpTimeout = 20 * time.Second

// SMTP hands messages to a mail server: smtps:// is encrypted from the start, smtp:// with STARTTLS.
type SMTP struct {
	server *url.URL
	from   *mail.Address
	tls    *tls.Config
	dial   func(ctx context.Context, network, address string) (net.Conn, error)
	// timeout is for the whole mail
	timeout time.Duration
}

func NewSMTP(server *url.URL, from *mail.Address) *SMTP {
	return &SMTP{
		server: server,
		from:   from,
		tls:    &tls.Config{ServerName: server.Hostname()},
		dial:   (&net.Dialer{}).DialContext,

		timeout: smtpTimeout,
	}
}

func (s *SMTP) Send(ctx context.Context, m Message) error {
	if err := s.send(ctx, m); err != nil {
		return fmt.Errorf("mail server %s: %w", s.server.Host, withoutText(err))
	}
	return nil
}

// Try does the same, but its error has the whole answer of the server. It is for a person, not for the log.
func (s *SMTP) Try(ctx context.Context, m Message) error {
	if err := s.send(ctx, m); err != nil {
		return fmt.Errorf("mail server %s: %w", s.server.Host, err)
	}
	return nil
}

var statusCode = regexp.MustCompile(`^\d\.\d+\.\d+`)

// withoutText keeps only the numbers of an answer: servers like to repeat the address of the
// recipient, and the error goes into the log.
func withoutText(err error) error {
	answer := new(textproto.Error)
	if !errors.As(err, &answer) {
		return err
	}
	short := fmt.Errorf("refused with %s", strings.TrimSpace(
		fmt.Sprintf("%d %s", answer.Code, statusCode.FindString(answer.Msg))))
	if errors.Is(err, ErrNoMailbox) {
		return fmt.Errorf("%w: %w", ErrNoMailbox, short)
	}
	return short
}

// aboutMailbox are the status codes (RFC 3463) for the address and the mailbox of the recipient. Others are
// about the sender or the whole server, for example 5.7.1 (not allowed) or 5.4.5 (too many mails today).
var aboutMailbox = regexp.MustCompile(`^5\.(1\.([0-6]|10)|2\.\d+)\b`)

// hasNoMailbox reads the answer to a recipient. Some servers give no status code.
func hasNoMailbox(err error) bool {
	answer := new(textproto.Error)
	return errors.As(err, &answer) && answer.Code >= 500 &&
		(aboutMailbox.MatchString(answer.Msg) || !statusCode.MatchString(answer.Msg))
}

func (s *SMTP) send(ctx context.Context, m Message) error {
	ctx, cancel := context.WithTimeout(ctx, s.timeout)
	defer cancel()
	conn, err := s.dial(ctx, "tcp", s.server.Host)
	if err != nil {
		return err
	}
	defer func() { _ = conn.Close() }()
	deadline, _ := ctx.Deadline()
	if err := conn.SetDeadline(deadline); err != nil {
		return err
	}
	raw := conn // the connection itself does not know the context
	defer context.AfterFunc(ctx, func() { _ = raw.SetDeadline(time.Now()) })()
	if s.server.Scheme == "smtps" {
		conn = tls.Client(conn, s.tls)
	}
	client, err := smtp.NewClient(conn, s.server.Hostname())
	if err != nil {
		return err
	}
	_, domain, _ := strings.Cut(s.from.Address, "@")
	if err := client.Hello(domain); err != nil {
		return err
	}
	if s.server.Scheme == "smtp" {
		if err := s.startTLS(client); err != nil {
			return err
		}
	}
	if user := s.server.User; user != nil {
		password, _ := user.Password()
		if err := client.Auth(smtp.PlainAuth("", user.Username(), password, s.server.Hostname())); err != nil {
			return err
		}
	}
	if err := client.Mail(s.from.Address); err != nil {
		return err
	}
	if err := client.Rcpt(m.To); hasNoMailbox(err) {
		return fmt.Errorf("%w: %w", ErrNoMailbox, err)
	} else if err != nil {
		return err
	}
	data, err := client.Data()
	if err != nil {
		return err
	}
	if _, err := data.Write(compose(s.from, m, time.Now())); err != nil {
		return err
	}
	if err := data.Close(); err != nil {
		if refused := new(textproto.Error); errors.As(err, &refused) {
			return err
		}
		return fmt.Errorf("%w: %w", ErrMaybeSent, err)
	}
	_ = client.Quit() // the server has accepted the message already
	return nil
}

// startTLS refuses to go on without encryption: somebody in between could have removed the offer. A
// server on the same machine needs none.
func (s *SMTP) startTLS(client *smtp.Client) error {
	if offered, _ := client.Extension("STARTTLS"); offered {
		return client.StartTLS(s.tls)
	}
	host := s.server.Hostname()
	if ip := net.ParseIP(host); host == "localhost" || ip != nil && ip.IsLoopback() {
		return nil
	}
	return errors.New("no encryption offered (STARTTLS)")
}
