package main

import (
	"cmp"
	"errors"
	"net"
	"net/mail"
	"net/url"
	"regexp"
	"strings"
)

type config struct {
	addr        string
	appDir      string
	baseURL     string // an origin, without a slash at the end
	db          string
	smtpURL     *url.URL // exactly one of smtpURL and mailDir is set
	mailDir     string
	mailFrom    *mail.Address
	contact     *mail.Address // nil if not set
	proxyHeader string
}

// readConfig reports all problems at once. Its errors do not repeat values: one is a password.
func readConfig(getenv func(string) string) (config, error) {
	cfg := config{
		addr:        listenAddress(getenv),
		appDir:      cmp.Or(getenv("HOWSURE_APP_DIR"), "/app"),
		db:          databasePath(getenv),
		mailDir:     getenv("HOWSURE_MAIL_DIR"),
		proxyHeader: getenv("HOWSURE_PROXY_HEADER"),
	}
	var problems []error
	refuse := func(problem string) { problems = append(problems, errors.New(problem)) }

	if _, _, err := net.SplitHostPort(cfg.addr); err != nil {
		refuse("HOWSURE_ADDR must be host:port or :port")
	}
	var ok bool
	if cfg.baseURL, ok = parseOrigin(getenv("HOWSURE_BASE_URL")); !ok {
		refuse("HOWSURE_BASE_URL must be the public address of the site, like https://howsure.example, without a path")
	}
	smtp := getenv("HOWSURE_SMTP_URL")
	if (smtp == "") == (cfg.mailDir == "") {
		refuse("set exactly one of HOWSURE_SMTP_URL and HOWSURE_MAIL_DIR")
	}
	if smtp != "" {
		if cfg.smtpURL, ok = parseSMTP(smtp); !ok {
			refuse("HOWSURE_SMTP_URL must look like smtps://user:password@host:465 or smtp://user:password@host:587 (with STARTTLS); write special characters in the password as %XX")
		}
	}
	var err error
	if cfg.mailFrom, err = mail.ParseAddress(getenv("HOWSURE_MAIL_FROM")); err != nil {
		refuse("HOWSURE_MAIL_FROM must be an email address, with or without a name: HowSure <hello@howsure.example>")
	}
	if contact := getenv("HOWSURE_CONTACT"); contact != "" {
		if cfg.contact, err = mail.ParseAddress(contact); err != nil || cfg.contact.Name == "" {
			refuse("HOWSURE_CONTACT must be a name with an email address: Ada Lovelace <ada@howsure.example>")
		}
	}
	if !headerName.MatchString(cfg.proxyHeader) {
		refuse("HOWSURE_PROXY_HEADER must be the name of a header, like X-Forwarded-For")
	}
	return cfg, errors.Join(problems...)
}

// warnings are about what works, but is hardly meant for a site that others can reach.
func (c config) warnings() []string {
	u, err := url.Parse(c.baseURL)
	if err != nil {
		return nil // checked before
	}
	if ip := net.ParseIP(u.Hostname()); u.Hostname() == "localhost" || ip != nil && ip.IsLoopback() {
		return nil
	}
	var warnings []string
	if u.Scheme == "http" {
		warnings = append(warnings, "HOWSURE_BASE_URL is without HTTPS: others in the network can read everything and take over sessions")
	}
	if c.contact == nil {
		warnings = append(warnings, "HOWSURE_CONTACT is not set: visitors do not learn who runs this site")
	}
	if c.proxyHeader == "" {
		warnings = append(warnings, "HOWSURE_PROXY_HEADER is not set: all visitors together share the limit of login mails for one")
	}
	return warnings
}

func listenAddress(getenv func(string) string) string {
	return cmp.Or(getenv("HOWSURE_ADDR"), ":8080")
}

func databasePath(getenv func(string) string) string {
	return cmp.Or(getenv("HOWSURE_DB"), "/data/db")
}

var headerName = regexp.MustCompile(`^[A-Za-z0-9-]*$`)

func parseOrigin(raw string) (string, bool) {
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" ||
		strings.HasSuffix(u.Host, ":") || strings.Trim(u.Path, "/") != "" || u.RawQuery != "" || u.Fragment != "" || u.User != nil {
		return "", false
	}
	return u.Scheme + "://" + strings.ToLower(u.Host), true
}

// parseSMTP refuses anything after the port: it is the rest of a password with a / ? or # in it.
func parseSMTP(raw string) (*url.URL, bool) {
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "smtps" && u.Scheme != "smtp") || u.Hostname() == "" || u.Port() == "" ||
		u.Path != "" || u.RawQuery != "" || u.Fragment != "" {
		return nil, false
	}
	return u, true
}
