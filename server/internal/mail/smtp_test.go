package mail

import (
	"bufio"
	"context"
	"crypto/tls"
	"crypto/x509"
	"encoding/base64"
	"errors"
	"io"
	"net"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
	"time"
)

// fakeServer is a mail server for one connection. It returns what it was told.
type fakeServer struct {
	implicitTLS bool
	startTLS    bool
	cert        *tls.Config
	refuse      string // the answer to the recipient
	atTheEnd    string // the answer to the whole mail; "silence" and "gone" are none
}

type delivery struct {
	encrypted bool
	login     string
	from, to  string
	data      string
}

func (f fakeServer) start(t *testing.T) (address string, result <-chan delivery) {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = listener.Close() })
	done := make(chan delivery, 1)
	go func() {
		defer close(done)
		conn, err := listener.Accept()
		if err != nil {
			return
		}
		defer func() { _ = conn.Close() }()
		if d, ok := f.talk(conn); ok {
			done <- d
		}
	}()
	return listener.Addr().String(), done
}

// relay is a server without encryption at this address.
func relay(t *testing.T, address string) Server {
	t.Helper()
	host, port, err := net.SplitHostPort(address)
	if err != nil {
		t.Fatal(err)
	}
	number, err := strconv.Atoi(port)
	if err != nil {
		t.Fatal(err)
	}
	return Server{Host: host, Port: number, Security: None}
}

func (f fakeServer) talk(conn net.Conn) (d delivery, ok bool) {
	if f.implicitTLS {
		conn = tls.Server(conn, f.cert)
		d.encrypted = true
	}
	in := bufio.NewReader(conn)
	say := func(line string) { _, _ = io.WriteString(conn, line+"\r\n") }
	say("220 ready")
	for {
		line, err := in.ReadString('\n')
		if err != nil {
			return d, d.data != ""
		}
		command, argument, _ := strings.Cut(strings.TrimSpace(line), " ")
		switch command {
		case "EHLO":
			say("250-fake")
			if f.startTLS && !d.encrypted {
				say("250-STARTTLS")
			}
			say("250 AUTH PLAIN")
		case "STARTTLS":
			say("220 go ahead")
			conn = tls.Server(conn, f.cert)
			in = bufio.NewReader(conn)
			d.encrypted = true
		case "AUTH":
			login, _ := base64.StdEncoding.DecodeString(strings.TrimPrefix(argument, "PLAIN "))
			d.login = string(login)
			say("235 welcome")
		case "MAIL":
			d.from = argument
			say("250 ok")
		case "RCPT":
			d.to = argument
			if f.refuse != "" {
				say(f.refuse)
				continue
			}
			say("250 ok")
		case "DATA":
			say("354 go on")
			for {
				line, err := in.ReadString('\n')
				if err != nil {
					return d, false
				}
				if line == ".\r\n" {
					break
				}
				d.data += line
			}
			switch f.atTheEnd {
			case "":
				say("250 accepted")
			case "silence":
				_, _ = in.ReadString('\n')
				return d, true
			case "gone":
				return d, true
			default:
				say(f.atTheEnd)
				return d, false
			}
		case "QUIT":
			say("221 bye")
			return d, true
		}
	}
}

func TestSMTP(t *testing.T) {
	https := httptest.NewUnstartedServer(nil)
	https.StartTLS()
	defer https.Close()
	cert := https.TLS // for example.com and 127.0.0.1
	trusted := x509.NewCertPool()
	trusted.AddCert(https.Certificate())

	tests := []struct {
		name      string
		server    fakeServer
		security  Security
		host      string // for the certificate, the connection always goes to the fake
		user      string
		roots     *x509.CertPool
		encrypted bool
		err       string
	}{
		{"TLS", fakeServer{implicitTLS: true, cert: cert}, TLS, "example.com", "omar", trusted, true, ""},
		{"TLS without a login", fakeServer{implicitTLS: true, cert: cert}, TLS, "example.com", "", trusted, true, ""},
		{"STARTTLS", fakeServer{startTLS: true, cert: cert}, STARTTLS, "example.com", "omar", trusted, true, ""},
		{"STARTTLS that is not offered", fakeServer{}, STARTTLS, "example.com", "", trusted, false, "no encryption"},
		{"STARTTLS that is not offered on this machine", fakeServer{}, STARTTLS, "localhost", "", trusted, false, "no encryption"},
		{"security that nobody chose", fakeServer{}, "", "example.com", "", trusted, false, "no encryption"},
		{"no encryption", fakeServer{}, None, "relay.example", "", nil, false, ""},
		// Relays often have a certificate that nobody knows
		{"no encryption, though offered", fakeServer{startTLS: true, cert: cert}, None, "relay.example", "", nil, false, ""},
		{"TLS with an unknown certificate", fakeServer{implicitTLS: true, cert: cert}, TLS, "example.com", "omar", nil, false, "certificate"},
		{"STARTTLS with an unknown certificate", fakeServer{startTLS: true, cert: cert}, STARTTLS, "example.com", "omar", nil, false, "certificate"},
		{"certificate of somebody else", fakeServer{implicitTLS: true, cert: cert}, TLS, "other.example", "omar", trusted, false, "certificate"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			address, result := tt.server.start(t)
			server := Server{Host: tt.host, Port: tt.security.Port(), Security: tt.security, User: tt.user}
			login := ""
			if tt.user != "" {
				server.Password = "p@ss"
				login = "\x00" + tt.user + "\x00p@ss"
			}
			s := NewSMTP(server, sender)
			s.tls.RootCAs = tt.roots
			s.dial = func(ctx context.Context, network, _ string) (net.Conn, error) {
				return new(net.Dialer).DialContext(ctx, network, address)
			}
			err := s.Send(t.Context(), Message{To: "bo@example.org", Subject: "Hi", Body: "text\n.\nmore"})
			got, delivered := <-result
			if tt.err != "" {
				if err == nil || !strings.Contains(err.Error(), tt.err) || delivered {
					t.Fatalf("got %v, want an error about %q; delivered: %v", err, tt.err, delivered)
				}
				if strings.Contains(err.Error(), "p@ss") {
					t.Errorf("the error shows the password: %v", err)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			if got.encrypted != tt.encrypted || got.login != login ||
				!strings.HasPrefix(got.from, "FROM:<hello@howsure.example>") || got.to != "TO:<bo@example.org>" {
				t.Errorf("got %+v", got)
			}
			if !strings.HasSuffix(got.data, "\r\n\r\ntext\r\n..\r\nmore\r\n") {
				t.Errorf("data %q", got.data)
			}
		})
	}
}

func TestSMTPRefusesLineBreaksInTheAddress(t *testing.T) {
	address, result := fakeServer{}.start(t)
	s := NewSMTP(relay(t, address), sender)
	err := s.Send(t.Context(), Message{To: "a@example.org>\r\nRCPT TO:<b@example.org", Body: "text"})
	if err == nil {
		t.Error("no error")
	}
	if got, delivered := <-result; delivered {
		t.Errorf("delivered %+v", got)
	}
}

func TestWhetherAMailMayHaveArrived(t *testing.T) {
	for _, tt := range []struct {
		name    string
		server  fakeServer
		unknown bool
	}{
		{"no answer to the whole mail", fakeServer{atTheEnd: "silence"}, true},
		{"connection lost before the answer", fakeServer{atTheEnd: "gone"}, true},
		{"whole mail refused", fakeServer{atTheEnd: "554 5.7.1 looks like spam"}, false},
		{"recipient refused", fakeServer{refuse: "550 5.1.1 unknown"}, false},
	} {
		t.Run(tt.name, func(t *testing.T) {
			address, _ := tt.server.start(t)
			s := NewSMTP(relay(t, address), sender)
			s.timeout = 200 * time.Millisecond
			err := s.Send(t.Context(), Message{To: "bo@example.org", Body: "text"})
			if err == nil || errors.Is(err, ErrMaybeSent) != tt.unknown {
				t.Errorf("got %v", err)
			}
		})
	}
}

// The server stops, and has to know what became of the mail before it closes the database.
func TestAMailEndsWithItsContext(t *testing.T) {
	silent, err := net.Listen("tcp", "127.0.0.1:0") // takes connections, but never says a word
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = silent.Close() }()
	late, _ := fakeServer{atTheEnd: "silence"}.start(t)
	for address, unknown := range map[string]bool{silent.Addr().String(): false, late: true} {
		ctx, stop := context.WithCancel(t.Context())
		time.AfterFunc(100*time.Millisecond, stop)
		start := time.Now()
		err := NewSMTP(relay(t, address), sender).Send(ctx, Message{To: "bo@example.org", Body: "text"})
		if err == nil || errors.Is(err, ErrMaybeSent) != unknown || time.Since(start) > smtpTimeout/2 {
			t.Errorf("got %v after %v", err, time.Since(start))
		}
	}
}

// Only what is about the recipient: all others would be refused for the other reasons too.
func TestAddressesThatTakeNoMails(t *testing.T) {
	for answer, want := range map[string]bool{
		"550 5.1.1 user unknown":             true,
		"550 5.2.1 mailbox disabled":         true,
		"550 no such user here":              true,
		"450 4.2.1 try again later":          false,
		"550 5.7.1 sender not allowed":       false,
		"550 5.4.5 too many mails today":     false,
		"553 5.1.8 no such domain of sender": false,
	} {
		address, _ := fakeServer{refuse: answer}.start(t)
		err := NewSMTP(relay(t, address), sender).Send(t.Context(), Message{To: "bo@example.org", Body: "text"})
		if err == nil || errors.Is(err, ErrNoMailbox) != want {
			t.Errorf("%s: got %v", answer, err)
		}
	}
	address, _ := fakeServer{atTheEnd: "554 5.1.1 later"}.start(t)
	err := NewSMTP(relay(t, address), sender).Send(t.Context(), Message{To: "bo@example.org", Body: "text"})
	if err == nil || errors.Is(err, ErrNoMailbox) {
		t.Errorf("got %v", err)
	}
}

// The error goes into the log, which must not hold addresses.
func TestErrorsDoNotShowTheRecipient(t *testing.T) {
	const to = "baani@example.org"
	for answer, want := range map[string]string{
		"550 5.1.1 <baani@example.org>: user unknown":           "refused with 550 5.1.1",
		"550-5.1.1 no such user\r\n550 5.1.1 BAANI@example.org": "refused with 550 5.1.1",
		"450 baani@example.org is busy":                         "refused with 450",
	} {
		address, _ := fakeServer{refuse: answer}.start(t)
		err := NewSMTP(relay(t, address), sender).Send(t.Context(), Message{To: to, Body: "text"})
		if err == nil || !strings.HasSuffix(err.Error(), want) {
			t.Errorf("got %v, want %q", err, want)
		}
	}

	// But whoever tests the configuration has to know why
	address, _ := fakeServer{refuse: "550 5.7.1 sender not allowed"}.start(t)
	err := NewSMTP(relay(t, address), sender).Try(t.Context(), Message{To: to, Body: "text"})
	if err == nil || !strings.Contains(err.Error(), address) || !strings.Contains(err.Error(), "sender not allowed") {
		t.Errorf("got %v", err)
	}

	folder, err := NewFolder(t.TempDir()+"/mails", sender)
	if err != nil {
		t.Fatal(err)
	}
	folder.dir += "/gone"
	err = folder.Send(t.Context(), Message{To: to, Body: "text"})
	if err == nil || strings.Contains(err.Error(), "baani") || !strings.Contains(err.Error(), "no such file") {
		t.Errorf("got %v", err)
	}
}
