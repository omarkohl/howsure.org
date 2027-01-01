package main

import (
	"cmp"
	"errors"
	"net"
	"net/mail"
	"net/url"
	"regexp"
	"strconv"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	mailer "github.com/omarkohl/howsure.org/server/internal/mail"
)

type config struct {
	addr        string
	appDir      string
	baseURL     string // an origin, without a slash at the end
	db          string
	smtp        *mailer.Server // exactly one of smtp and mailDir is set
	mailDir     string
	mailFrom    *mail.Address
	contact     *mail.Address // nil if not set
	admins      []string      // normalized
	proxyHeader string
	goatcounter string // the name of the site at GoatCounter, if visits are counted
}

// readConfig reports all problems at once. Its errors do not repeat values: one is a password.
func readConfig(getenv func(string) string) (config, error) {
	cfg := config{
		addr:        listenAddress(getenv),
		appDir:      cmp.Or(getenv("HOWSURE_APP_DIR"), "/app"),
		db:          databasePath(getenv),
		mailDir:     getenv("HOWSURE_MAIL_DIR"),
		proxyHeader: getenv("HOWSURE_PROXY_HEADER"),
		goatcounter: getenv("HOWSURE_GOATCOUNTER_SITE"),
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
	host := getenv("HOWSURE_SMTP_HOST")
	switch {
	case getenv("HOWSURE_SMTP_URL") != "": // until 1.0
		refuse("HOWSURE_SMTP_URL is no longer used: set HOWSURE_SMTP_HOST, HOWSURE_SMTP_PORT, HOWSURE_SMTP_SECURITY, HOWSURE_SMTP_USER and HOWSURE_SMTP_PASSWORD instead")
	case (host == "") == (cfg.mailDir == ""):
		refuse("set exactly one of HOWSURE_SMTP_HOST and HOWSURE_MAIL_DIR")
	case host != "":
		cfg.smtp = readSMTP(host, getenv, refuse)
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
	for address := range strings.SplitSeq(getenv("HOWSURE_ADMINS"), ",") {
		if strings.TrimSpace(address) == "" {
			continue // also after the last comma
		}
		admin, ok := auth.NormalizeAddress(address)
		if !ok {
			refuse("HOWSURE_ADMINS must be email addresses without names, with commas between them: ada@howsure.example, bob@howsure.example")
			break
		}
		cfg.admins = append(cfg.admins, admin)
	}
	if !headerName.MatchString(cfg.proxyHeader) {
		refuse("HOWSURE_PROXY_HEADER must be the name of a header, like X-Forwarded-For")
	}
	if !counterName.MatchString(cfg.goatcounter) {
		refuse("HOWSURE_GOATCOUNTER_SITE must be the part before .goatcounter.com, like yoursite")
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

// It becomes part of an address, in the page and in its policy
var counterName = regexp.MustCompile(`^[A-Za-z0-9-]*$`)

var headerName = regexp.MustCompile(`^[A-Za-z0-9-]*$`)

func parseOrigin(raw string) (string, bool) {
	u, err := url.Parse(raw)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" ||
		strings.HasSuffix(u.Host, ":") || strings.Trim(u.Path, "/") != "" || u.RawQuery != "" || u.Fragment != "" || u.User != nil {
		return "", false
	}
	return u.Scheme + "://" + strings.ToLower(u.Host), true
}

// readSMTP takes user and password as they are, without any escaping.
func readSMTP(host string, getenv func(string) string, refuse func(string)) *mailer.Server {
	server := &mailer.Server{
		Host:     host,
		Security: mailer.Security(cmp.Or(getenv("HOWSURE_SMTP_SECURITY"), string(mailer.STARTTLS))),
		User:     getenv("HOWSURE_SMTP_USER"),
		Password: getenv("HOWSURE_SMTP_PASSWORD"),
	}
	if !hostName.MatchString(host) && net.ParseIP(host) == nil {
		refuse("HOWSURE_SMTP_HOST must be only the name or the IP address of the mail server, like mail.example")
	}
	server.Port = server.Security.Port()
	if server.Port == 0 {
		refuse("HOWSURE_SMTP_SECURITY must be starttls, tls or none")
	}
	if port := getenv("HOWSURE_SMTP_PORT"); port != "" {
		number, err := strconv.ParseUint(port, 10, 16)
		if err != nil || number == 0 {
			refuse("HOWSURE_SMTP_PORT must be a number from 1 to 65535")
		}
		server.Port = int(number)
	}
	switch {
	case server.Security == mailer.None && (server.User != "" || server.Password != ""):
		refuse("HOWSURE_SMTP_USER and HOWSURE_SMTP_PASSWORD are not possible with HOWSURE_SMTP_SECURITY=none: others in the network could read them")
	case (server.User == "") != (server.Password == ""):
		refuse("set both HOWSURE_SMTP_USER and HOWSURE_SMTP_PASSWORD, or none of them")
	}
	return server
}

var hostName = regexp.MustCompile(`^[A-Za-z0-9._-]+$`)
