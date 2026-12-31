package api

import (
	"bytes"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

func (b *browser) me() me {
	b.t.Helper()
	var m me
	if err := json.Unmarshal([]byte(b.send("GET", "/api/me", "").body), &m); err != nil {
		b.t.Fatal(err)
	}
	return m
}

// askFor asks for a mail with a code and returns the id that the code belongs to.
func (b *browser) askFor(path, body string) string {
	b.t.Helper()
	res := b.send("POST", path, body)
	var sent mailSent
	if err := json.Unmarshal([]byte(res.body), &sent); err != nil || res.status != 200 || sent.Confirmation == "" {
		b.t.Fatalf("%s %s: %d %s", path, body, res.status, res.body)
	}
	return sent.Confirmation
}

// askForAddress enters the code from the present address and returns the id for the code to the new one.
func (b *browser) askForAddress(address string) string {
	b.t.Helper()
	present := b.me().Email
	id := b.askFor("/api/me/email", fmt.Sprintf(`{"email":%q}`, address))
	return b.askFor("/api/me/email/new", newAddress(address, id, b.codeFor(present)))
}

func newAddress(address, id, code string) string {
	return fmt.Sprintf(`{"email":%q,"confirmation":%q,"code":%q}`, address, id, code)
}

func (b *browser) confirm(what, id, code string) response {
	b.t.Helper()
	return b.send("POST", "/api/me/"+what+"/confirm", fmt.Sprintf(`{"confirmation":%q,"code":%q}`, id, code))
}

func (s *site) codeFor(address string) string {
	s.t.Helper()
	code, _ := s.lastMail(address)
	return code
}

func (s *site) lastText(address string) string {
	s.t.Helper()
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, m := range slices.Backward(s.mails) {
		if m.To == address {
			return m.Subject + "\n" + m.Body
		}
	}
	s.t.Fatalf("no mail to %s", address)
	return ""
}

func TestReminderCanBeTurnedOff(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	if !b.me().RemindResult {
		t.Error("no reminders at first")
	}
	for _, on := range []bool{false, true, false} {
		if res := b.send("PATCH", "/api/me", fmt.Sprintf(`{"remindResult":%t}`, on)); res.status != 200 {
			t.Errorf("%d %s", res.status, res.body)
		}
		if b.me().RemindResult != on {
			t.Errorf("reminders are not %t", on)
		}
	}
	b.send("PATCH", "/api/me", `{}`).wantError(t, 400, "invalid_request")
	if !s.user("devi").me().RemindResult || b.me().Username == nil {
		t.Error("the setting of somebody else, or the name, has changed")
	}
}

func TestChangeTheAddress(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	phone := s.browser()
	phone.logIn("omar@example.org")

	id := b.askForAddress(" New@Example.org ")
	if got := b.me().Email; got != "omar@example.org" {
		t.Errorf("changed to %s before the code", got)
	}
	if text := s.lastText("new@example.org"); strings.Contains(text, "#") || strings.Contains(text, "omar") {
		t.Errorf("mail to an address that nobody has proved: %s", text)
	}
	key := b.key()
	b.confirm("email", id, s.codeFor("new@example.org")).want(t, 200, fmt.Sprintf(
		`{"key":%q,"username":"omar","displayName":null,"email":"new@example.org","remindResult":true,"mailInvitation":true,"mailResult":true,"language":null,"stakes":null,"amount":null,"shortcuts":false,"startsWithTable":false,"dateFormat":"auto","admin":false}`, key))
	b.confirm("email", id, s.codeFor("new@example.org")).wantError(t, 410, "confirmation_over")
	if notice := s.lastText("omar@example.org"); !strings.Contains(notice, "was changed") ||
		strings.Contains(notice, "new@") {
		t.Errorf("notice to the old address: %s", notice)
	} else if !strings.Contains(notice, "/contact") {
		// To change it back needs a code from the new address, so only the operator can help
		t.Errorf("the notice does not say what to do: %s", notice)
	}

	// Only this device stays logged in, and the new address leads to the same account
	if b.me().Email != "new@example.org" {
		t.Error("this device")
	}
	phone.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")
	s.wait(time.Hour) // for the limit of mails
	tablet := s.browser()
	tablet.logIn("new@example.org")
	tablet.send("GET", "/api/claims/"+c.ID, "").claim(t)
	other := s.browser()
	other.logIn("omar@example.org")
	if m := other.me(); m.Username != nil || m.Key == key {
		t.Errorf("the old address leads to %+v", m)
	}
}

// Somebody with an open session, but without the mailbox, must not take over the account.
func TestANewAddressNeedsACodeFromThePresentOne(t *testing.T) {
	s := newSite(t)
	b, devi := s.user("omar"), s.user("devi")
	const next = "new@example.org"
	mails := func() int { return len(s.mails) }

	before := mails()
	id := b.askFor("/api/me/email", `{"email":"new@example.org"}`)
	if mails() != before+1 || s.mails[before].To != "omar@example.org" {
		t.Fatalf("not only a mail to the present address: %+v", s.mails[before:])
	}
	code := s.codeFor("omar@example.org")
	if text := s.lastText("omar@example.org"); strings.Contains(text, next) || !strings.Contains(text, "change the address") {
		t.Errorf("mail: %s", text)
	}

	b.send("POST", "/api/me/email/new", newAddress(next, id, wrong(code))).wantError(t, 400, "wrong_code")
	b.send("POST", "/api/me/email/new", newAddress(next, "UNKNOWN", code)).wantError(t, 410, "confirmation_over")
	devi.send("POST", "/api/me/email/new", newAddress(next, id, code)).wantError(t, 410, "confirmation_over")
	b.confirm("email", id, code).wantError(t, 410, "confirmation_over") // it is not a code of a new address
	if mails() != before+1 {
		t.Fatal("a mail to the new address without the code")
	}

	// A code from a new address does not stand for the present one
	fresh := b.askFor("/api/me/email/new", newAddress(next, id, code))
	b.send("POST", "/api/me/email/new", newAddress("third@example.org", fresh, s.codeFor(next))).
		wantError(t, 410, "confirmation_over")
	if b.me().Email != "omar@example.org" {
		t.Error("changed too early")
	}
	b.confirm("email", fresh, s.codeFor(next))
	if b.me().Email != next {
		t.Error("not changed")
	}
	b.send("POST", "/api/me/email/new", newAddress("third@example.org", id, code)).wantError(t, 410, "confirmation_over")
}

// Whoever reads the old mailbox must not get in with a mail from before.
func TestAChangedAddressEndsTheMailsBefore(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	s.wait(time.Hour) // for the limit of mails
	changing := b.askFor("/api/me/email", `{"email":"new@example.org"}`)
	changingCode := s.codeFor("omar@example.org")
	first, second := s.browser(), s.browser()
	id := first.ask("omar@example.org")
	code := s.codeFor("omar@example.org")
	_, token := s.lastMail("omar@example.org")
	deletion := b.askFor("/api/me/deletion", "")
	deletionCode := s.codeFor("omar@example.org")
	b.confirm("deletion", deletion, wrong(deletionCode)).wantError(t, 400, "wrong_code") // it works so far
	third := b.askFor("/api/me/email/new", newAddress("third@example.org", changing, changingCode))

	next := b.askFor("/api/me/email/new", newAddress("new@example.org", changing, changingCode))
	b.confirm("email", next, s.codeFor("new@example.org"))
	first.enterCode(id, code).wantError(t, 410, "confirmation_over")
	second.openLink(token).wantError(t, 410, "confirmation_over")
	b.confirm("deletion", deletion, deletionCode).wantError(t, 410, "confirmation_over")
	b.confirm("email", third, s.codeFor("third@example.org")).wantError(t, 410, "confirmation_over")
	if b.me().Email != "new@example.org" {
		t.Error("changed again")
	}
}

func TestTheLinkInAReminderEndsWithTheAddress(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	b.expect("A secret plan", "2027-01-16")
	s.wait(28 * time.Hour)
	if err := s.reminders().SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	_, token, _ := strings.Cut(s.lastText("omar@example.org"), "/reminders#")
	b.confirm("email", b.askForAddress("new@example.org"), s.codeFor("new@example.org"))
	b.send("POST", "/api/reminders/off", fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(token))).
		wantError(t, 410, "link_over")
	if !b.me().RemindResult {
		t.Error("turned off with a link in the old mailbox")
	}
	if err := s.reminders().SendDue(t.Context()); err != nil || len(s.query(`SELECT * FROM reminders`)) != 1 {
		t.Errorf("another mail, %v", err)
	}
}

// The answers must not tell who has an account. Only the owner of the mailbox learns it.
func TestAnAddressWithAnAccountIsNotRevealed(t *testing.T) {
	s := newSite(t)
	b, devi := s.user("omar"), s.user("devi")
	id := b.askForAddress("devi@example.org")
	text := s.lastText("devi@example.org")
	if codeInMail.MatchString(text) || !strings.Contains(text, "has an account already") || strings.Contains(text, "omar") {
		t.Errorf("mail: %s", text)
	}
	free := b.askForAddress("free@example.org")
	taken, other := b.confirm("email", id, "000000"), b.confirm("email", free, wrong(s.codeFor("free@example.org")))
	if taken.body != other.body || taken.code() != "wrong_code" {
		t.Errorf("%s, but %s for a free address", taken.body, other.body)
	}

	// The account came while the mail was on its way
	code := s.codeFor("free@example.org")
	s.browser().logIn("free@example.org")
	b.confirm("email", free, code).wantError(t, 409, "address_taken")
	if b.me().Email != "omar@example.org" || devi.me().Email != "devi@example.org" {
		t.Error("an address has changed")
	}
}

func TestAddressesThatAreRefused(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	s.browser().send("POST", "/api/me/email", `{"email":"new@example.org"}`).wantError(t, 401, "not_logged_in")
	for _, address := range []string{"", "nothing", "Omar@example.org", "a@example.org, b@example.org"} {
		b.send("POST", "/api/me/email", fmt.Sprintf(`{"email":%q}`, address)).wantError(t, 400, "invalid_address")
	}

	s.mailError = errors.New("down")
	b.send("POST", "/api/me/email", `{"email":"new@example.org"}`).wantError(t, 503, "mail_failed")
	s.mailError = nil
	id := b.askFor("/api/me/email", `{"email":"new@example.org"}`) // the one that was not sent does not count
	code := s.codeFor("omar@example.org")
	for _, address := range []string{"", "nothing", "Omar@example.org", "a@example.org, b@example.org"} {
		b.send("POST", "/api/me/email/new", newAddress(address, id, code)).wantError(t, 400, "invalid_address")
	}
	s.mailError = errors.New("down")
	b.send("POST", "/api/me/email/new", newAddress("new@example.org", id, code)).wantError(t, 503, "mail_failed")
	s.mailError = nil
	for range 3 { // the same code goes on working
		b.askFor("/api/me/email/new", newAddress("new@example.org", id, code))
	}
	b.send("POST", "/api/me/email/new", newAddress("new@example.org", id, code)).wantError(t, 429, "too_many_mails")
	s.browser().send("POST", "/api/login", `{"email":"new@example.org"}`).wantError(t, 429, "too_many_mails")
}

// The change stands, even if the old mailbox is gone.
func TestTheAddressChangesWithoutTheNotice(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	id := b.askForAddress("new@example.org")
	s.mailError = errors.New("no such mailbox")
	if res := b.confirm("email", id, s.codeFor("new@example.org")); res.status != 200 {
		t.Errorf("%d %s", res.status, res.body)
	}
}

func TestCodesWorkOnlyForWhatTheyWereSent(t *testing.T) {
	s := newSite(t)
	b, devi := s.user("omar"), s.user("devi")
	s.wait(time.Hour) // for the limit of mails
	email := b.askForAddress("new@example.org")
	emailCode := s.codeFor("new@example.org")
	deletion := b.askFor("/api/me/deletion", "")
	deletionCode := s.codeFor("omar@example.org")
	login := s.browser().ask("omar@example.org")
	loginCode := s.codeFor("omar@example.org")

	for _, res := range []response{
		devi.confirm("email", email, emailCode),
		devi.confirm("deletion", deletion, deletionCode),
		b.confirm("deletion", email, emailCode),
		b.confirm("email", deletion, deletionCode),
		b.confirm("deletion", login, loginCode),
		b.enterCode(email, emailCode),
		b.enterCode(deletion, deletionCode),
	} {
		res.wantError(t, 410, "confirmation_over")
	}
	for left := 4; left >= 0; left-- {
		b.confirm("deletion", deletion, wrong(deletionCode)).wantError(t, 400, "wrong_code")
	}
	b.confirm("deletion", deletion, deletionCode).wantError(t, 410, "confirmation_over")
	s.wait(15 * time.Minute)
	b.confirm("email", email, emailCode).wantError(t, 410, "confirmation_over")
	if b.me().Email != "omar@example.org" || devi.me().Email != "devi@example.org" {
		t.Error("something has happened")
	}
}

// query returns the rows of a query, one line each.
func (s *site) query(query string) (lines []string) {
	s.t.Helper()
	db, err := sql.Open("sqlite", s.db)
	if err != nil {
		s.t.Fatal(err)
	}
	defer func() { _ = db.Close() }()
	rows, err := db.QueryContext(s.t.Context(), query)
	if err != nil {
		s.t.Fatal(err)
	}
	defer func() { _ = rows.Close() }()
	names, err := rows.Columns()
	if err != nil {
		s.t.Fatal(err)
	}
	for rows.Next() {
		values, into := make([]any, len(names)), make([]any, len(names))
		for i := range values {
			into[i] = &values[i]
		}
		if err := rows.Scan(into...); err != nil {
			s.t.Fatal(err)
		}
		lines = append(lines, strings.Trim(fmt.Sprint(values), "[]"))
	}
	if err := rows.Err(); err != nil {
		s.t.Fatal(err)
	}
	return lines
}

func (s *site) tables() []string {
	return s.query(`SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`)
}

// content returns everything that is in the database.
func (s *site) content() string {
	var all []string
	for _, table := range s.tables() {
		all = append(all, table+":")
		all = append(all, s.query("SELECT * FROM "+table)...)
	}
	return strings.Join(all, "\n")
}

func TestDeletedAccountsLeaveNothing(t *testing.T) {
	s := newSite(t)
	devi := s.user("devi")
	devi.setResult(devi.offer(devi.create(rain), bet), 0)
	s.wait(time.Hour)
	devi.me() // notes the visit
	before := s.content()

	devi.askForAddress("omar@example.org")
	b, phone := s.user("earlier"), s.browser()
	s.browser().ask("earlier@example.org") // never used
	b.confirm("email", b.askForAddress("omar@example.org"), s.codeFor("omar@example.org"))
	phone.logIn("omar@example.org")
	s.wait(time.Hour) // for the limit of mails
	b.create(rain)
	c := b.create(strings.Replace(rain, "It rains", "A secret plan", 1))
	b.setResult(b.offer(c, bet), 1)
	b.askForAddress("new@example.org")
	s.browser().ask("omar@example.org")
	id := b.askFor("/api/me/deletion", "")
	if text := s.lastText("omar@example.org"); !strings.Contains(text, "delete your HowSure account") {
		t.Errorf("mail: %s", text)
	}
	b.confirm("deletion", id, wrong(s.codeFor("omar@example.org"))).wantError(t, 400, "wrong_code")
	b.create(rain) // still there

	gone := b.confirm("deletion", id, s.codeFor("omar@example.org"))
	gone.want(t, 204, "")
	if cookie := gone.header.Get("Set-Cookie"); !strings.Contains(cookie, "Max-Age=0") {
		t.Errorf("cookie %q", cookie)
	}
	// Hashes stay: of the name for good, and of the addresses for a day, as the mails count
	after := s.content()
	for _, text := range []string{"earlier", "omar@", "new@"} {
		if strings.Contains(after, text) {
			t.Errorf("%s is still there:\n%s", text, after)
		}
	}
	if n := s.query(`SELECT (SELECT count(*) FROM former_usernames), (SELECT count(*) FROM forgotten_mails)`)[0]; n != "1 10" {
		t.Errorf("%s hashes", n)
	}
	s.query(`DELETE FROM former_usernames RETURNING 1`)
	s.query(`DELETE FROM forgotten_mails RETURNING 1`)
	s.query(`DELETE FROM confirmations WHERE purpose = 'email' AND email = 'devi@example.org' RETURNING 1`) // her own mail
	if after := s.content(); after != before {
		t.Errorf("before:\n%s\nafter:\n%s", before, after)
	}
	phone.send("GET", "/api/me", "").wantError(t, 401, "not_logged_in")

	// The log beside the file would still have the last changes
	for _, file := range []string{s.db, s.db + "-wal"} {
		if holds(t, file, "A secret plan") || holds(t, file, "former@example.org") {
			t.Errorf("%s still holds something of the account", filepath.Base(file))
		}
	}

	// The address is free again, for a new account
	s.wait(time.Hour)
	s.userWith("former@example.org", "another")
	if err := s.store.Close(); err != nil { // moves everything into the one file
		t.Fatal(err)
	}
	if !holds(t, s.db, "It rains") || holds(t, s.db, "A secret plan") {
		t.Error("the file still holds the text of a deleted claim, or this test does not see the data")
	}
}

func holds(t *testing.T, file, text string) bool {
	t.Helper()
	data, err := os.ReadFile(file)
	if err != nil {
		t.Fatal(err)
	}
	return bytes.Contains(data, []byte(text))
}

// Somebody who reads at that moment must not hold up the deletion.
func TestDeletionDoesNotWaitForReaders(t *testing.T) {
	s := newSite(t)
	devi := s.user("devi")
	b := s.user("omar")
	b.create(strings.Replace(rain, "It rains", "A secret plan", 1))
	id := b.askFor("/api/me/deletion", "")
	err := s.store.Read(t.Context(), func(tx *store.Tx) error {
		if _, err := tx.UsernameTaken("omar"); err != nil {
			return err
		}
		start := time.Now()
		b.confirm("deletion", id, s.codeFor("omar@example.org")).want(t, 204, "")
		devi.create(rain)
		if took := time.Since(start); took > 3*time.Second {
			t.Errorf("took %s", took)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	if !holds(t, s.db+"-wal", "A secret plan") {
		t.Error("nobody was reading: this test checks nothing")
	}
	if err := s.store.EmptyLog(t.Context()); err != nil {
		t.Fatal(err)
	}
	if holds(t, s.db, "A secret plan") || holds(t, s.db+"-wal", "A secret plan") {
		t.Error("still there after the last reader")
	}
}

func TestExport(t *testing.T) {
	s := newSite(t)
	devi := s.user("devi")
	devi.create(strings.Replace(rain, "It rains", "Only for Devi", 1))
	b := s.user("omar")
	b.create(rain)
	c := b.offer(b.create(rain), bet)
	s.wait(time.Hour)
	b.setResult(c, 0)
	b.askForAddress("new@example.org")

	res := b.send("GET", "/api/me/export", "")
	if res.status != 200 || strings.Contains(res.body, "Devi") {
		t.Fatalf("%d %s", res.status, res.body)
	}
	got := res.body
	for _, id := range []string{b.key(), c.ID, b.list("predictions", "open")[0].ID} {
		got = strings.ReplaceAll(got, id, "ID")
	}
	file, err := os.ReadFile("testdata/export.json")
	if err != nil {
		t.Fatal(err)
	}
	var want bytes.Buffer
	if err := json.Compact(&want, file); err != nil {
		t.Fatal(err)
	}
	if got != want.String() {
		t.Errorf("got %s\nwant %s", got, &want)
	}

	s.browser().send("GET", "/api/me/export", "").wantError(t, 401, "not_logged_in")
	b.send("GET", "/api/me/export", "", "X-Account", devi.key()).wantError(t, 409, "other_account")
}

// Mails to an address that the account had before are still about this user.
func TestExportHasTheMailsToAFormerAddress(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	s.wait(time.Minute)
	b.confirm("email", b.askForAddress("new@example.org"), s.codeFor("new@example.org"))
	var got export
	if err := json.Unmarshal([]byte(b.send("GET", "/api/me/export", "").body), &got); err != nil {
		t.Fatal(err)
	}
	if mails := got.Account.Mails; len(mails) != 3 || mails[0].Purpose != "login" || mails[0].Email != "omar@example.org" {
		t.Errorf("mails: %+v", mails)
	} else if used := mails[0].UsedAt; used == nil || !used.Equal(mails[0].SentAt) {
		t.Errorf("the login was used at %v", used)
	}
	// Whoever has the old address now does not get them
	other := s.browser()
	other.logIn("omar@example.org")
	if err := json.Unmarshal([]byte(other.send("GET", "/api/me/export", "").body), &got); err != nil {
		t.Fatal(err)
	}
	if mails := got.Account.Mails; len(mails) != 3 {
		t.Errorf("mails of the next owner of the address: %+v", mails)
	}
}

// It counts for later results after the vote itself is deleted. The others are not told.
func TestExportSaysWhoHasDisputedAResult(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.wagerOf(omar, devi)
	want := func(when string, omars, devis bool) {
		t.Helper()
		for b, disputed := range map[*browser]bool{omar: omars, devi: devis} {
			var got export
			if err := json.Unmarshal([]byte(b.send("GET", "/api/me/export", "").body), &got); err != nil {
				t.Fatal(err)
			}
			if got.Claims[0].HasDisputed != disputed {
				t.Errorf("%s: %s has disputed: %t", when, *got.Account.Username, !disputed)
			}
		}
	}
	want("at first", false, false)
	c = omar.propose(c, s.happened(c, 0)).claim(t)
	devi.vote(c, c.Proposals[0].ID, false).claim(t)
	omar.send("DELETE", fmt.Sprintf("/api/claims/%s/proposals/%d", c.ID, c.Proposals[0].ID), "").claim(t)
	want("after the end", false, true)
	devi.deleteAccount("devi")
	if n := s.query(`SELECT count(*) FROM participants WHERE has_disputed`)[0]; n != "0" {
		t.Error("still known of a deleted account")
	}
}

// Everything that the server holds about somebody is in the export, or left out for a reason. A new
// column needs the same decision.
func TestExportKnowsAllColumns(t *testing.T) {
	s := newSite(t)
	var columns []string
	for _, table := range s.tables() {
		for _, column := range s.query(fmt.Sprintf("SELECT name FROM pragma_table_info('%s')", table)) {
			columns = append(columns, table+"."+column)
		}
	}
	const (
		exported = ""
		number   = "only links the tables"
		secret   = "a hash of something secret"
	)
	known := map[string]string{
		"blocks.blocked_id": exported, "blocks.created_at": exported, "blocks.user_id": number,
		"changes.claim_id": number, "changes.key": "random",
		"claim_versions.claim_id": number, "claim_versions.version": "only a count of the changes",
		"claim_versions.text": exported, "claim_versions.details": exported, "claim_versions.labels": exported,
		"claim_versions.replaced_at": exported,
		"claims.edited_at":           exported, "claims.edited_made_at": exported,
		"claims.resolved_made_at": exported, "claims.version": "only a count of the changes",
		"claims.created_at": exported, "claims.details": exported, "claims.expected_on": exported,
		"claims.id": exported, "claims.known_at": exported, "claims.known_on": exported,
		"claims.owner_id":                number,
		"claims.resolved_at":             exported,
		"claims.result":                  exported,
		"claims.result_outcome_id":       exported,
		"claims.stakes":                  exported,
		"claims.text":                    exported,
		"confirmations.attempts":         "says nothing without the code",
		"confirmations.code_hash":        secret,
		"confirmations.created_at":       exported,
		"confirmations.email":            exported,
		"confirmations.id":               "belongs to a code",
		"confirmations.purpose":          exported,
		"confirmations.token_hash":       secret,
		"confirmations.used_at":          exported,
		"confirmations.user_id":          number,
		"former_usernames.name_hash":     "nobody can tell whose it was",
		"deleted_entries.created_at":     exported,
		"deleted_entries.deleted_at":     "tells groups that saw the log later apart",
		"deleted_entries.made_at":        exported,
		"deleted_entries.participant_id": exported,
		"entries.created_at":             exported,
		"entries.entered_as":             "only the order within a second",
		"entries.entered_in":             "says only where the entry goes if a copy is deleted",
		"entries.id":                     number,
		"entries.made_at":                exported,
		"entries.note":                   exported,
		"entries.participant_id":         number,
		"entries.round_id":               number,
		"entry_values.entry_id":          number,
		"entry_values.outcome_id":        number,
		"entry_values.probability":       exported,
		"forgotten_mails.address_hash":   "only counted, for a day",
		"forgotten_mails.sent_at":        "only counted, for a day",
		"given_invitations.address_hash": "only counted, for a day",
		"given_invitations.created_at":   "only counted, for a day",
		"guest_links.expires_at":         "belongs to the link",
		"guest_links.guest_name":         "the guest is in the wagers",
		"guest_links.owner_id":           number,
		"guest_links.token":              "whoever has it can take over the wagers of the guest",
		"guest_links.user_id":            "the wagers that somebody got with it are in the export",
		"group_invitations.created_at":   exported, "group_invitations.declined_at": exported,
		"group_invitations.expires_at": exported, "group_invitations.group_id": "for the admins it is exported; the user has not joined",
		"group_invitations.id": number, "group_invitations.inviter_id": exported,
		"group_invitations.user_id": exported,
		"group_invitations.name":    exported, "group_invitations.token": "whoever has it can join",
		"group_members.group_id":   number,
		"group_members.id":         number,
		"group_members.is_admin":   exported,
		"group_members.joined_at":  exported,
		"group_members.user_id":    exported,
		"groups.created_at":        exported,
		"groups.id":                number,
		"groups.invite_expires_at": "belongs to the link",
		"groups.invite_token":      "whoever has it can join",
		"groups.name":              exported,
		"notices.by_username":      exported, "notices.claim_id": exported, "notices.created_at": exported, "notices.id": number,
		"notices.kind": exported, "notices.name": exported, "notices.user_id": number,
		"invitations.by_username":                "seen in the notice; the user knows what they have typed",
		"invitations.is_told":                    "says only what the server still has to do",
		"invitations.created_at":                 exported,
		"invitations.declined_at":                exported,
		"invitations.expires_at":                 exported,
		"invitations.id":                         number,
		"invitations.inviter_id":                 exported,
		"invitations.label":                      exported,
		"invitations.participant_id":             number,
		"invitations.round_id":                   number,
		"invitations.token":                      "whoever has it can join",
		"invitations.user_id":                    "for the user it is exported; the inviter must not know it",
		"link_mails.address_hash":                "of whoever got it; the user knows the address",
		"link_mails.sender_hash":                 "only counted, for a day",
		"link_mails.sent_at":                     "only for the limits",
		"link_mails.token_hash":                  secret,
		"outcomes.claim_id":                      number,
		"outcomes.id":                            number,
		"outcomes.label":                         exported,
		"outcomes.position":                      exported,
		"participants.claim_id":                  number,
		"participants.has_disputed":              exported,
		"participants.guest_name":                exported,
		"participants.result_mail_at":            "only for the limit, for a day; the mail is in the export for longer",
		"participants.id":                        number,
		"participants.log_moved_to":              exported,
		"participants.left_at":                   exported,
		"participants.user_id":                   number,
		"participants.version":                   "only a count of the changes",
		"proposals.claim_id":                     number,
		"proposals.created_at":                   exported,
		"proposals.explicit":                     "seen in when silence counts, which is in the export",
		"proposals.id":                           number,
		"proposals.kind":                         exported,
		"proposals.made_at":                      exported,
		"proposals.payload":                      exported,
		"proposals.proposer_id":                  exported,
		"public_links.claim_id":                  number,
		"public_links.created_at":                exported,
		"notifications.id":                       number,
		"notifications.user_id":                  number,
		"notifications.proposal_id":              number,
		"notifications.invitation_id":            number,
		"notifications.group_invitation_id":      number,
		"notifications.claim_id":                 number,
		"notifications.participant_id":           number,
		"notifications.expected_on":              "says again when something else of the account was, and goes with it",
		"notifications.is_reminder":              "says again when something else of the account was, and goes with it",
		"notifications.created_at":               "says again when something else of the account was, and goes with it",
		"notifications.mail_done_at":             "says again when something else of the account was, and goes with it",
		"notifications.mail_tries":               "says again when something else of the account was, and goes with it",
		"notifications.read_at":                  "says when the app was looked at",
		"notifications.push_done_at":             "when the server has dealt with its own message",
		"notifications.push_sent":                "counts for the limit of messages",
		"push_subscriptions.endpoint":            "the address of a browser at its push service, a secret of it",
		"push_subscriptions.user_id":             "whose device it is",
		"push_subscriptions.session_hash":        "a secret of the login",
		"push_subscriptions.p256dh":              "a key of the browser",
		"push_subscriptions.auth":                "a secret of the browser",
		"push_subscriptions.created_at":          "when it was turned on on this device",
		"outbox.id":                              "a mail that is on its way, gone once it is sent",
		"outbox.kind":                            "as above",
		"outbox.recipient":                       "as above",
		"outbox.subject":                         "as above",
		"outbox.body":                            "as above",
		"outbox.unsubscribe":                     "as above",
		"outbox.confirmation_id":                 "as above",
		"outbox.link_hash":                       "as above",
		"outbox.user_id":                         "as above",
		"outbox.expires_at":                      "as above",
		"outbox.next_try_at":                     "as above",
		"outbox.tries":                           "as above",
		"push_key.id":                            "there is only one",
		"push_key.private":                       "the key of the server",
		"public_links.notes":                     "belongs to the link",
		"public_links.token":                     "whoever has it can read the claim",
		"refused_addresses.address_hash":         "belongs to an address, not to an account",
		"read_notifications.id":                  "a copy of a notification, gone 30 days after it was read",
		"read_notifications.user_id":             "a copy of a notification, gone 30 days after it was read",
		"read_notifications.kind":                "a copy of a notification, gone 30 days after it was read",
		"read_notifications.is_reminder":         "a copy of a notification, gone 30 days after it was read",
		"read_notifications.sender_id":           "a copy of a notification, gone 30 days after it was read",
		"read_notifications.claim_id":            "a copy of a notification, gone 30 days after it was read",
		"read_notifications.group_name":          "a copy of a notification, gone 30 days after it was read",
		"read_notifications.invitation_id":       "a copy of a notification, gone 30 days after it was read",
		"read_notifications.group_invitation_id": "a copy of a notification, gone 30 days after it was read",
		"read_notifications.created_at":          "a copy of a notification, gone 30 days after it was read",
		"read_notifications.read_at":             "a copy of a notification, gone 30 days after it was read",
		"reminders.claim_id":                     number,
		"reminders.expected_on":                  exported,
		"reminders.sent_at":                      exported,
		"reminders.token_hash":                   secret,
		"reminders.user_id":                      number,
		"round_participants.brier":               exported,
		"round_participants.max_bet":             exported,
		"round_participants.participant_id":      number,
		"round_participants.payout":              exported,
		"round_participants.round_id":            number,
		"rounds.cancelled_at":                    exported,
		"rounds.claim_id":                        number,
		"rounds.counts":                          exported,
		"rounds.created_at":                      exported,
		"rounds.id":                              number,
		"rounds.number":                          exported,
		"rounds.revealed_at":                     exported,
		"sent_mails.kind":                        exported,
		"sent_mails.sender_hash":                 "only counted, for a day; the sender must not know who has got one",
		"sent_mails.sent_at":                     exported,
		"sent_mails.token_hash":                  secret,
		"sent_mails.user_id":                     number,
		"sessions.last_seen_at":                  exported,
		"sessions.token_hash":                    secret,
		"sessions.user_id":                       number,
		"settlements.amount":                     exported,
		"settlements.claim_id":                   number,
		"settlements.from_participant_id":        exported,
		"settlements.id":                         number,
		"settlements.received_at":                exported,
		"settlements.to_participant_id":          exported,
		"shares.claim_id":                        number,
		"shares.created_at":                      exported,
		"shares.group_id":                        exported,
		"shares.id":                              number,
		"shares.participant_id":                  number,
		"users.created_at":                       exported,
		"users.display_name":                     exported,
		"users.email":                            exported,
		"users.id":                               number,
		"users.key":                              exported,
		"users.mail_invitation":                  exported,
		"users.mail_result":                      exported,
		"users.language":                         exported,
		"users.preferred_stakes":                 exported,
		"users.preferred_amount":                 exported,
		"users.uses_shortcuts":                   exported,
		"users.starts_with_table":                exported,
		"users.date_format":                      exported,
		"users.remind_result":                    exported,
		"users.username":                         exported,
		"withdrawals.group_id":                   number,
		"withdrawals.shared_at":                  exported,
		"withdrawals.user_id":                    number,
		"withdrawals.withdrawn_at":               exported,
		"pictures.id":                            number,
		"pictures.jpeg":                          exported,
		"pictures.user_id":                       number,
		"votes.agree":                            exported,
		"votes.participant_id":                   exported,
		"votes.proposal_id":                      number,
	}
	for _, column := range columns {
		if _, ok := known[column]; !ok {
			t.Errorf("%s: put it into the export, or say here why not", column)
		}
	}
	if len(columns) != len(known) {
		t.Errorf("%d columns, not %d", len(columns), len(known))
	}
}
