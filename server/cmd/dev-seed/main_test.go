package main

import (
	"bytes"
	"database/sql"
	"fmt"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type devSite struct {
	t   *testing.T
	cfg config
	now time.Time
}

func newDevSite(t *testing.T) *devSite {
	t.Parallel()
	return &devSite{t, config{
		dir:     t.TempDir(),
		baseURL: "http://localhost:5173",
		make:    "DEV_DIR='/else/where' make",
	}, time.Now()}
}

func (d *devSite) seed() (output string) {
	d.t.Helper()
	output, err := seed(d.t.Context(), d.cfg, d.now)
	if err != nil {
		d.t.Fatal(err)
	}
	return output
}

// open gives the packages of the server, as if it ran beside dev-seed.
func (d *devSite) open() (*store.Store, *auth.Auth, *claims.Claims) {
	d.t.Helper()
	s, err := store.Open(d.t.Context(), d.cfg.db())
	if err != nil {
		d.t.Fatal(err)
	}
	d.t.Cleanup(func() { _ = s.Close() })
	now := func() time.Time { return d.now }
	return s, auth.New(s, &mailbox{}, d.cfg.baseURL, now), claims.New(s, now)
}

func (d *devSite) texts(c *claims.Claims, user int64) []string {
	d.t.Helper()
	texts := []string{}
	for _, wagers := range []bool{false, true} {
		list, err := c.List(d.t.Context(), user, wagers)
		if err != nil {
			d.t.Fatal(err)
		}
		for _, claim := range list {
			texts = append(texts, claim.Text)
		}
	}
	slices.Sort(texts)
	return texts
}

func tokens(output string) (found []string) {
	for _, match := range regexp.MustCompile(`http://localhost:5173/login#(\w+)`).FindAllStringSubmatch(output, -1) {
		found = append(found, match[1])
	}
	return found
}

func TestSeedTwice(t *testing.T) {
	d := newDevSite(t)
	s, logins, service := d.open()

	// The user has been here before
	var stranger store.User
	if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
		stranger, err = tx.EnsureUser("omar@howsure.example", d.now)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	draft := claims.Draft{Text: "My own", Outcomes: []string{"Yes", "No"},
		Numbers: claims.Numbers{Probabilities: []int64{7000, 3000}}}
	if _, err := service.Create(t.Context(), stranger.ID, draft); err != nil {
		t.Fatal(err)
	}

	first := d.seed()
	links := tokens(first)
	if len(links) != 4 {
		t.Fatalf("links %v in:\n%s", links, first)
	}
	var users []store.User
	var sessions []string
	for _, link := range links {
		session, user, err := logins.LoginWithToken(t.Context(), link)
		if err != nil {
			t.Fatal(err)
		}
		users, sessions = append(users, user), append(sessions, session)
	}
	if users[0].Username != "mia-demo" || users[1].Username != "ben-demo" || users[2].Username != "" {
		t.Errorf("users %+v", users)
	}
	var before [][]string
	for _, user := range users {
		before = append(before, d.texts(service, user.ID))
	}
	if len(before[0]) < 25 || len(before[1]) < 2 || len(before[2]) != 0 {
		t.Errorf("%d, %d and %d claims", len(before[0]), len(before[1]), len(before[2]))
	}
	stats, err := service.Stats(t.Context(), users[0].ID)
	if err != nil || len(stats.Claims) < 12 {
		t.Errorf("not enough for the statistics: %+v, %v", stats, err)
	}

	// The tester plays with the accounts
	if _, err := service.Create(t.Context(), users[0].ID, draft); err != nil {
		t.Fatal(err)
	}
	for _, username := range []string{"ben-demo", "zoe-demo"} { // zoe is there already
		if _, err := service.Block(t.Context(), users[0].ID, username); err != nil {
			t.Fatal(err)
		}
	}
	newbie := "newbie"
	if _, err := logins.SetNames(t.Context(), users[2], &newbie, nil); err != nil {
		t.Fatal(err)
	}
	if _, err := service.Create(t.Context(), users[2].ID, draft); err != nil {
		t.Fatal(err)
	}

	// Zoe has a group with the stranger, who keeps it, and one of her own
	circles := groups.New(s, func() time.Time { return d.now })
	for _, name := range []string{"Of strangers", "Only for now"} {
		made, err := circles.Create(t.Context(), users[3].ID, name)
		if err != nil {
			t.Fatal(err)
		}
		if name == "Only for now" {
			continue
		}
		linked, err := circles.NewLink(t.Context(), users[3].ID, made.ID)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := circles.Join(t.Context(), stranger.ID, linked.Link.Token); err != nil {
			t.Fatal(err)
		}
	}

	second := d.seed()
	if list, err := circles.List(t.Context(), stranger.ID); err != nil || len(list) != 1 || !list[0].Admin || list[0].Members != 1 {
		t.Errorf("groups of the stranger: %+v, %v", list, err)
	}
	if list, err := circles.List(t.Context(), users[3].ID); err != nil || len(list) != 2 {
		t.Errorf("groups of Zoe: %+v, %v", list, err)
	}
	for i, user := range users {
		if after := d.texts(service, user.ID); !slices.Equal(before[i], after) {
			t.Errorf("%s: before %q, after %q", user.Email, before[i], after)
		}
		again, _, err := logins.Session(t.Context(), sessions[i])
		if err != nil || again != user {
			t.Errorf("session of %+v: %+v, %v", user, again, err)
		}
	}
	if own := d.texts(service, stranger.ID); !slices.Equal(own, []string{"My own"}) {
		t.Errorf("claims of the stranger: %q", own)
	}
	own := 2 // of the tester
	for _, a := range accounts {
		own += len(a.claims)
		for _, c := range a.claims {
			if c.copied != nil {
				own++
			}
		}
	}
	if want := fmt.Sprintf("%d claims", own); !strings.Contains(second, want) {
		t.Errorf("does not say that it replaced %s:\n%s", want, second)
	}
}

func TestThereAreWagersOfEachKind(t *testing.T) {
	d := newDevSite(t)
	_, logins, service := d.open()
	_, mia, err := logins.LoginWithToken(t.Context(), tokens(d.seed())[0])
	if err != nil {
		t.Fatal(err)
	}
	var openStakes []string
	paid, late, cancelled, changed, copied, left, most := 0, 0, 0, 0, 0, 0, 0
	list, err := service.List(t.Context(), mia.ID, true)
	if err != nil {
		t.Fatal(err)
	}
	for _, c := range list {
		wager, err := service.Get(t.Context(), mia.ID, c.ID)
		if err != nil {
			t.Fatal(err)
		}
		if len(wager.Rounds) > 0 && wager.Rounds[0].CancelledAt != nil {
			cancelled++
		} else if len(wager.Rounds) > 0 && !wager.Rounds[0].Counts {
			late++
		}
		most = max(most, len(wager.Rounds))
		changed += len(wager.Versions)
		if c.Left {
			left++
		}
		if wager.LogMovedTo != nil {
			copied++
			if mine, err := service.Get(t.Context(), mia.ID, *wager.LogMovedTo); err != nil || len(mine.Entries) != 4 {
				t.Errorf("copy %+v, %v", mine, err)
			}
		}
		if wager.Result == nil {
			openStakes = append(openStakes, *wager.Stakes)
		} else if len(wager.Settlements) > 1 {
			paid++
		}
	}
	slices.Sort(openStakes)
	if !slices.Equal(openStakes, []string{"cookies", "cookies", "cookies", "cookies", "cookies", "cookies", "eur", "eur", "eur", "eur", "eur", "eur", "eur", "eur", "eur", "hugs"}) || paid == 0 {
		t.Errorf("open wagers for %q, %d with several settlements", openStakes, paid)
	}
	if most != 3 {
		t.Errorf("%d rounds at most", most)
	}
	if late != 1 || cancelled != 1 || changed != 1 || copied != 1 || left != 1 {
		t.Errorf("%d rounds that do not count, %d cancelled ones, %d changed texts, %d copies, %d left", late, cancelled, changed, copied, left)
	}
}

// What Mia and Ben see of their common wagers, and of whom Mia has blocked
func TestWagersBetweenAccounts(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	for range 2 { // the second run finds the block and the common wagers
		_, logins, service := d.open()
		links := tokens(d.seed())
		tasks := map[int]claims.Tasks{}
		var mia store.User
		for i := range 2 {
			_, user, err := logins.LoginWithToken(t.Context(), links[i])
			if err != nil {
				t.Fatal(err)
			}
			if tasks[i], err = service.Tasks(t.Context(), user.ID); err != nil {
				t.Fatal(err)
			}
			if i == 0 {
				mia = user
			}
		}
		for i, want := range [][2]int{{1, 3}, {0, 4}} {
			if got := [2]int{len(tasks[i].Invitations), len(tasks[i].Rounds)}; got != want {
				t.Errorf("%s has %v invitations and waiting rounds, want %v", accounts[i].email, got, want)
			}
		}
		if !slices.ContainsFunc(tasks[0].Rounds, func(c claims.Summary) bool { return c.Asked }) {
			t.Error("no round waits for Mia")
		}
		asked, disputed, toCancel, toChange, toShare := 0, 0, 0, 0, 0
		for _, c := range tasks[0].Proposals {
			if c.Proposals[0].Kind == store.CancelProposal {
				toCancel++
			} else if c.Proposals[0].Kind == store.ChangeProposal {
				toChange++
			} else if c.Proposals[0].Kind == store.ShareProposal {
				toShare++
			} else if c.Proposals[0].Disputed {
				disputed++
			} else if !c.Proposals[0].Voted {
				asked++
			}
		}
		if asked != 1 || disputed != 1 || toCancel != 1 || toChange != 1 || toShare != 1 {
			t.Errorf("Mia has %d results to agree to, %d disputed ones, %d rounds to cancel, %d texts to change, %d groups to agree to", asked, disputed, toCancel, toChange, toShare)
		}
		if got := tasks[0].Invitations[0].Inviter.Username; got == nil || *got != "ben-demo" {
			t.Errorf("invited by %v", got)
		}
		payments, err := service.Payments(t.Context(), mia.ID)
		if err != nil {
			t.Fatal(err)
		}
		if i := slices.IndexFunc(payments.Payments, func(p claims.Payment) bool { return strings.HasPrefix(p.Text, "Our pear tree") }); i < 0 ||
			payments.Payments[i].ToGet || payments.Payments[i].MayMark {
			t.Errorf("nothing to pay after a correction: %+v", payments)
		}
		if !slices.ContainsFunc(payments.Payments, func(p claims.Payment) bool { return p.Kind == "deleted" && !p.ToGet && p.MayMark }) {
			t.Errorf("Mia does not owe anything to a deleted account: %+v", payments.Payments)
		}
		if len(payments.ForOthers) != 1 || *payments.ForOthers[0].From.Username != "ben-demo" || *payments.ForOthers[0].To.Name != "Nora" {
			t.Errorf("Ben does not have to pay Nora: %+v", payments.ForOthers)
		}
		if tasks[0].Payments.ToGet == 0 || tasks[0].Payments.ToPay == 0 {
			t.Errorf("open payments: %+v", tasks[0].Payments)
		}
		if blocked, err := service.Blocked(t.Context(), mia.ID); err != nil || len(blocked) != 1 || *blocked[0].Username != "zoe-demo" {
			t.Errorf("blocked %+v, %v", blocked, err)
		}
	}
}

func TestGroupsWithEachRole(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	of := func(email string) (texts []string) {
		var user store.User
		if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
			user, err = tx.EnsureUser(email, d.now)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		all := groups.New(s, func() time.Time { return d.now })
		list, err := all.List(t.Context(), user.ID)
		if err != nil {
			t.Fatal(err)
		}
		for _, g := range list {
			view, err := all.Get(t.Context(), user.ID, g.ID)
			if err != nil {
				t.Fatal(err)
			}
			texts = append(texts, fmt.Sprintf("%s: %d, admin %v, link %v", g.Name, g.Members, g.Admin, view.Link != nil))
		}
		return texts
	}
	for email, want := range map[string][]string{
		"mia@demo.example": {
			"Family: 1, admin true, link false", "Match days: 3, admin false, link false", "Quiz night: 2, admin true, link false", "Tuesday choir: 3, admin true, link true",
		},
		"ben@demo.example": {"Match days: 3, admin true, link false", "Quiz night: 2, admin true, link false", "Tuesday choir: 3, admin false, link false"},
		"zoe@demo.example": {"Match days: 3, admin false, link false", "Tuesday choir: 3, admin false, link false"},
	} {
		if got := of(email); !slices.Equal(got, want) {
			t.Errorf("%s: %q, want %q", email, got, want)
		}
	}
}

func TestTheServerSendsOneInvitation(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	var inbox mailbox
	if err := reminders.NewInvitations(s, &inbox, d.cfg.baseURL, func() time.Time { return d.now }).SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if inbox.count != 1 || !strings.Contains(inbox.body, "ben-demo invites you") {
		t.Errorf("%d mails, the last one: %s", inbox.count, inbox.body)
	}
}

// About a result, another text and a group
func TestTheServerSendsOneMailOfEachKind(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	var inbox mailbox
	if err := reminders.NewResults(s, &inbox, d.cfg.baseURL, func() time.Time { return d.now }).SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if inbox.count != 3 || !strings.Contains(inbox.body, "ben-demo") {
		t.Errorf("%d mails, the last one: %s", inbox.count, inbox.body)
	}
}

// The server may start right after it. One mail is an example of a reminder, more would be a nuisance.
func TestTheServerSendsAtMostOneReminder(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	var inbox mailbox
	d.now = time.Date(d.now.Year(), d.now.Month(), d.now.Day(), 23, 0, 0, 0, time.UTC)
	mails := reminders.New(s, &inbox, d.cfg.baseURL, func() time.Time { return d.now })
	if err := mails.SendDue(t.Context()); err != nil {
		t.Fatal(err)
	}
	if inbox.count != 1 {
		t.Errorf("%d reminders", inbox.count)
	}
}

func TestTheNextRunRepairsOneThatStopped(t *testing.T) {
	d := newDevSite(t)
	s, logins, service := d.open()
	d.seed()
	d.sql(`CREATE TRIGGER stop BEFORE INSERT ON claims WHEN NEW.text = 'It will be a girl'
		BEGIN SELECT RAISE(ABORT, 'power cut'); END`)
	if _, err := (&seeder{Store: s, cfg: d.cfg, today: d.now}).run(t.Context()); err == nil {
		t.Fatal("it did not stop")
	}
	d.sql("DROP TRIGGER stop")

	links := tokens(d.seed())
	if len(links) != 4 {
		t.Fatalf("links %v", links)
	}
	for i, link := range links {
		_, user, err := logins.LoginWithToken(t.Context(), link)
		if err != nil {
			t.Fatal(err)
		}
		want := []string{}
		for j, a := range accounts {
			for _, c := range a.claims {
				takesPart := c.bet != nil && slices.ContainsFunc(c.bet.places, func(p place) bool {
					return p.email == user.Email && p.says != nil
				})
				if i == j || takesPart {
					text := c.text
					if n := c.changed; n != nil && len(n.votes) > 0 {
						text = n.text
					}
					want = append(want, text)
					if i == j && c.copied != nil {
						want = append(want, text)
					}
				}
			}
		}
		slices.Sort(want)
		if got := d.texts(service, user.ID); !slices.Equal(got, want) {
			t.Errorf("%s has %q, want %q", user.Email, got, want)
		}
	}
}

func TestLinksLastForDaysWithoutLockingTheAddressOut(t *testing.T) {
	d := newDevSite(t)
	var output string
	for range 4 { // more often than an address gets mails in an hour
		output = d.seed()
	}
	_, logins, _ := d.open()
	for range 2 {
		if _, err := logins.StartLogin(t.Context(), "mia@demo.example", "browser"); err != nil {
			t.Errorf("no mail: %v", err)
		}
	}
	d.now = d.now.Add(6 * 24 * time.Hour)
	if _, _, err := logins.LoginWithToken(t.Context(), tokens(output)[0]); err != nil {
		t.Errorf("after six days: %v", err)
	}
	if _, err := logins.StartLogin(t.Context(), "mia@demo.example", "browser"); err != nil {
		t.Errorf("no mail with the used link: %v", err)
	}
}

func TestSeedAtAnyTimeOfTheDay(t *testing.T) {
	for _, clock := range []string{"00:00:01", "23:59:59"} {
		t.Run(clock, func(t *testing.T) {
			d := newDevSite(t)
			var err error
			// The clock changed the night before
			d.now, err = time.ParseInLocation(time.DateTime, "2027-03-29 "+clock, time.Local)
			if err != nil {
				t.Fatal(err)
			}
			d.seed()
		})
	}
}

func TestAccountsThatAreThere(t *testing.T) {
	d := newDevSite(t)
	s, logins, _ := d.open()
	for email, name := range map[string]string{"stranger@howsure.example": "ben-demo", "mia@demo.example": "mia"} {
		var user store.User
		if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
			user, err = tx.EnsureUser(email, d.now)
			return err
		}); err != nil {
			t.Fatal(err)
		}
		if _, err := logins.SetNames(t.Context(), user, &name, nil); err != nil {
			t.Fatal(err)
		}
	}
	for range 2 {
		output := d.seed()
		for i, line := range []string{"mia ", "ben-demo-2 ", "(new) "} {
			if !strings.Contains(output, "\n"+line) {
				t.Errorf("no %q in:\n%s", line, output)
			}
			_, user, err := logins.LoginWithToken(t.Context(), tokens(output)[i])
			if err != nil || i < 2 && user.Username != strings.TrimSpace(line) {
				t.Errorf("%q: user %+v, %v", line, user, err)
			}
		}
		if !strings.Contains(output, "DEV_DIR='/else/where' make dev-accounts") {
			t.Errorf("does not say how to start the app with this folder:\n%s", output)
		}
	}
}

// sql changes the database as the server would never do it.
func (d *devSite) sql(statement string) {
	d.t.Helper()
	db, err := sql.Open("sqlite", d.cfg.db())
	if err != nil {
		d.t.Fatal(err)
	}
	if _, err := db.Exec(statement); err != nil {
		d.t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		d.t.Fatal(err)
	}
}

func TestStatisticsOfSQLiteAreNoDifference(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	d.sql("ANALYZE")
	d.seed()
}

func TestAnotherDatabaseStaysAsItIs(t *testing.T) {
	d := newDevSite(t)
	d.sql("CREATE TABLE photos (id INTEGER); PRAGMA user_version = 0")
	before, err := os.ReadFile(d.cfg.db())
	if err != nil {
		t.Fatal(err)
	}
	if _, err := seed(t.Context(), d.cfg, d.now); err == nil {
		t.Error("no error")
	}
	after, err := os.ReadFile(d.cfg.db())
	if err != nil || !bytes.Equal(before, after) {
		t.Errorf("the database has changed, %v", err)
	}
}

func TestNoAdviceToDeleteWithoutNeed(t *testing.T) {
	d := newDevSite(t)
	if err := os.WriteFile(d.cfg.db(), []byte(strings.Repeat("Dear diary, ", 100)), 0o600); err != nil {
		t.Fatal(err)
	}
	_, err := seed(t.Context(), d.cfg, d.now)
	if err == nil || strings.Contains(err.Error(), "delete") {
		t.Errorf("error %v", err)
	}
}

func TestOldTables(t *testing.T) {
	d := newDevSite(t)
	s, _, _ := d.open()
	if err := s.Close(); err != nil {
		t.Fatal(err)
	}
	d.sql("ALTER TABLE entries DROP COLUMN note")
	_, err := seed(t.Context(), d.cfg, d.now)
	if err == nil || !strings.Contains(err.Error(), "rm -f") || !strings.Contains(err.Error(), "everything in it") {
		t.Errorf("error %v", err)
	}
}

func TestWhatGroupsSee(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	var mia store.User
	if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
		mia, err = tx.EnsureUser("mia@demo.example", d.now)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	all, service := groups.New(s, func() time.Time { return d.now }), claims.New(s, func() time.Time { return d.now })
	list, err := all.List(t.Context(), mia.ID)
	if err != nil {
		t.Fatal(err)
	}
	seen := map[string]string{}
	for _, g := range list {
		view, err := all.Get(t.Context(), mia.ID, g.ID)
		if err != nil {
			t.Fatal(err)
		}
		own, deleted, wagers, waiting, disputed := 0, 0, 0, 0, 0
		for _, c := range view.Shared {
			found, err := service.Get(t.Context(), mia.ID, c.ID)
			if err != nil {
				t.Fatal(err)
			}
			if found.TakesPart {
				own++
			}
			if c.Wager != nil {
				wagers++
				if c.Wager.Waiting {
					waiting++
				}
				if c.Wager.Disputed {
					disputed++
				}
			}
			deleted += len(found.DeletedEntries)
		}
		seen[g.Name] = fmt.Sprintf("%d, own %d, deleted entries %d, withdrawn %d, wagers %d, waiting %d, disputed %d",
			len(view.Shared), own, deleted, len(view.Withdrawn), wagers, waiting, disputed)
	}
	for name, want := range map[string]string{
		"Tuesday choir": "7, own 2, deleted entries 1, withdrawn 1, wagers 5, waiting 2, disputed 1",
		"Quiz night":    "2, own 1, deleted entries 0, withdrawn 0, wagers 0, waiting 0, disputed 0",
		"Family":        "0, own 0, deleted entries 0, withdrawn 0, wagers 0, waiting 0, disputed 0",
	} {
		if seen[name] != want {
			t.Errorf("%s: %s, want %s", name, seen[name], want)
		}
	}
}

// One group has what the page of the rankings can show, also somebody with too few results.
func TestAGroupHasRankings(t *testing.T) {
	d := newDevSite(t)
	d.seed()
	s, _, _ := d.open()
	var zoe store.User
	if err := s.Write(t.Context(), func(tx *store.Tx) (err error) {
		zoe, err = tx.EnsureUser("zoe@demo.example", d.now)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	all := groups.New(s, func() time.Time { return d.now })
	list, err := all.List(t.Context(), zoe.ID)
	if err != nil {
		t.Fatal(err)
	}
	i := slices.IndexFunc(list, func(g groups.Summary) bool { return g.Name == matchDays })
	rankings, err := all.Rankings(t.Context(), zoe.ID, list[i].ID)
	if err != nil {
		t.Fatal(err)
	}
	for table, want := range map[*groups.Table][]string{
		&rankings.AllTime.Wagers:      {"Mia ranked 6", "Ben ranked 6", "Zoe 4"},
		&rankings.AllTime.Predictions: {"Mia ranked 10", "Ben ranked 10", "Zoe 0"},
	} {
		var got []string
		for _, p := range table.Places {
			text := *p.Name
			if p.Rank != nil {
				text += " ranked"
			}
			got = append(got, fmt.Sprintf("%s %d", text, p.Count))
		}
		if !slices.Equal(got, want) {
			t.Errorf("%q, want %q", got, want)
		}
	}
}
