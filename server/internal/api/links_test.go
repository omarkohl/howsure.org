package api

import (
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/mail"
)

func (s *site) mailsTo(address string) (texts []string) {
	s.auth.Wait()
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, m := range s.mails {
		if m.To == address {
			texts = append(texts, m.Subject+"\n"+m.Body)
		}
	}
	return texts
}

// mail sends the link with the token, which is in a body as from guestLink.
func (b *browser) mail(link, address string) response {
	return b.send("POST", "/api/links/mail", strings.Replace(link, "}", fmt.Sprintf(`,"email":%q}`, address), 1))
}

func TestALinkGoesToAnAddress(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(with(rain, `"text":"It rains secretly"`)), roundWith(baani))
	link := omar.guestLink("Baani")
	devi.mail(link, "victor@example.org").wantError(t, 410, "invitation_over") // it is not from devi
	omar.mail(link, "nonsense").wantError(t, 400, "invalid_address")
	if res := omar.mail(link, "Victor@example.org"); res.status != 204 {
		t.Fatal(res.status, res.body)
	}
	got := s.mailsTo("victor@example.org")
	if len(got) != 1 || !strings.Contains(got[0], "/guest#") || !strings.Contains(got[0], "omar has a wager with you") {
		t.Fatalf("mails: %q", got)
	}
	// Nothing that the user has typed, or it would be a way to write to strangers
	if strings.Contains(got[0], "secretly") || strings.Contains(got[0], "Baani") {
		t.Errorf("too much in %s", got[0])
	}

	_, token, _ := strings.Cut(got[0], "/invitations#")
	if res := s.browser().send("POST", "/api/invitations/off", fmt.Sprintf(`{"token":%q}`, strings.TrimSpace(token))); res.status != 204 {
		t.Fatal(res.status, res.body)
	}
	omar.mail(link, "victor@example.org").wantError(t, 409, "mail_refused")
}

func TestAnInvitationGoesToAnAddress(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), roundWith("", byLink("Victor")))
	link := fmt.Sprintf(`{"token":%q}`, *c.Waiting.Invitations[0].Token)
	if res := omar.mail(link, "victor@example.org"); res.status != 204 {
		t.Fatal(res.status, res.body)
	}
	if got := s.mailsTo("victor@example.org"); len(got) != 1 || !strings.Contains(got[0], "/join#") {
		t.Errorf("mails: %q", got)
	}
}

func TestFewMailsWithLinks(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith(baani))
	devi.offer(devi.create(rain), roundWith(baani))
	link, other := omar.guestLink("Baani"), devi.guestLink("Baani")
	omar.mail(link, "victor@example.org")
	devi.mail(other, "victor@example.org")
	omar.mail(link, "victor@example.org").wantError(t, 429, "too_many_mails") // whoever sends them
	for i := range 9 {
		if res := omar.mail(link, fmt.Sprintf("v%d@example.org", i)); res.status != 204 {
			t.Fatal(i, res.status, res.body)
		}
	}
	omar.mail(link, "one.more@example.org").wantError(t, 429, "too_many_mails")
	s.wait(24 * time.Hour)
	if res := omar.mail(link, "one.more@example.org"); res.status != 204 {
		t.Error(res.status, res.body)
	}
}

// The answer is the same as for others, so nobody finds out who has an account, or who has blocked them.
func TestNoMailToWhoeverDoesNotWantIt(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	devi.send("PUT", "/api/blocks/omar", "")
	chau.send("PATCH", "/api/me", `{"mailInvitation":false}`)
	omar.offer(omar.create(rain), roundWith(baani))
	link := omar.guestLink("Baani")
	for _, name := range []string{"devi", "chau"} {
		address := name + "@example.org"
		before := len(s.mailsTo(address))
		if res := omar.mail(link, address); res.status != 204 {
			t.Error(name, res.status, res.body)
		}
		if after := len(s.mailsTo(address)); after != before {
			t.Errorf("%s got a mail", name)
		}
	}
}

// Without the limit of a day, three mails an hour would fill the mailbox of somebody else.
func TestFewCodesADay(t *testing.T) {
	s := newSite(t)
	for hour := range 4 {
		for range 3 {
			if res := s.browser().send("POST", "/api/login", `{"email":"victim@example.org"}`); res.status != 200 {
				t.Fatal(hour, res.status, res.body)
			}
		}
		s.wait(time.Hour + time.Second)
	}
	s.browser().send("POST", "/api/login", `{"email":"victim@example.org"}`).wantError(t, 429, "too_many_mails")
}

// The button of a mail program does the same as the link in the mail.
func TestUnsubscribe(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.offer(omar.create(rain), roundWith(baani, byName("devi")))
	invitation := s.wantPosted("devi")[0]
	c := omar.create(rain)
	omar.offer(c, roundWith(baani, byLink("Zoe")))
	link := omar.guestLink("Baani")
	omar.mail(link, "zoe@example.org").want(t, 204, "")
	s.auth.Wait()
	guest := s.mails[len(s.mails)-1]

	for _, m := range []mail.Message{invitation, guest} {
		path, found := strings.CutPrefix(m.Unsubscribe, s.url)
		if !found || !strings.HasPrefix(path, "/api/unsubscribe/invitations/") {
			t.Fatalf("address %q", m.Unsubscribe)
		}
		// Programs that look for viruses open every address
		visitor := s.browser()
		visitor.client.CheckRedirect = func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }
		res := visitor.send("GET", path, "")
		_, page, _ := strings.Cut(strings.TrimSpace(m.Body[strings.LastIndex(m.Body, s.url):]), s.url)
		if to := res.header.Get("Location"); res.status != 303 || to != s.url+page {
			t.Errorf("%d to %q, want %q", res.status, to, page)
		}
		if m.To == "devi@example.org" && !devi.me().MailInvitation {
			t.Error("a GET has turned the mails off")
		}
		s.browser().send("POST", path, "List-Unsubscribe=One-Click").want(t, 204, "")
	}
	if devi.me().MailInvitation {
		t.Error("devi still gets mails")
	}
	omar.mail(link, "zoe@example.org").wantError(t, 409, "mail_refused")
	for _, path := range []string{"invitations/unknown", "reminders/unknown", "results/unknown", "others/unknown"} {
		s.browser().send("POST", "/api/unsubscribe/"+path, "").wantError(t, 410, "link_over")
	}
	s.browser().send("GET", "/api/unsubscribe/others/unknown", "").wantError(t, 410, "link_over")
}
