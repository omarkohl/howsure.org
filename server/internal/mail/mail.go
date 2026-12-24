// Package mail sends short text messages, through a mail server or into a folder.
package mail

import (
	"bytes"
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"mime"
	"mime/quotedprintable"
	"net/mail"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"
)

// Message has a plain email address in To, without a name.
type Message struct {
	To, Subject, Body string
}

type Sender interface {
	// Send can fail with one of the errors below, or with others that a later try may not have.
	Send(context.Context, Message) error
}

var (
	// ErrMaybeSent says that the mail server has got everything, but did not say what it did with it.
	ErrMaybeSent = errors.New("no answer after the whole mail")
	// ErrNoMailbox says that the mail server will never take mails to this address.
	ErrNoMailbox = errors.New("no such mailbox")
)

// compose returns the message with its headers, ready to send.
func compose(from *mail.Address, m Message, now time.Time) []byte {
	_, domain, _ := strings.Cut(from.Address, "@")
	var b bytes.Buffer
	for _, header := range [][2]string{
		{"From", from.String()},
		{"To", (&mail.Address{Address: m.To}).String()},
		// Also encodes line breaks, which would start a new header
		{"Subject", mime.QEncoding.Encode("utf-8", m.Subject)},
		{"Date", now.Format(time.RFC1123Z)},
		{"Message-ID", fmt.Sprintf("<%s@%s>", rand.Text(), domain)},
		{"Auto-Submitted", "auto-generated"}, // no answers from people on holiday
		{"MIME-Version", "1.0"},
		{"Content-Type", "text/plain; charset=utf-8"},
		{"Content-Transfer-Encoding", "quoted-printable"},
	} {
		fmt.Fprintf(&b, "%s: %s\r\n", header[0], header[1])
	}
	b.WriteString("\r\n")
	body := quotedprintable.NewWriter(&b)
	_, _ = body.Write([]byte(m.Body)) // a bytes.Buffer never fails
	_ = body.Close()
	return b.Bytes()
}

// Folder writes each message into a file instead of sending it, for development and tests.
type Folder struct {
	dir  string
	from *mail.Address
}

func NewFolder(dir string, from *mail.Address) (*Folder, error) {
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return nil, fmt.Errorf("mail folder: %w", err)
	}
	return &Folder{dir, from}, nil
}

var unsafeInFileName = regexp.MustCompile(`[^A-Za-z0-9@._+-]`)

func (f *Folder) Send(_ context.Context, m Message) error {
	now := time.Now()
	name := now.UTC().Format("20060102-150405.000000") + "-" + unsafeInFileName.ReplaceAllString(m.To, "_") + ".eml"
	// First under another name: whoever waits for the mail must not read half of it
	temporary := filepath.Join(f.dir, "."+name)
	err := os.WriteFile(temporary, compose(f.from, m, now), 0o600)
	if err == nil {
		err = os.Rename(temporary, filepath.Join(f.dir, name))
	}
	if err != nil {
		// Only the cause: the error names the file, which has the address in it
		return fmt.Errorf("mail folder %s: %w", f.dir, errors.Unwrap(err))
	}
	return nil
}
