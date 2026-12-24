package reminders

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const baseURL = "https://howsure.example"

// site has a clock and a mail server that the test controls.
type site struct {
	t      *testing.T
	store  *store.Store
	claims *claims.Claims

	mu    sync.Mutex
	now   time.Time
	mails []mail.Message
	tries int
	// send decides what happens with a mail; nil sends it
	send func(context.Context, mail.Message) error
}

func newSite(t *testing.T, now string) *site {
	t.Helper()
	s := &site{t: t}
	s.at(now)
	var err error
	if s.store, err = store.Open(t.Context(), filepath.Join(t.TempDir(), "db")); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.store.Close() })
	s.claims = claims.New(s.store, s.time)
	return s
}

// at sets the clock, in UTC.
func (s *site) at(moment string) {
	s.t.Helper()
	now, err := time.Parse("2006-01-02 15:04:05", moment)
	if err != nil {
		s.t.Fatal(err)
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.now = now
}

func (s *site) time() time.Time {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.now
}

func (s *site) wait(d time.Duration) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.now = s.now.Add(d)
}

// Send makes the site a mail.Sender.
func (s *site) Send(ctx context.Context, m mail.Message) error {
	s.mu.Lock()
	s.tries++
	send := s.send
	s.mu.Unlock()
	if send != nil {
		if err := send(ctx, m); err != nil {
			return err
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.mails = append(s.mails, m)
	return nil
}

// sent forgets the mails and returns to whom they went.
func (s *site) sent() []string {
	s.mu.Lock()
	defer s.mu.Unlock()
	to := []string{}
	for _, m := range s.mails {
		to = append(to, strings.TrimSuffix(m.To, "@example.org"))
	}
	s.mails = nil
	slices.Sort(to)
	return to
}

// run does what the hourly job does, each time as after a restart.
func (s *site) run() error {
	return New(s.store, s, baseURL, s.time).SendDue(s.t.Context())
}

func (s *site) wantMails(to ...string) {
	s.t.Helper()
	if err := s.run(); err != nil {
		s.t.Errorf("run: %v", err)
	}
	if got := s.sent(); !slices.Equal(got, to) {
		s.t.Errorf("%s: mails to %q, want %q", s.time().Format(time.DateTime), got, to)
	}
}

func (s *site) user(name string) store.User {
	s.t.Helper()
	var user store.User
	if err := s.store.Write(s.t.Context(), func(tx *store.Tx) (err error) {
		user, err = tx.EnsureUser(name+"@example.org", s.time())
		return err
	}); err != nil {
		s.t.Fatal(err)
	}
	return user
}

func (s *site) expect(user store.User, day string) claims.View {
	s.t.Helper()
	c, err := s.claims.Create(s.t.Context(), user.ID, claims.Draft{
		Text: "A secret plan", ExpectedOn: &day, Outcomes: []string{"Yes", "No"},
		Numbers: claims.Numbers{Probabilities: []int64{7000, 3000}},
	})
	if err != nil {
		s.t.Fatal(err)
	}
	return c
}

func (s *site) change(user store.User, c claims.View, change claims.Change) {
	s.t.Helper()
	if _, err := s.claims.Update(s.t.Context(), user.ID, c.ID, change); err != nil {
		s.t.Fatal(err)
	}
}

func day(value string) claims.Change {
	return claims.Change{ExpectedOn: claims.Nullable[string]{Given: true, Value: value}}
}

// Noon UTC is the first moment at which the day has begun everywhere.
func TestOneMailOnceTheDayHasBegunEverywhere(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	s.expect(omar, "2027-03-05")
	s.wantMails()
	s.at("2027-03-05 11:59:59")
	s.wantMails()
	s.at("2027-03-05 12:00:00")
	s.wantMails("omar")
	for range 100 {
		s.wait(time.Hour)
		s.wantMails()
	}
}

func TestNothingThatIsOverOrNotWanted(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar, baani := s.user("omar"), s.user("baani")
	const expected = "2027-03-05"
	known := s.expect(omar, expected)
	deleted := s.expect(omar, expected)
	open := s.expect(omar, "")
	s.expect(baani, expected)
	s.at("2027-03-04 08:00:00")
	if _, err := s.claims.SetResult(t.Context(), omar.ID, known.ID, claims.NewResult{
		Outcome: claims.Nullable[int64]{Given: true}, KnownOn: "2027-03-04",
	}); err != nil {
		t.Fatal(err)
	}
	if err := s.claims.Delete(t.Context(), omar.ID, deleted.ID); err != nil {
		t.Fatal(err)
	}
	s.change(omar, open, claims.Change{Details: &known.Text})
	if _, err := auth.New(s.store, s, baseURL, s.time).SetMails(t.Context(), baani, new(false), nil, nil); err != nil {
		t.Fatal(err)
	}
	s.at("2027-03-05 13:00:00")
	s.wantMails()
}

func TestAnotherDayRemindsAgain(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	c := s.expect(omar, "2027-03-05")
	s.at("2027-03-05 12:30:00")
	s.wantMails("omar")

	s.change(omar, c, day("2027-03-06"))
	s.wantMails()
	text := "Another text"
	s.change(omar, c, claims.Change{Text: &text})
	s.at("2027-03-06 12:30:00")
	s.wantMails("omar")
	s.change(omar, c, day("2027-03-05")) // there was one for this day
	s.wantMails()
}

// After a long stop, the first run must not write to everybody about everything.
func TestOldDaysAreLeftAlone(t *testing.T) {
	for _, tt := range []struct {
		now  string
		want []string
	}{
		{"2027-03-05 11:59:59", []string{}},
		{"2027-03-08 11:59:59", []string{"omar"}},
		{"2027-03-08 12:00:00", []string{}},
		{"2028-03-05 12:00:00", []string{}},
	} {
		s := newSite(t, "2027-03-01 08:00:00")
		s.expect(s.user("omar"), "2027-03-05")
		s.at(tt.now)
		s.wantMails(tt.want...)
	}
}

// Whoever writes something down in the evening for the same day needs no mail about it.
func TestNoMailForADayThatHadBegunAlready(t *testing.T) {
	s := newSite(t, "2027-03-05 12:00:00")
	omar := s.user("omar")
	s.expect(omar, "2027-03-05")
	s.expect(omar, "2027-03-04")
	s.wait(time.Hour)
	s.wantMails()
}

// Rather no mail than two: the start page shows the claim anyway.
func TestACrashWhileSendingDoesNotRepeatTheMail(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	s.expect(s.user("omar"), "2027-03-05")
	s.at("2027-03-05 12:00:00")
	s.send = func(context.Context, mail.Message) error { panic("power cut") }
	func() {
		defer func() { _ = recover() }()
		_ = s.run()
	}()
	if s.tries != 1 {
		t.Fatalf("%d tries", s.tries)
	}
	s.send = nil
	s.wantMails()
}

func TestTwoServersSendOneMail(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	want := []string{}
	for i := range 6 {
		name := fmt.Sprintf("user%d", i)
		user := s.user(name)
		for range 4 {
			s.expect(user, "2027-03-05")
			want = append(want, name)
		}
	}
	s.at("2027-03-05 12:00:00")
	var wg sync.WaitGroup
	for range 4 {
		wg.Go(func() {
			if err := s.run(); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if got := s.sent(); !slices.Equal(got, want) {
		t.Errorf("mails to %q, want %q", got, want)
	}
}

func TestAMailServerThatIsDownForADay(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	want := []string{}
	for i := range 9 {
		name := fmt.Sprintf("user%d", i)
		s.expect(s.user(name), "2027-03-05")
		want = append(want, name)
	}
	s.at("2027-03-05 12:00:00")
	s.send = func(context.Context, mail.Message) error { return errors.New("no answer") }
	for range 24 {
		s.tries = 0
		if err := s.run(); err == nil {
			t.Fatal("no error for the log")
		}
		if s.tries > 3 {
			t.Fatalf("%d tries in one run", s.tries)
		}
		s.wait(time.Hour)
	}
	s.send = nil
	s.wantMails(want...)
	s.wantMails()
}

func TestABadAddressDoesNotHoldUpTheOthers(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	full := s.user("full")
	for range 8 {
		s.expect(full, "2027-03-05")
	}
	s.expect(s.user("omar"), "2027-03-05")
	s.expect(s.user("baani"), "2027-03-05")
	s.at("2027-03-05 12:00:00")
	s.send = func(_ context.Context, m mail.Message) error {
		if strings.HasPrefix(m.To, "full") {
			return errors.New("mailbox full")
		}
		return nil
	}
	if err := s.run(); err == nil {
		t.Error("no error for the log")
	}
	if got := s.sent(); !slices.Equal(got, []string{"baani", "omar"}) {
		t.Errorf("mails to %q", got)
	}
}

// Each further try could be one more mail in the mailbox.
func TestAMailThatMayHaveArrivedIsNotRepeated(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	s.expect(s.user("omar"), "2027-03-05")
	s.at("2027-03-05 12:00:00")
	var text string
	s.send = func(_ context.Context, m mail.Message) error {
		text = m.Body
		return fmt.Errorf("no answer: %w", mail.ErrMaybeSent)
	}
	if err := s.run(); err == nil {
		t.Error("no error for the log")
	}
	s.send = nil
	for range 72 {
		s.wait(time.Hour)
		s.wantMails()
	}
	if err := New(s.store, s, baseURL, s.time).TurnOff(t.Context(), offLink.FindStringSubmatch(text)[1]); err != nil {
		t.Errorf("the link in it: %v", err)
	}
}

func TestAServerThatNeverAnswersEndsTheRun(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	for i := range 5 {
		s.expect(s.user(fmt.Sprintf("user%d", i)), "2027-03-05")
	}
	s.at("2027-03-05 12:00:00")
	s.send = func(context.Context, mail.Message) error { return mail.ErrMaybeSent }
	if err := s.run(); err == nil || s.tries != 3 {
		t.Errorf("%d tries, %v", s.tries, err)
	}
}

func TestAnAddressThatTakesNoMailsIsNotTriedAgain(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	for i := range 5 {
		gone := s.user(fmt.Sprintf("gone%d", i))
		s.expect(gone, "2027-03-05")
		s.expect(gone, "2027-03-05")
	}
	s.expect(s.user("omar"), "2027-03-05")
	s.at("2027-03-05 12:00:00")
	s.send = func(_ context.Context, m mail.Message) error {
		if strings.HasPrefix(m.To, "gone") {
			return fmt.Errorf("refused: %w", mail.ErrNoMailbox)
		}
		return nil
	}
	s.wantMails("omar")
	if s.tries != 6 {
		t.Errorf("%d tries, want one for each user", s.tries)
	}
	for range 10 {
		s.wait(time.Hour)
		s.wantMails()
	}
	if s.tries != 11 {
		t.Errorf("%d tries, want one for each prediction", s.tries)
	}
}

// The clock of a server can be wrong for a while.
func TestMailsFromTheFutureDoNotCount(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	want := []string{}
	for range 10 {
		s.expect(omar, "2028-03-05")
		want = append(want, "omar")
	}
	s.expect(omar, "2027-03-05")
	s.at("2028-03-05 12:00:00")
	s.wantMails(want...)
	s.at("2027-03-05 12:00:00")
	s.wantMails("omar")
}

// Whoever changes the day, or takes a result back, has just looked at it.
func TestNoMailForADayThatHadBegunWhenItWasSet(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	moved := s.expect(omar, "2027-06-01")
	taken := s.expect(omar, "2027-03-05")
	s.at("2027-03-04 08:00:00")
	result := claims.NewResult{Outcome: claims.Nullable[int64]{Given: true}, KnownOn: "2027-03-04"}
	if _, err := s.claims.SetResult(t.Context(), omar.ID, taken.ID, result); err != nil {
		t.Fatal(err)
	}
	s.at("2027-03-06 11:00:00")
	s.change(omar, moved, day("2027-03-05"))
	if _, err := s.claims.ClearResult(t.Context(), omar.ID, taken.ID); err != nil {
		t.Fatal(err)
	}
	s.wantMails()
	if err := s.store.Read(t.Context(), func(tx *store.Tx) error {
		records, err := tx.RecordsOf(omar)
		if len(records.Reminders) != 0 {
			t.Errorf("the export tells of mails: %+v", records.Reminders)
		}
		return err
	}); err != nil {
		t.Fatal(err)
	}

	// It does not count as a mail, and another day reminds again
	for range 10 {
		s.expect(omar, "2027-03-06")
	}
	s.change(omar, moved, day("2027-03-07"))
	s.at("2027-03-06 12:00:00")
	if err := s.run(); err != nil || len(s.sent()) != 10 {
		t.Errorf("not 10 mails, %v", err)
	}
	s.at("2027-03-07 12:00:00")
	s.wantMails("omar")
}

// An edit before the day has begun, or of something else, takes no mail away.
func TestAnEditKeepsTheMail(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	c := s.expect(omar, "2027-06-01")
	s.at("2027-03-05 11:59:59")
	s.change(omar, c, day("2027-03-05"))
	s.at("2027-03-05 12:00:00")
	s.change(omar, c, claims.Change{Text: &c.ID, ExpectedOn: day("2027-03-05").ExpectedOn})
	s.wantMails("omar")
}

// A mail that is on its way is finished, as nobody could tell later whether it has arrived.
func TestAStopDuringAMail(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	for i := range 3 {
		s.expect(s.user(fmt.Sprintf("user%d", i)), "2027-03-05")
	}
	s.at("2027-03-05 12:00:00")
	ctx, stop := context.WithCancel(t.Context())
	s.send = func(ctx context.Context, _ mail.Message) error {
		stop()
		return ctx.Err()
	}
	if err := New(s.store, s, baseURL, s.time).SendDue(ctx); err != nil {
		t.Errorf("error %v", err)
	}
	if got := s.sent(); len(got) != 1 {
		t.Errorf("mails to %q, want one", got)
	}
	s.send = nil
	if err := s.run(); err != nil || len(s.sent()) != 2 {
		t.Errorf("not the two others after the restart, %v", err)
	}
}

// The database is closed soon after a stop. If nobody wrote down before that the mail did not go out, it would
// count as sent.
func TestAStopDoesNotWaitForeverForAMail(t *testing.T) {
	defer func(before time.Duration) { finishTime = before }(finishTime)
	finishTime = 50 * time.Millisecond
	s := newSite(t, "2027-03-01 08:00:00")
	s.expect(s.user("omar"), "2027-03-05")
	s.at("2027-03-05 12:00:00")
	ctx, stop := context.WithCancel(t.Context())
	s.send = func(ctx context.Context, _ mail.Message) error {
		stop()
		select {
		case <-ctx.Done():
			return errors.New("cut off")
		case <-time.After(5 * time.Second):
			return errors.New("still waiting")
		}
	}
	if err := New(s.store, s, baseURL, s.time).SendDue(ctx); err == nil || !strings.Contains(err.Error(), "cut off") {
		t.Errorf("got %v", err)
	}
	s.send = nil
	s.wantMails("omar")
}

func TestNobodyGetsAPileOfMails(t *testing.T) {
	s := newSite(t, "2026-12-01 08:00:00")
	omar := s.user("omar")
	for range 13 {
		s.expect(omar, "2026-12-31")
	}
	s.expect(s.user("baani"), "2026-12-31")
	s.at("2026-12-31 12:00:00")
	if err := s.run(); err != nil {
		t.Fatal(err)
	}
	if got := s.sent(); len(got) != 11 || got[0] != "baani" {
		t.Errorf("mails to %q, want 10 to omar and one to baani", got)
	}
	s.wait(23 * time.Hour)
	s.wantMails()
	s.wait(time.Hour)
	s.wantMails("omar", "omar", "omar")
}

// The mail account sends 500 a day. Whoever cannot log in is worse off than somebody without a reminder.
func TestRemindersLeaveMailsForLogins(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	for i := range 8 {
		s.expect(s.user(fmt.Sprintf("user%d", i)), "2027-03-05")
	}
	s.at("2027-03-05 12:00:00")
	logins := func(n int) {
		t.Helper()
		if err := s.store.Write(t.Context(), func(tx *store.Tx) error {
			for range n {
				id := rand.Text()
				if err := tx.AddConfirmation(store.Confirmation{
					ID: id, Purpose: "login", Email: id + "@example.org", CodeHash: []byte{0}, CreatedAt: s.time(),
				}); err != nil {
					return err
				}
			}
			return nil
		}); err != nil {
			t.Fatal(err)
		}
	}
	logins(295)
	for range 2 {
		if err := s.run(); err != nil {
			t.Fatal(err)
		}
	}
	if got := len(s.sent()); got != 5 {
		t.Fatalf("%d reminders after 295 other mails, want 5", got)
	}
	logins(199)
	service := auth.New(s.store, s, baseURL, s.time)
	if _, err := service.StartLogin(t.Context(), "omar@example.org", "browser"); err != nil {
		t.Errorf("login after the reminders: %v", err)
	}
	if _, err := service.StartLogin(t.Context(), "omar@example.org", "browser"); !errors.Is(err, auth.ErrTooManyToday) {
		t.Errorf("%v: reminders do not count for the limit of the mail account", err)
	}
	s.sent()

	s.wait(24 * time.Hour)
	if err := s.run(); err != nil {
		t.Fatal(err)
	}
	if got := len(s.sent()); got != 3 {
		t.Errorf("%d mails on the next day, want the 3 others", got)
	}
}

var offLink = regexp.MustCompile(`https://howsure\.example/reminders#(\w{26})\n`)

func TestTheMailLeadsToTheClaimAndTurnsRemindersOff(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar, baani := s.user("omar"), s.user("baani")
	c := s.expect(omar, "2027-03-05")
	s.at("2027-03-05 12:00:00")
	if err := s.run(); err != nil {
		t.Fatal(err)
	}
	m := s.mails[0]
	if strings.Contains(m.Subject+m.Body, c.Text) {
		t.Errorf("somebody else may see the screen of the phone: %+v", m)
	}
	for _, part := range []string{baseURL + "/claims/" + c.ID + "\n", "prediction", "5 March 2027"} {
		if !strings.Contains(m.Body, part) {
			t.Errorf("no %q in %s", part, m.Body)
		}
	}
	found := offLink.FindStringSubmatch(m.Body)
	if found == nil {
		t.Fatalf("no link to turn it off in %s", m.Body)
	}

	r := New(s.store, s, baseURL, s.time)
	if err := r.TurnOff(t.Context(), found[1]+"x"); !errors.Is(err, ErrOver) {
		t.Errorf("wrong link: %v", err)
	}
	wants := func(user store.User) bool {
		t.Helper()
		if err := s.store.Read(t.Context(), func(tx *store.Tx) (err error) {
			user, err = tx.User(user.ID)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		return user.RemindResult
	}
	if !wants(omar) {
		t.Error("turned off with a wrong link")
	}
	s.wait(keep - time.Hour)
	if err := r.CleanUp(t.Context(), s.time(), s.time()); err != nil {
		t.Fatal(err)
	}
	for range 2 { // people click twice
		if err := r.TurnOff(t.Context(), found[1]); err != nil {
			t.Error(err)
		}
	}
	if wants(omar) || !wants(baani) {
		t.Errorf("omar %t, baani %t", wants(omar), wants(baani))
	}
	s.wait(time.Hour)
	if err := r.CleanUp(t.Context(), s.time(), s.time()); err != nil {
		t.Fatal(err)
	}
	if err := r.TurnOff(t.Context(), found[1]); !errors.Is(err, ErrOver) {
		t.Errorf("after the clean-up: %v", err)
	}
}

func TestTheMailOfAWagerSaysSo(t *testing.T) {
	s := newSite(t, "2027-03-01 08:00:00")
	omar := s.user("omar")
	c := s.expect(omar, "2027-03-05")
	numbers := claims.Numbers{Probabilities: []int64{7000, 3000}}
	if _, err := s.claims.AddRound(t.Context(), omar.ID, c.ID, claims.NewRound{
		Stakes: "eur", Own: claims.Bet{Numbers: numbers, MaxBet: 100},
		Guests: []claims.Guest{{Name: "Tom", Bet: claims.Bet{Numbers: numbers, MaxBet: 100}}},
	}); err != nil {
		t.Fatal(err)
	}
	s.at("2027-03-05 12:00:00")
	if err := s.run(); err != nil {
		t.Fatal(err)
	}
	if text := s.mails[0].Subject + s.mails[0].Body; !strings.Contains(text, "wager") || strings.Contains(text, "Tom") {
		t.Errorf("mail: %s", text)
	}
}
