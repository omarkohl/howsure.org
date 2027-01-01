package main

import (
	"maps"
	"net/mail"
	"reflect"
	"strings"
	"testing"

	mailer "github.com/omarkohl/howsure.org/server/internal/mail"
)

func lookupIn(env map[string]string) func(string) string {
	return func(name string) string { return env[name] }
}

var validEnv = map[string]string{
	"HOWSURE_BASE_URL":      "https://howsure.example",
	"HOWSURE_MAIL_FROM":     "HowSure <hello@howsure.example>",
	"HOWSURE_SMTP_HOST":     "mail.example",
	"HOWSURE_SMTP_USER":     "user",
	"HOWSURE_SMTP_PASSWORD": "secret/%40#?",
}

func TestConfigDefaults(t *testing.T) {
	cfg, err := readConfig(lookupIn(validEnv))
	if err != nil {
		t.Fatal(err)
	}
	if cfg.addr != ":8080" || cfg.db != "/data/db" || cfg.appDir != "/app" || cfg.proxyHeader != "" {
		t.Errorf("defaults: %+v", cfg)
	}
	if cfg.baseURL != "https://howsure.example" || cfg.mailFrom.Address != "hello@howsure.example" {
		t.Errorf("values: %+v", cfg)
	}
	want := mailer.Server{Host: "mail.example", Port: 587, Security: mailer.STARTTLS, User: "user", Password: "secret/%40#?"}
	if *cfg.smtp != want {
		t.Errorf("mail server: %+v", *cfg.smtp)
	}
}

func TestConfigAcceptsAllVariables(t *testing.T) {
	cfg, err := readConfig(lookupIn(map[string]string{
		"HOWSURE_ADMINS":       "Ada@howsure.example, bob@howsure.example,",
		"HOWSURE_ADDR":         "127.0.0.1:9000",
		"HOWSURE_APP_DIR":      "dist",
		"HOWSURE_BASE_URL":     "http://localhost:5173/",
		"HOWSURE_CONTACT":      "Ada Lovelace <ada@howsure.example>",
		"HOWSURE_DB":           "tmp/db",
		"HOWSURE_MAIL_DIR":     "tmp/mails",
		"HOWSURE_MAIL_FROM":    "hello@howsure.example",
		"HOWSURE_PROXY_HEADER": "X-Forwarded-For",

		"HOWSURE_GOATCOUNTER_SITE": "friends",
	}))
	if err != nil {
		t.Fatal(err)
	}
	want := config{
		addr: "127.0.0.1:9000", appDir: "dist", baseURL: "http://localhost:5173", db: "tmp/db",
		mailDir: "tmp/mails", mailFrom: cfg.mailFrom, contact: cfg.contact, proxyHeader: "X-Forwarded-For",
		admins:      []string{"ada@howsure.example", "bob@howsure.example"},
		goatcounter: "friends",
	}
	if cfg.contact == nil || cfg.contact.Name != "Ada Lovelace" || cfg.contact.Address != "ada@howsure.example" {
		t.Errorf("contact: %v", cfg.contact)
	}
	if !reflect.DeepEqual(cfg, want) {
		t.Errorf("got %+v, want %+v", cfg, want)
	}
}

func TestConfigOfTheMailServer(t *testing.T) {
	for _, tt := range []struct {
		security, port, host string
		want                 string
	}{
		{"", "", "mail.example", "mail.example:587"},
		{"starttls", "", "mail.example", "mail.example:587"},
		{"tls", "", "mail.example", "mail.example:465"},
		{"none", "", "localhost", "localhost:25"},
		{"none", "2525", "mail_relay", "mail_relay:2525"},
		{"none", "", "::1", "[::1]:25"},
	} {
		env := maps.Clone(validEnv)
		env["HOWSURE_SMTP_HOST"], env["HOWSURE_SMTP_PORT"], env["HOWSURE_SMTP_SECURITY"] = tt.host, tt.port, tt.security
		if tt.security == "none" {
			delete(env, "HOWSURE_SMTP_USER")
			delete(env, "HOWSURE_SMTP_PASSWORD")
		}
		cfg, err := readConfig(lookupIn(env))
		if err != nil {
			t.Errorf("%+v: %v", tt, err)
		} else if cfg.smtp.Address() != tt.want || tt.security != "" && string(cfg.smtp.Security) != tt.security {
			t.Errorf("%+v: got %s, %s", tt, cfg.smtp.Address(), cfg.smtp.Security)
		}
	}
}

func TestConfigRefuses(t *testing.T) {
	tests := []struct {
		name   string
		change map[string]string
		want   string
	}{
		{"address without a port", map[string]string{"HOWSURE_ADDR": "localhost"}, "HOWSURE_ADDR"},
		{"no base URL", map[string]string{"HOWSURE_BASE_URL": ""}, "HOWSURE_BASE_URL"},
		{"base URL without a scheme", map[string]string{"HOWSURE_BASE_URL": "howsure.example"}, "HOWSURE_BASE_URL"},
		{"base URL with another scheme", map[string]string{"HOWSURE_BASE_URL": "ftp://howsure.example"}, "HOWSURE_BASE_URL"},
		{"base URL with a path", map[string]string{"HOWSURE_BASE_URL": "https://howsure.example/app"}, "HOWSURE_BASE_URL"},
		{"base URL with a query", map[string]string{"HOWSURE_BASE_URL": "https://howsure.example?a=b"}, "HOWSURE_BASE_URL"},
		{"base URL with an empty port", map[string]string{"HOWSURE_BASE_URL": "https://howsure.example:"}, "HOWSURE_BASE_URL"},
		{"base URL with a user", map[string]string{"HOWSURE_BASE_URL": "https://a:b@howsure.example"}, "HOWSURE_BASE_URL"},
		{"no mail target", map[string]string{"HOWSURE_SMTP_HOST": ""}, "exactly one of HOWSURE_SMTP_HOST and HOWSURE_MAIL_DIR"},
		{"two mail targets", map[string]string{"HOWSURE_MAIL_DIR": "mails"}, "exactly one of HOWSURE_SMTP_HOST and HOWSURE_MAIL_DIR"},
		{"setting of 1.0", map[string]string{"HOWSURE_SMTP_HOST": "", "HOWSURE_SMTP_URL": "smtps://user:secret@mail.example:465"}, "HOWSURE_SMTP_URL is no longer used"},
		{"mail server with a port", map[string]string{"HOWSURE_SMTP_HOST": "mail.example:465"}, "HOWSURE_SMTP_HOST"},
		{"mail server as a URL", map[string]string{"HOWSURE_SMTP_HOST": "smtps://user:secret@mail.example"}, "HOWSURE_SMTP_HOST"},
		{"port that is no number", map[string]string{"HOWSURE_SMTP_PORT": "smtp"}, "HOWSURE_SMTP_PORT"},
		{"port 0", map[string]string{"HOWSURE_SMTP_PORT": "0"}, "HOWSURE_SMTP_PORT"},
		{"port that is too high", map[string]string{"HOWSURE_SMTP_PORT": "65536"}, "HOWSURE_SMTP_PORT"},
		{"unknown security", map[string]string{"HOWSURE_SMTP_SECURITY": "ssl"}, "HOWSURE_SMTP_SECURITY"},
		{"login without encryption", map[string]string{"HOWSURE_SMTP_SECURITY": "none"}, "HOWSURE_SMTP_SECURITY=none"},
		{"user without a password", map[string]string{"HOWSURE_SMTP_PASSWORD": ""}, "HOWSURE_SMTP_PASSWORD"},
		{"password without a user", map[string]string{"HOWSURE_SMTP_USER": ""}, "HOWSURE_SMTP_USER"},
		{"no sender", map[string]string{"HOWSURE_MAIL_FROM": ""}, "HOWSURE_MAIL_FROM"},
		{"sender that is no address", map[string]string{"HOWSURE_MAIL_FROM": "HowSure"}, "HOWSURE_MAIL_FROM"},
		{"contact without a name", map[string]string{"HOWSURE_CONTACT": "ada@howsure.example"}, "HOWSURE_CONTACT"},
		{"contact without an address", map[string]string{"HOWSURE_CONTACT": "Ada"}, "HOWSURE_CONTACT"},
		{"address instead of a counter", map[string]string{"HOWSURE_GOATCOUNTER_SITE": "friends.goatcounter.com"}, "HOWSURE_GOATCOUNTER_SITE"},
		{"proxy header that is no header", map[string]string{"HOWSURE_PROXY_HEADER": "X-Real-IP: 1"}, "HOWSURE_PROXY_HEADER"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			env := maps.Clone(validEnv)
			maps.Copy(env, tt.change)
			_, err := readConfig(lookupIn(env))
			if err == nil || !strings.Contains(err.Error(), tt.want) {
				t.Fatalf("got %v, want an error about %s", err, tt.want)
			}
			if strings.Contains(err.Error(), "secret") {
				t.Errorf("the error shows the password: %v", err)
			}
		})
	}
}

func TestConfigReportsAllProblemsAtOnce(t *testing.T) {
	_, err := readConfig(lookupIn(nil))
	if err == nil {
		t.Fatal("accepted an empty configuration")
	}
	for _, name := range []string{"HOWSURE_BASE_URL", "HOWSURE_SMTP_HOST", "HOWSURE_MAIL_FROM"} {
		if !strings.Contains(err.Error(), name) {
			t.Errorf("no mention of %s in %q", name, err)
		}
	}
}

func TestConfigWarnsWithoutAContact(t *testing.T) {
	cfg, err := readConfig(lookupIn(validEnv))
	if err != nil {
		t.Fatal(err)
	}
	if warnings := strings.Join(cfg.warnings(), "\n"); !strings.Contains(warnings, "HOWSURE_CONTACT") {
		t.Errorf("got %q", warnings)
	}
}

func TestConfigWarnings(t *testing.T) {
	for _, tt := range []struct {
		baseURL, proxyHeader string
		want                 []string
	}{
		{"https://howsure.example", "X-Forwarded-For", nil},
		{"http://howsure.example", "X-Forwarded-For", []string{"HTTPS"}},
		{"https://howsure.example", "", []string{"HOWSURE_PROXY_HEADER"}},
		{"http://192.168.0.7:8080", "", []string{"HTTPS", "HOWSURE_PROXY_HEADER"}},
		// To try things out
		{"http://localhost:8080", "", nil},
		{"http://127.0.0.1:8080", "", nil},
		{"http://[::1]:8080", "", nil},
	} {
		warnings := config{baseURL: tt.baseURL, proxyHeader: tt.proxyHeader, contact: &mail.Address{}}.warnings()
		if len(warnings) != len(tt.want) {
			t.Errorf("%s: got %q, want %q", tt.baseURL, warnings, tt.want)
			continue
		}
		for i, want := range tt.want {
			if !strings.Contains(warnings[i], want) {
				t.Errorf("%s: got %q, want %q in it", tt.baseURL, warnings[i], want)
			}
		}
	}
}
