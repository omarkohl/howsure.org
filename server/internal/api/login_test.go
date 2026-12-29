package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"strings"
	"sync"
	"testing"
	"time"
)

// ask requests a login mail and returns the id of the confirmation.
func (b *browser) ask(address string) string {
	b.t.Helper()
	body, _ := json.Marshal(map[string]string{"email": address})
	res := b.send("POST", "/api/login", string(body))
	var started mailSent
	if err := json.Unmarshal([]byte(res.body), &started); err != nil || res.status != 200 || started.Confirmation == "" {
		b.t.Fatalf("login of %s: %d %s", address, res.status, res.body)
	}
	return started.Confirmation
}

func (b *browser) enterCode(id, code string) response {
	b.t.Helper()
	return b.send("POST", "/api/login/confirm", fmt.Sprintf(`{"confirmation":%q,"code":%q}`, id, code))
}

func (b *browser) openLink(token string) response {
	b.t.Helper()
	return b.send("POST", "/api/login/confirm", fmt.Sprintf(`{"token":%q}`, token))
}

func (b *browser) logIn(address string) {
	b.t.Helper()
	id := b.ask(address)
	code, _ := b.lastMail(address)
	if res := b.enterCode(id, code); res.status != 200 {
		b.t.Fatalf("login of %s: %d %s", address, res.status, res.body)
	}
}

func (b *browser) cookie() string {
	b.t.Helper()
	u, err := url.Parse(b.url)
	if err != nil {
		b.t.Fatal(err)
	}
	for _, c := range b.client.Jar.Cookies(u) {
		return c.Value
	}
	return ""
}

func wrong(code string) string {
	if code == "000000" {
		return "000001"
	}
	return "000000"
}

func TestLogin(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	b.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")

	id := b.ask("Omar@Example.org ")
	code, _ := s.lastMail("omar@example.org")
	entered := b.enterCode(id, code)
	me := func(username string) string {
		return fmt.Sprintf(`{"key":%q,"username":%s,"displayName":null,"email":"omar@example.org","remindResult":true,"mailInvitation":true,"mailResult":true,"language":null,"stakes":null,"amount":null,"shortcuts":false,"startsWithTable":false,"dateFormat":"auto","admin":false}`, b.key(), username)
	}
	entered.want(t, 200, me("null"))
	b.send("GET", "/api/me", "").want(t, 200, me("null"))

	b.send("PATCH", "/api/me", `{"username":"omar"}`).want(t, 200, me(`"omar"`))

	// Another device, with the link
	phone := s.browser()
	phone.ask("omar@example.org")
	_, token := s.lastMail("omar@example.org")
	phone.openLink(token).want(t, 200, me(`"omar"`))
	b.send("GET", "/api/me", "").want(t, 200, me(`"omar"`))
}

func TestTheLinkInTheMailIsPublic(t *testing.T) {
	s := newSite(t, func(c *Config) { c.BaseURL = "https://howsure.example" })
	s.browser().ask("omar@example.org")
	if link := linkInMail.FindStringSubmatch(s.mails[0].Body); link[1] != "https://howsure.example" {
		t.Errorf("link to %s", link[1])
	}
}

func TestEachLoginHasANewSession(t *testing.T) {
	b := newSite(t).browser()
	b.logIn("omar@example.org")
	first := b.cookie()
	b.logIn("omar@example.org")
	if second := b.cookie(); first == "" || second == "" || first == second {
		t.Errorf("sessions %q and %q", first, second)
	}
}

// Nobody may find out who has an account.
func TestTheAnswerDoesNotShowWhetherThereIsAnAccount(t *testing.T) {
	s := newSite(t)
	s.browser().logIn("known@example.org")
	s.mails = nil
	b := s.browser()
	var bodies, texts []string
	for _, address := range []string{"known@example.org", "other@example.org"} {
		res := b.send("POST", "/api/login", `{"email":"`+address+`"}`)
		code, token := s.lastMail(address)
		var started mailSent
		if err := json.Unmarshal([]byte(res.body), &started); err != nil {
			t.Fatal(err)
		}
		bodies = append(bodies, fmt.Sprint(res.status, strings.ReplaceAll(res.body, started.Confirmation, "ID")))
		m := s.mails[len(s.mails)-1]
		texts = append(texts, strings.NewReplacer(code, "CODE", token, "TOKEN").Replace(m.Subject+m.Body))
	}
	if bodies[0] != bodies[1] {
		t.Errorf("answers %s and %s", bodies[0], bodies[1])
	}
	if texts[0] != texts[1] {
		t.Errorf("mails %s and %s", texts[0], texts[1])
	}
}

func TestCodeBelongsToItsConfirmation(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	first := b.ask("omar@example.org")
	firstCode, _ := s.lastMail("omar@example.org")
	second := b.ask("omar@example.org")
	secondCode, _ := s.lastMail("omar@example.org")
	if firstCode == secondCode {
		t.Skip("the same code twice, once in a million")
	}
	b.enterCode(second, firstCode).wantError(t, 400, "wrong_code")
	b.enterCode("", firstCode).wantError(t, 410, "confirmation_over")
	b.enterCode("UNKNOWN", firstCode).wantError(t, 410, "confirmation_over")
	if res := b.enterCode(first, firstCode); res.status != 200 {
		t.Errorf("right code: %d %s", res.status, res.body)
	}
}

func TestCodeWorksOnlyFiveTimes(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	id := b.ask("omar@example.org")
	code, token := s.lastMail("omar@example.org")
	for _, want := range []string{"4 more tries", "3 more tries", "2 more tries", "one more try", "last try"} {
		res := b.enterCode(id, wrong(code))
		res.wantError(t, 400, "wrong_code")
		if !strings.Contains(res.body, want) {
			t.Errorf("%s does not say %q", res.body, want)
		}
	}
	b.enterCode(id, code).wantError(t, 410, "confirmation_over")
	// The link cannot be guessed, so others cannot spoil it by trying codes
	if res := b.openLink(token); res.status != 200 {
		t.Errorf("link: %d %s", res.status, res.body)
	}
}

func parallel(n int, f func()) {
	var wg sync.WaitGroup
	for range n {
		wg.Go(f)
	}
	wg.Wait()
}

func TestParallelGuessesCountToo(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	id := b.ask("omar@example.org")
	code, _ := s.lastMail("omar@example.org")
	var mu sync.Mutex
	seen := map[string]int{}
	parallel(30, func() {
		res := b.enterCode(id, wrong(code))
		mu.Lock()
		defer mu.Unlock()
		seen[res.code()]++
	})
	if seen["wrong_code"] != 5 || seen["confirmation_over"] != 25 {
		t.Errorf("answers %v", seen)
	}
}

func TestParallelLoginsWorkOnce(t *testing.T) {
	s := newSite(t)
	id := s.browser().ask("omar@example.org")
	code, token := s.lastMail("omar@example.org")
	var mu sync.Mutex
	logins := 0
	count := func(res response) {
		mu.Lock()
		defer mu.Unlock()
		if res.status == 200 {
			logins++
		}
	}
	parallel(10, func() {
		count(s.browser().enterCode(id, code))
		count(s.browser().openLink(token))
	})
	if logins != 1 {
		t.Errorf("%d logins with one mail", logins)
	}
}

func TestUsedOrOldMailsAreDead(t *testing.T) {
	for name, end := range map[string]func(b *browser, id, code, token string){
		"code used": func(b *browser, id, code, _ string) { b.enterCode(id, code) },
		"link used": func(b *browser, _, _, token string) { b.openLink(token) },
		"too old":   func(b *browser, _, _, _ string) { b.wait(15 * time.Minute) },
	} {
		t.Run(name, func(t *testing.T) {
			s := newSite(t)
			b := s.browser()
			id := b.ask("omar@example.org")
			code, token := s.lastMail("omar@example.org")
			end(b, id, code, token)
			other := s.browser()
			other.enterCode(id, code).wantError(t, 410, "confirmation_over")
			other.openLink(token).wantError(t, 410, "confirmation_over")
			other.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
		})
	}
	t.Run("almost too old", func(t *testing.T) {
		s := newSite(t)
		b := s.browser()
		b.ask("omar@example.org")
		_, token := s.lastMail("omar@example.org")
		s.wait(15*time.Minute - time.Second)
		if res := b.openLink(token); res.status != 200 {
			t.Errorf("%d %s", res.status, res.body)
		}
	})
}

// Somebody could send a link into their own account. So the page of the link says whose it is.
func TestALinkSaysWhoseItIs(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	b.ask("omar@example.org")
	_, token := s.lastMail("omar@example.org")
	lookUp := func() response { return b.send("POST", "/api/login/lookup", fmt.Sprintf(`{"token":%q}`, token)) }
	for range 2 {
		lookUp().want(t, 200, `{"email":"omar@example.org"}`)
	}
	if b.cookie() != "" {
		t.Error("looking logs in")
	}
	dead := b.openLink("UNKNOWN")
	b.send("POST", "/api/login/lookup", `{"token":"UNKNOWN"}`).want(t, 410, dead.body)
	if res := b.openLink(token); res.status != 200 {
		t.Errorf("the link was used up: %d %s", res.status, res.body)
	}
	lookUp().want(t, 410, dead.body)

	b.ask("omar@example.org")
	_, token = s.lastMail("omar@example.org")
	s.wait(15 * time.Minute)
	lookUp().want(t, 410, dead.body)
}

func TestLoginTakesEitherTheCodeOrTheLink(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	id := b.ask("omar@example.org")
	code, token := s.lastMail("omar@example.org")
	for _, body := range []string{
		`{}`,
		fmt.Sprintf(`{"confirmation":%q}`, id),
		fmt.Sprintf(`{"code":%q}`, code),
		fmt.Sprintf(`{"token":%q,"code":%q}`, token, code),
		fmt.Sprintf(`{"token":%q,"confirmation":%q,"code":%q}`, token, id, code),
	} {
		b.send("POST", "/api/login/confirm", body).wantError(t, 400, "invalid_request")
	}
	if res := b.enterCode(id, code); res.status != 200 {
		t.Errorf("%d %s", res.status, res.body)
	}
}

func TestTheDatabaseHoldsOnlyHashes(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	id := b.ask("omar@example.org")
	code, token := s.lastMail("omar@example.org")
	b.enterCode(id, code)
	if err := s.store.Close(); err != nil { // moves everything into the one file
		t.Fatal(err)
	}
	data, err := os.ReadFile(s.db)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Contains(data, []byte("omar@example.org")) {
		t.Fatal("this test does not see the data")
	}
	for name, secret := range map[string]string{"code": code, "token": token, "session": b.cookie()} {
		if secret == "" || bytes.Contains(data, []byte(secret)) {
			t.Errorf("the %s %q is in the database", name, secret)
		}
	}
}

func TestCookie(t *testing.T) {
	const days90 = "Max-Age=7776000"
	for _, tt := range []struct{ base, name, flags string }{
		{"https://howsure.example", "__Host-howsure", "; Path=/; " + days90 + "; HttpOnly; Secure; SameSite=Lax"},
		{"http://localhost:5173", "howsure", "; Path=/; " + days90 + "; HttpOnly; SameSite=Lax"},
	} {
		s := newSite(t, func(c *Config) { c.BaseURL = tt.base })
		b := s.browser()
		b.ask("omar@example.org")
		_, token := s.lastMail("omar@example.org")
		got := b.openLink(token).header.Get("Set-Cookie")
		name, rest, _ := strings.Cut(got, "=")
		value, _, _ := strings.Cut(rest, ";")
		if name != tt.name || len(value) < 26 || rest != value+tt.flags {
			t.Errorf("%s: %s", tt.base, got)
		}
	}
}

func TestSessionEndsWithoutVisits(t *testing.T) {
	const day = 24 * time.Hour
	s := newSite(t)
	b := s.browser()
	b.logIn("omar@example.org")
	if res := b.send("GET", "/api/me", ""); res.header.Get("Set-Cookie") != "" {
		t.Error("a second visit within the hour is not worth writing down")
	}
	// Each visit starts the 90 days again, in the browser too
	for range 3 {
		s.wait(89 * day)
		res := b.send("GET", "/api/me", "")
		if res.status != 200 || !strings.Contains(res.header.Get("Set-Cookie"), "Max-Age=7776000") {
			t.Fatalf("after 89 days: %d %s, cookie %q", res.status, res.body, res.header.Get("Set-Cookie"))
		}
	}
	s.wait(90 * day)
	b.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
}

func TestLogout(t *testing.T) {
	s := newSite(t)
	phone, laptop, tablet, other := s.browser(), s.browser(), s.browser(), s.browser()
	for _, b := range []*browser{phone, laptop, tablet} {
		b.logIn("omar@example.org")
	}
	other.logIn("bo@example.org")
	session := phone.cookie()

	if res := phone.send("POST", "/api/logout", `{}`); res.status != 204 {
		t.Errorf("logout: %d %s", res.status, res.body)
	}
	if phone.cookie() != "" {
		t.Error("the browser still has the cookie")
	}
	thief := s.browser()
	thief.send("GET", "/api/me", "", "Cookie", "howsure="+session).wantError(t, 401, "not_logged_in")
	if res := laptop.send("GET", "/api/me", ""); res.status != 200 {
		t.Errorf("other device: %d", res.status)
	}

	if res := laptop.send("POST", "/api/logout", `{"all":true}`); res.status != 204 {
		t.Errorf("logout everywhere: %d %s", res.status, res.body)
	}
	tablet.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
	if res := other.send("GET", "/api/me", ""); res.status != 200 {
		t.Errorf("other user: %d", res.status)
	}
	laptop.send("POST", "/api/logout", `{"all":true}`).wantError(t, 401, "not_logged_in")
	if res := laptop.send("POST", "/api/logout", `{}`); res.status != 204 {
		t.Errorf("logout without a session: %d %s", res.status, res.body)
	}
}

func TestMailsPerAddress(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	for range 3 {
		b.ask("omar@example.org")
	}
	b.send("POST", "/api/login", `{"email":"OMAR@example.org"}`).wantError(t, 429, "too_many_mails")
	b.ask("bo@example.org")
	if len(s.mails) != 4 {
		t.Errorf("%d mails, want 4", len(s.mails))
	}
	s.wait(time.Hour)
	b.ask("omar@example.org")
}

// The clock of a server can be wrong for a while.
func TestMailsFromTheFutureDoNotCount(t *testing.T) {
	s := newSite(t, func(c *Config) { c.ProxyHeader = "X-Real-IP" })
	b := s.browser()
	send := func(i int, to string) response {
		return b.send("POST", "/api/login", fmt.Sprintf(`{"email":"%s@example.org"}`, to),
			"X-Real-IP", fmt.Sprintf("192.0.2.%d", i/20))
	}
	s.wait(1000 * time.Hour)
	for i := range 500 {
		if res := send(i, fmt.Sprintf("user%d", i/3)); res.status != 200 {
			t.Fatalf("mail %d: %d %s", i, res.status, res.body)
		}
	}
	s.wait(-1000 * time.Hour)
	if res := send(1000, "user0"); res.status != 200 {
		t.Errorf("after the clock was right again: %d %s", res.status, res.body)
	}
}

func TestMailsPerClient(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	for i := range 20 {
		b.ask(fmt.Sprintf("user%d@example.org", i))
	}
	// Without the setting, the header is only something that the client says
	b.send("POST", "/api/login", `{"email":"x@example.org"}`, "X-Forwarded-For", "192.0.2.7").
		wantError(t, 429, "too_many_mails")
	s.wait(time.Hour)
	b.ask("x@example.org")
}

func TestMailsPerClientAndDay(t *testing.T) {
	s := newSite(t, func(c *Config) { c.ProxyHeader = "X-Real-IP" })
	b := s.browser()
	send := func(i int, client string) response {
		return b.send("POST", "/api/login", fmt.Sprintf(`{"email":"user%d@example.org"}`, i), "X-Real-IP", client)
	}
	for i := range 50 {
		if res := send(i, "192.0.2.7"); res.status != 200 {
			t.Fatalf("mail %d: %d %s", i, res.status, res.body)
		}
		s.wait(5 * time.Minute) // 12 an hour
	}
	send(50, "192.0.2.7").wantError(t, 429, "too_many_mails")
	if res := send(51, "192.0.2.8"); res.status != 200 {
		t.Errorf("another client: %d %s", res.status, res.body)
	}
	s.wait(20 * time.Hour)
	if res := send(52, "192.0.2.7"); res.status != 200 {
		t.Errorf("a day after the first ones: %d %s", res.status, res.body)
	}
}

func TestMailsPerDay(t *testing.T) {
	s := newSite(t, func(c *Config) { c.ProxyHeader = "X-Real-IP" })
	b := s.browser()
	send := func(i int) response {
		return b.send("POST", "/api/login", fmt.Sprintf(`{"email":"user%d@example.org"}`, i),
			"X-Real-IP", fmt.Sprintf("192.0.2.%d", i/20))
	}
	for i := range 500 {
		if res := send(i); res.status != 200 {
			t.Fatalf("mail %d: %d %s", i, res.status, res.body)
		}
	}
	res := send(500)
	res.wantError(t, 429, "too_many_mails")
	if !strings.Contains(res.body, "today") {
		t.Errorf("message %s", res.body)
	}
	s.wait(24 * time.Hour)
	if res := send(501); res.status != 200 {
		t.Errorf("a day later: %d %s", res.status, res.body)
	}
}

func TestClientBehindAProxy(t *testing.T) {
	a := &API{Config: Config{ProxyHeader: "X-Forwarded-For"}}
	tests := []struct {
		name   string
		header []string
		client string
	}{
		{"one address", []string{"192.0.2.7"}, "192.0.2.7"},
		{"the proxy appends to what the client sent", []string{"10.0.0.1, 192.0.2.7"}, "192.0.2.7"},
		{"the proxy appends a header", []string{"10.0.0.1", "192.0.2.7"}, "192.0.2.7"},
		{"with a port", []string{"192.0.2.7:4711"}, "192.0.2.7"},
		{"IPv6: the network", []string{"2001:db8:1:2:3:4:5:6"}, "2001:db8:1:2::/64"},
		{"IPv6 with a port", []string{"[2001:db8:1:2:3:4:5:6]:4711"}, "2001:db8:1:2::/64"},
		{"IPv4 in IPv6", []string{"::ffff:192.0.2.7"}, "192.0.2.7"},
		{"no header: the proxy itself", nil, "198.51.100.1"},
		{"empty header", []string{""}, "198.51.100.1"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := &http.Request{RemoteAddr: "198.51.100.1:1234", Header: http.Header{"X-Forwarded-For": tt.header}}
			if got := a.client(r); got != tt.client {
				t.Errorf("got %s, want %s", got, tt.client)
			}
		})
	}
}

func TestInvalidAddresses(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	for _, address := range []string{
		"", "omar", "omar@", "@example.org",
		"Omar <omar@example.org>",
		"omar@example.org, bo@example.org",
		"omar@example.org\r\nBcc: bo@example.org",
		"omar@example.org\nBcc: bo@example.org",
		"\"omar\r\nBcc: bo@example.org\"@example.org",
		"omar@example.org\x00",
		"grüße@example.org",
		strings.Repeat("a", 250) + "@example.org",
	} {
		body, _ := json.Marshal(map[string]string{"email": address})
		b.send("POST", "/api/login", string(body)).wantError(t, 400, "invalid_address")
	}
	if len(s.mails) != 0 {
		t.Errorf("mails %v", s.mails)
	}
}

func TestMailThatCannotBeSent(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	s.mailError = errNoServer
	for range 4 {
		b.send("POST", "/api/login", `{"email":"omar@example.org"}`).wantError(t, 503, "mail_failed")
	}
	s.mailError = nil
	b.ask("omar@example.org") // the failed ones did not count for the address
}

// Its code has to work if it is in the mailbox.
func TestAMailThatMayHaveArrived(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	s.maybeSent = true
	b.logIn("omar@example.org")
	if b.me().Email != "omar@example.org" {
		t.Error("not logged in")
	}
}

func TestUsername(t *testing.T) {
	s := newSite(t)
	b := s.browser()
	b.send("PATCH", "/api/me", `{"username":"omar"}`).wantError(t, 401, "not_logged_in")
	b.logIn("omar@example.org")
	for _, name := range []string{"", "ab", strings.Repeat("a", 21), "Omar", "o mar", "ömar", "omar\n", "a.b"} {
		body, _ := json.Marshal(map[string]string{"username": name})
		b.send("PATCH", "/api/me", string(body)).wantError(t, 400, "invalid_username")
	}
	if res := b.send("PATCH", "/api/me", `{"username":"o_m-4r"}`); res.status != 200 {
		t.Errorf("%d %s", res.status, res.body)
	}
	if res := b.send("PATCH", "/api/me", `{"username":"o_m-4r"}`); res.status != 200 {
		t.Errorf("the same name again: %d %s", res.status, res.body)
	}

	bo := s.browser()
	bo.logIn("bo@example.org")
	bo.send("PATCH", "/api/me", `{"username":"o_m-4r"}`).wantError(t, 409, "username_taken")
	bo.send("PATCH", "/api/me", `{"username":"bo_"}`).want(t, 200, fmt.Sprintf(`{"key":%q,"username":"bo_","displayName":null,"email":"bo@example.org","remindResult":true,"mailInvitation":true,"mailResult":true,"language":null,"stakes":null,"amount":null,"shortcuts":false,"startsWithTable":false,"dateFormat":"auto","admin":false}`, bo.key()))

	// The name can be changed
	b.send("PATCH", "/api/me", `{"username":"bo_"}`).wantError(t, 409, "username_taken")
	b.send("PATCH", "/api/me", `{"username":"O"}`).wantError(t, 400, "invalid_username")
	b.send("PATCH", "/api/me", `{"username":"other"}`).want(t, 200, fmt.Sprintf(`{"key":%q,"username":"other","displayName":null,"email":"omar@example.org","remindResult":true,"mailInvitation":true,"mailResult":true,"language":null,"stakes":null,"amount":null,"shortcuts":false,"startsWithTable":false,"dateFormat":"auto","admin":false}`, b.key()))
	if name := b.me().Username; name == nil || *name != "other" {
		t.Errorf("not changed: %v", name)
	}
}

// Friends still know the old name: whoever took it over could deceive them.
func TestNobodyTakesAChangedName(t *testing.T) {
	s := newSite(t)
	omar, devi, bob := s.user("omar"), s.user("devi"), s.user("bob")
	rename := func(b *browser, name string) response {
		return b.send("PATCH", "/api/me", fmt.Sprintf(`{"username":%q}`, name))
	}
	kept := func(want string) {
		t.Helper()
		if n := s.query(`SELECT count(*) FROM former_usernames`)[0]; n != want {
			t.Errorf("%s names are kept, want %s", n, want)
		}
	}
	// Nothing of this gives a name away
	rename(devi, "devi").ok(t)
	devi.send("PATCH", "/api/me", `{"username":"devi","displayName":"Devi"}`).ok(t)
	rename(devi, "bob").wantError(t, 409, "username_taken")
	rename(devi, "D").wantError(t, 400, "invalid_username")
	devi.send("PATCH", "/api/me", `{"username":"devi-2","displayName":" "}`).wantError(t, 400, "invalid_display_name")
	kept("0")

	rename(devi, "devi-2").ok(t)
	rename(devi, "devi-2").ok(t) // the first answer got lost
	kept("1")
	for _, b := range []*browser{bob, devi} {
		rename(b, "devi").wantError(t, 409, "username_taken")
	}
	if *devi.me().Username != "devi-2" {
		t.Error("the name is another one")
	}

	// Whoever still has the old name in mind, or in a page that is open, reaches nobody
	omar.send("POST", "/api/claims/"+omar.create(rain).ID+"/rounds", roundWith("", byName("devi"), byLink("Eve"))).
		wantInvalid(t, "Nobody has the username devi.")
	if n := len(devi.tasks().Invitations) + len(bob.tasks().Invitations); n != 0 {
		t.Errorf("%d invitations", n)
	}
	omar.send("PUT", "/api/blocks/devi", "").wantError(t, 404, "not_found")
	blocked := `{"people":[{"name":"devi-2","username":"devi-2"}]}`
	omar.send("PUT", "/api/blocks/devi-2", "").want(t, 200, blocked)
	omar.send("DELETE", "/api/blocks/devi", "").want(t, 200, blocked)

	// It stays so after the account is gone
	devi.deleteAccount("devi")
	kept("2")
	rename(bob, "devi").wantError(t, 409, "username_taken")
}

func TestNobodyUsesUpManyNames(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	rename := func(b *browser, name string) response {
		return b.send("PATCH", "/api/me", fmt.Sprintf(`{"username":%q}`, name))
	}
	for i := range 3 {
		rename(omar, "devi").wantError(t, 409, "username_taken") // does not count
		for range 2 {
			rename(omar, fmt.Sprintf("omar-%d", i)).ok(t)
		}
	}
	rename(omar, "omar-3").wantError(t, 429, "too_many_names")
	omar.send("PATCH", "/api/me", `{"username":"omar-2","displayName":"Omar"}`).ok(t)
	rename(devi, "devi-2").ok(t)
	if n := s.query(`SELECT count(*) FROM former_usernames`)[0]; n != "4" {
		t.Errorf("%s names are kept", n)
	}
	s.wait(24 * time.Hour)
	rename(omar, "omar-3").ok(t)
}

func TestDisplayName(t *testing.T) {
	s := newSite(t)
	omar, bob := s.user("omar"), s.user("bob778")
	name := func(b *browser) string {
		if n := b.me().DisplayName; n != nil {
			return *n
		}
		return ""
	}
	set := func(b *browser, name string) response {
		body, _ := json.Marshal(map[string]string{"displayName": name})
		return b.send("PATCH", "/api/me", string(body))
	}
	// Several people can be called Bob
	for _, b := range []*browser{omar, bob} {
		if res := set(b, "  Bob \u200b\n  Müller "); res.status != 200 || name(b) != "Bob Müller" {
			t.Errorf("%d %s: %q", res.status, res.body, name(b))
		}
	}
	for _, bad := range []string{strings.Repeat("ü", 51), " ", "\u200b"} {
		set(bob, bad).wantError(t, 400, "invalid_display_name")
	}
	if res := set(bob, strings.Repeat("ü", 50)); res.status != 200 {
		t.Errorf("50 characters: %d %s", res.status, res.body)
	}

	// Both or none
	bob.send("PATCH", "/api/me", `{"username":"omar","displayName":"New"}`).wantError(t, 409, "username_taken")
	bob.send("PATCH", "/api/me", `{"username":"bobby","displayName":" "}`).wantError(t, 400, "invalid_display_name")
	if m := bob.me(); *m.Username != "bob778" || name(bob) != strings.Repeat("ü", 50) {
		t.Errorf("changed: %q %q", *m.Username, name(bob))
	}
	if res := set(bob, ""); res.status != 200 || bob.me().DisplayName != nil {
		t.Errorf("not taken away: %d %s", res.status, res.body)
	}
}
