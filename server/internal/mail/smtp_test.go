package mail

import (
	"bufio"
	"context"
	"crypto/tls"
	"crypto/x509"
	"encoding/base64"
	"io"
	"net"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

// fakeServer is a mail server for one connection. It returns what it was told.
type fakeServer struct {
	implicitTLS bool
	startTLS    bool
	cert        *tls.Config
	refuse      string // the answer to the recipient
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
			say("250 accepted")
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
		url       string // the host decides about the rules, the connection always goes to the fake
		roots     *x509.CertPool
		encrypted bool
		err       string
	}{
		{"smtps", fakeServer{implicitTLS: true, cert: cert}, "smtps://omar:p%40ss@example.com:465", trusted, true, ""},
		{"smtp with STARTTLS", fakeServer{startTLS: true, cert: cert}, "smtp://omar:p%40ss@example.com:587", trusted, true, ""},
		{"smtp without STARTTLS", fakeServer{}, "smtp://omar:p%40ss@example.com:587", trusted, false, "no encryption"},
		{"smtp on this machine", fakeServer{}, "smtp://omar:p%40ss@localhost:25", trusted, false, ""},
		{"smtp on this machine, by address", fakeServer{}, "smtp://omar:p%40ss@127.0.0.1:25", trusted, false, ""},
		{"smtps with an unknown certificate", fakeServer{implicitTLS: true, cert: cert}, "smtps://omar:p%40ss@example.com:465", nil, false, "certificate"},
		{"STARTTLS with an unknown certificate", fakeServer{startTLS: true, cert: cert}, "smtp://omar:p%40ss@example.com:587", nil, false, "certificate"},
		{"certificate of somebody else", fakeServer{implicitTLS: true, cert: cert}, "smtps://omar:p%40ss@other.example:465", trusted, false, "certificate"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			address, result := tt.server.start(t)
			server, err := url.Parse(tt.url)
			if err != nil {
				t.Fatal(err)
			}
			s := NewSMTP(server, sender)
			s.tls.RootCAs = tt.roots
			s.dial = func(ctx context.Context, network, _ string) (net.Conn, error) {
				return new(net.Dialer).DialContext(ctx, network, address)
			}
			err = s.Send(t.Context(), Message{To: "bo@example.org", Subject: "Hi", Body: "text\n.\nmore"})
			got, delivered := <-result
			if tt.err != "" {
				if err == nil || !strings.Contains(err.Error(), tt.err) || delivered {
					t.Fatalf("got %v, want an error about %q; delivered: %v", err, tt.err, delivered)
				}
				if strings.Contains(err.Error(), "p@ss") || strings.Contains(err.Error(), "p%40ss") {
					t.Errorf("the error shows the password: %v", err)
				}
				return
			}
			if err != nil {
				t.Fatal(err)
			}
			if got.encrypted != tt.encrypted || got.login != "\x00omar\x00p@ss" ||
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
	s := NewSMTP(&url.URL{Scheme: "smtp", Host: address}, sender)
	err := s.Send(t.Context(), Message{To: "a@example.org>\r\nRCPT TO:<b@example.org", Body: "text"})
	if err == nil {
		t.Error("no error")
	}
	if got, delivered := <-result; delivered {
		t.Errorf("delivered %+v", got)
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
		err := NewSMTP(&url.URL{Scheme: "smtp", Host: address}, sender).Send(t.Context(), Message{To: to, Body: "text"})
		if err == nil || !strings.HasSuffix(err.Error(), want) {
			t.Errorf("got %v, want %q", err, want)
		}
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
