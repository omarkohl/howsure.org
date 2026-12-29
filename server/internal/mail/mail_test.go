package mail

import (
	"io"
	"mime"
	"mime/quotedprintable"
	"net/mail"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

var sender = From{Address: &mail.Address{Name: "HowSure", Address: "hello@howsure.example"}}

func parse(t *testing.T, raw []byte) (*mail.Message, string) {
	t.Helper()
	m, err := mail.ReadMessage(strings.NewReader(string(raw)))
	if err != nil {
		t.Fatal(err)
	}
	body, err := io.ReadAll(quotedprintable.NewReader(m.Body))
	if err != nil {
		t.Fatal(err)
	}
	return m, string(body)
}

func TestComposedMessageCanBeRead(t *testing.T) {
	long := "https://howsure.example/login#" + strings.Repeat("ABCDEFGH", 12)
	m, body := parse(t, compose(sender, Message{
		To:      "omar@example.org",
		Subject: "Grüße",
		Body:    "A line = a line\n" + long + "\n",
	}, time.Unix(0, 0)))
	subject, err := new(mime.WordDecoder).DecodeHeader(m.Header.Get("Subject"))
	if err != nil || subject != "Grüße" {
		t.Errorf("subject %q, %v", subject, err)
	}
	if from := m.Header.Get("From"); from != `"HowSure" <hello@howsure.example>` {
		t.Errorf("from %q", from)
	}
	if to := m.Header.Get("To"); to != "<omar@example.org>" {
		t.Errorf("to %q", to)
	}
	if want := "A line = a line\r\n" + long + "\r\n"; body != want {
		t.Errorf("body %q, want %q", body, want)
	}
}

func TestAnswersAndUnsubscribing(t *testing.T) {
	m, _ := parse(t, compose(sender, Message{To: "omar@example.org"}, time.Unix(0, 0)))
	for _, name := range []string{"Reply-To", "List-Unsubscribe", "List-Unsubscribe-Post"} {
		if value, found := m.Header[name]; found {
			t.Errorf("%s: %q", name, value)
		}
	}
	from := From{sender.Address, &mail.Address{Name: "Ada", Address: "ada@howsure.example"}}
	m, _ = parse(t, compose(from, Message{To: "omar@example.org", Unsubscribe: "https://howsure.example/api/x"}, time.Unix(0, 0)))
	for name, want := range map[string]string{
		"Reply-To":              `"Ada" <ada@howsure.example>`,
		"List-Unsubscribe":      "<https://howsure.example/api/x>",
		"List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
	} {
		if got := m.Header.Get(name); got != want {
			t.Errorf("%s: %q, want %q", name, got, want)
		}
	}
}

func TestLineBreaksDoNotStartHeaders(t *testing.T) {
	m, body := parse(t, compose(sender, Message{
		To:      "a@example.org>\r\nBcc: <b@example.org",
		Subject: "Hello\r\nBcc: c@example.org\r\n\r\nother text",
		Body:    "text",
	}, time.Unix(0, 0)))
	if bcc := m.Header.Get("Bcc"); bcc != "" || body != "text" {
		t.Errorf("Bcc %q, body %q", bcc, body)
	}
}

func TestFolder(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "new", "mails")
	folder, err := NewFolder(dir, sender)
	if err != nil {
		t.Fatal(err)
	}
	for _, to := range []string{"omar@example.org", "../../../evil/x@example.org"} {
		if err := folder.Send(t.Context(), Message{To: to, Subject: "Hi", Body: "text"}); err != nil {
			t.Fatal(err)
		}
	}
	files, err := os.ReadDir(dir)
	if err != nil || len(files) != 2 {
		t.Fatalf("files %v, %v", files, err)
	}
	if name := files[0].Name(); !strings.HasSuffix(name, "-omar@example.org.eml") {
		t.Errorf("file name %q", name)
	}
	raw, err := os.ReadFile(filepath.Join(dir, files[0].Name()))
	if err != nil {
		t.Fatal(err)
	}
	if _, body := parse(t, raw); body != "text" {
		t.Errorf("body %q", body)
	}
}
