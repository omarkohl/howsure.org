package main

import (
	"maps"
	"net/mail"
	"strings"
	"testing"
)

func lookupIn(env map[string]string) func(string) string {
	return func(name string) string { return env[name] }
}

var validEnv = map[string]string{
	"HOWSURE_BASE_URL":  "https://howsure.example",
	"HOWSURE_MAIL_FROM": "HowSure <hello@howsure.example>",
	"HOWSURE_SMTP_URL":  "smtps://user:p%40ss@mail.example:465",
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
	if password, _ := cfg.smtpURL.User.Password(); password != "p@ss" || cfg.smtpURL.Host != "mail.example:465" {
		t.Errorf("mail server: %v", cfg.smtpURL)
	}
}

func TestConfigAcceptsAllVariables(t *testing.T) {
	cfg, err := readConfig(lookupIn(map[string]string{
		"HOWSURE_ADDR":         "127.0.0.1:9000",
		"HOWSURE_APP_DIR":      "dist",
		"HOWSURE_BASE_URL":     "http://localhost:5173/",
		"HOWSURE_CONTACT":      "Ada Lovelace <ada@howsure.example>",
		"HOWSURE_DB":           "tmp/db",
		"HOWSURE_MAIL_DIR":     "tmp/mails",
		"HOWSURE_MAIL_FROM":    "hello@howsure.example",
		"HOWSURE_PROXY_HEADER": "X-Forwarded-For",
	}))
	if err != nil {
		t.Fatal(err)
	}
	want := config{
		addr: "127.0.0.1:9000", appDir: "dist", baseURL: "http://localhost:5173", db: "tmp/db",
		mailDir: "tmp/mails", mailFrom: cfg.mailFrom, contact: cfg.contact, proxyHeader: "X-Forwarded-For",
	}
	if cfg.contact == nil || cfg.contact.Name != "Ada Lovelace" || cfg.contact.Address != "ada@howsure.example" {
		t.Errorf("contact: %v", cfg.contact)
	}
	if cfg != want {
		t.Errorf("got %+v, want %+v", cfg, want)
	}
}

func TestConfigAcceptsSTARTTLS(t *testing.T) {
	env := maps.Clone(validEnv)
	env["HOWSURE_SMTP_URL"] = "smtp://user:secret@mail.example:587"
	if cfg, err := readConfig(lookupIn(env)); err != nil || cfg.smtpURL.Scheme != "smtp" {
		t.Errorf("got %v, %v", cfg.smtpURL, err)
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
		{"no mail target", map[string]string{"HOWSURE_SMTP_URL": ""}, "exactly one of HOWSURE_SMTP_URL and HOWSURE_MAIL_DIR"},
		{"two mail targets", map[string]string{"HOWSURE_MAIL_DIR": "mails"}, "exactly one of HOWSURE_SMTP_URL and HOWSURE_MAIL_DIR"},
		{"mail server with another scheme", map[string]string{"HOWSURE_SMTP_URL": "https://user:secret@mail.example:465"}, "HOWSURE_SMTP_URL"},
		{"mail server without a port", map[string]string{"HOWSURE_SMTP_URL": "smtps://user:secret@mail.example"}, "HOWSURE_SMTP_URL"},
		{"mail server that is no URL", map[string]string{"HOWSURE_SMTP_URL": "smtps://user:secret%@mail.example:465"}, "HOWSURE_SMTP_URL"},
		{"slash in the password", map[string]string{"HOWSURE_SMTP_URL": "smtps://user:12/34secret@mail.example:465"}, "HOWSURE_SMTP_URL"},
		{"question mark in the password", map[string]string{"HOWSURE_SMTP_URL": "smtps://user:12?34secret@mail.example:465"}, "HOWSURE_SMTP_URL"},
		{"number sign in the password", map[string]string{"HOWSURE_SMTP_URL": "smtps://user:12#34secret@mail.example:465"}, "HOWSURE_SMTP_URL"},
		{"no sender", map[string]string{"HOWSURE_MAIL_FROM": ""}, "HOWSURE_MAIL_FROM"},
		{"sender that is no address", map[string]string{"HOWSURE_MAIL_FROM": "HowSure"}, "HOWSURE_MAIL_FROM"},
		{"contact without a name", map[string]string{"HOWSURE_CONTACT": "ada@howsure.example"}, "HOWSURE_CONTACT"},
		{"contact without an address", map[string]string{"HOWSURE_CONTACT": "Ada"}, "HOWSURE_CONTACT"},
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
	for _, name := range []string{"HOWSURE_BASE_URL", "HOWSURE_SMTP_URL", "HOWSURE_MAIL_FROM"} {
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
