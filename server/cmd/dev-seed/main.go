// Fills the local development database with demo accounts and predictions, and prints links to log in.
//
// It uses the packages of the server with a clock in the past, so the demo data follows the same rules
// as real data. It changes nothing but the demo accounts.
package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"io/fs"
	"math"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type config struct {
	dir     string // as in the Makefile
	baseURL string
	make    string // how to call make for this folder
}

func (c config) db() string { return filepath.Join(c.dir, "db") }

func main() {
	cfg := config{os.Getenv("DEV_DIR"), os.Getenv("HOWSURE_BASE_URL"), "make"}
	if !filepath.IsAbs(cfg.dir) || cfg.baseURL == "" {
		fmt.Fprintln(os.Stderr, "Run this with: make dev-seed")
		os.Exit(1)
	}
	if usual, err := filepath.Abs("../tmp/dev"); err != nil || cfg.dir != usual {
		cfg.make = fmt.Sprintf("DEV_DIR='%s' make", cfg.dir)
	}
	report, err := seed(context.Background(), cfg, time.Now())
	if err != nil {
		fmt.Fprintf(os.Stderr, "dev-seed: %v\n", err)
		os.Exit(1)
	}
	fmt.Print(report)
}

// mailpitURL is where the mails of the development server are, see scripts/mailpit.sh.
const mailpitURL = "http://localhost:8025"

// linkLife is for people who come back to the printed links later.
const linkLife = 7 * 24 * time.Hour

// seed returns what to tell the user.
func seed(ctx context.Context, cfg config, now time.Time) (report string, err error) {
	if err := checkTables(ctx, cfg.db()); err != nil {
		return "", err
	}
	data, err := store.Open(ctx, cfg.db())
	if err != nil {
		return "", err
	}
	report, err = (&seeder{Store: data, cfg: cfg, today: now}).run(ctx)
	return report, errors.Join(err, data.Close())
}

type seeder struct {
	*store.Store
	cfg   config
	today time.Time
	clock time.Time // where the seeder is in the past
}

func (s *seeder) now() time.Time { return s.clock }

// run is not one transaction, as each action of the server is one of its own. If it stops in between,
// the next run replaces what is there.
func (s *seeder) run(ctx context.Context) (report string, err error) {
	if err := s.forgetLogins(ctx); err != nil {
		return "", err
	}
	var users []store.User
	for _, a := range accounts {
		user, err := s.user(ctx, a)
		if err != nil {
			return "", fmt.Errorf("%s: %w", a.email, err)
		}
		users = append(users, user)
	}
	deleted := 0
	for _, user := range users {
		n, err := s.deleteClaims(ctx, user.ID)
		if err != nil {
			return "", fmt.Errorf("%s: %w", user.Email, err)
		}
		deleted += n
		if err := s.Write(ctx, func(tx *store.Tx) (err error) {
			for _, other := range users {
				err = errors.Join(err, tx.Unblock(user.ID, other.ID))
			}
			return err
		}); err != nil {
			return "", fmt.Errorf("%s: %w", user.Email, err)
		}
	}
	circles := groups.New(s.Store, s.now)
	for _, user := range users { // their groups go with the last of them; other people keep theirs
		if err := s.Write(ctx, func(tx *store.Tx) error { return circles.RemoveUser(tx, user.ID) }); err != nil {
			return "", fmt.Errorf("%s: %w", user.Email, err)
		}
	}
	for _, g := range groupsOfAll {
		if err := s.addGroup(ctx, circles, users, g); err != nil {
			return "", fmt.Errorf("group %q: %w", g.name, err)
		}
	}
	service := claims.New(s.Store, s.now)
	var lines strings.Builder
	for i, a := range accounts {
		user := users[i]
		for i, c := range a.claims {
			if err := s.addClaim(ctx, service, users, user.ID, i, c); err != nil {
				return "", fmt.Errorf("%s, %q: %w", a.email, c.text, err)
			}
		}
		if a.blocks != "" {
			if _, err := service.Block(ctx, user.ID, find(users, a.blocks).Username); err != nil {
				return "", fmt.Errorf("%s: %w", a.email, err)
			}
		}
		if a.deleted > 0 {
			if err := s.deleteAccount(ctx, service, user, a.deleted); err != nil {
				return "", fmt.Errorf("%s: %w", a.email, err)
			}
			continue
		}
		link, err := s.link(ctx, a.email)
		if err != nil {
			return "", fmt.Errorf("%s: %w", a.email, err)
		}
		name := user.Username
		if name == "" {
			name = "(new)"
		}
		fmt.Fprintf(&lines, "\n%-9s %s\n  %s\n  %s\n", name, a.email, a.about, link)
	}
	replaced := ""
	if deleted > 0 {
		replaced = fmt.Sprintf("It replaced the %d claims that the demo accounts had, also those you added to them"+
			" and those with other people.\n"+
			"Other accounts are as before.\n", deleted)
	}
	return fmt.Sprintf(`Demo data is in %s
%s%s
Start the app, if it is not running:
  %s dev-accounts
Then open a link. Each works once, until %s. To use two accounts at the same time, open
the second one in a private window.

To log in again, enter the address on %s/login
The code is in the newest mail on %s
Or run this command again: new data, new links.
`, s.cfg.db(), replaced, lines.String(), s.cfg.make, s.today.Add(linkLife).Format("2 January"), s.cfg.baseURL,
		mailpitURL), nil
}

// user returns the account and creates it if it is missing. An existing one stays with its name, so that
// a browser stays logged in.
func (s *seeder) user(ctx context.Context, a account) (user store.User, err error) {
	s.clock = s.today.AddDate(0, 0, -545)
	err = s.Write(ctx, func(tx *store.Tx) error {
		user, err = tx.EnsureUser(a.email, s.clock)
		return err
	})
	if err != nil || a.username == "" || user.Username != "" {
		return user, err
	}
	logins := auth.New(s.Store, nil, s.cfg.baseURL, s.now)
	named, err := logins.SetNames(ctx, user, &a.username, &a.name)
	for n := 2; errors.Is(err, auth.ErrUsernameTaken); n++ {
		other := fmt.Sprintf("%s-%d", a.username, n)
		named, err = logins.SetNames(ctx, user, &other, &a.name)
	}
	return named, err
}

// deleteClaims takes the claims of the user away, also from others who take part. The server lets nobody do that.
// What belongs to somebody else stays.
func (s *seeder) deleteClaims(ctx context.Context, user int64) (deleted int, err error) {
	err = s.Write(ctx, func(tx *store.Tx) error {
		ids, err := tx.ClaimIDsOf(user)
		if err != nil {
			return err
		}
		for _, id := range ids {
			c, err := tx.Claim(id)
			if err != nil {
				return err
			}
			if c.OwnerID != user {
				continue
			}
			if err := tx.DeleteClaim(id); err != nil {
				return err
			}
			deleted++
		}
		return nil
	})
	return deleted, err
}

func (s *seeder) addGroup(ctx context.Context, circles *groups.Groups, users []store.User, g group) error {
	s.clock = s.today.AddDate(0, 0, -g.ago)
	first := find(users, g.members[0]).ID
	view, err := circles.Create(ctx, first, g.name)
	if err != nil {
		return err
	}
	link, err := circles.NewLink(ctx, first, view.ID)
	if err != nil {
		return err
	}
	for _, email := range g.members[1:] {
		s.clock = s.clock.Add(time.Hour)
		joins := find(users, email).ID
		if view, err = circles.Join(ctx, joins, link.Link.Token); err != nil {
			return err
		}
		if slices.Contains(g.admins, email) {
			if _, err := circles.Appoint(ctx, first, view.ID, view.Members[len(view.Members)-1].ID); err != nil {
				return err
			}
		}
	}
	if g.link {
		s.clock = s.today.AddDate(0, 0, -2)
		_, err = circles.NewLink(ctx, first, view.ID)
	}
	return err
}

// deleteAccount does what the server does after the code from the mail. The next run gets another username, which
// nobody sees.
func (s *seeder) deleteAccount(ctx context.Context, service *claims.Claims, user store.User, ago int) error {
	s.clock = s.today.AddDate(0, 0, -ago)
	return s.Write(ctx, func(tx *store.Tx) error {
		return errors.Join(service.RemoveUser(tx, user.ID), tx.DeleteUser(user))
	})
}

func find(users []store.User, email string) store.User {
	return users[slices.IndexFunc(users, func(u store.User) bool { return u.Email == email })]
}

func (s *seeder) addClaim(ctx context.Context, service *claims.Claims, users []store.User, user int64, index int, c claim) error {
	// Not everything at the same time of the day, but always the same and never in the future
	timeOfDay := time.Duration(index*47%600+1) * time.Minute
	at := func(ago int) { s.clock = s.today.AddDate(0, 0, -ago).Add(-timeOfDay) }

	draft := claims.Draft{Text: c.text, Details: c.details, Outcomes: c.outcomes}
	if len(c.outcomes) == 0 {
		draft.Outcomes = []string{"Yes", "No"}
	}
	if c.due != nil {
		day := s.today.AddDate(0, 0, *c.due).Format(time.DateOnly)
		draft.ExpectedOn = &day
	}
	first, later := c.numbers[0], c.numbers[1:]
	at(first.ago)
	draft.Numbers = first.toAPI()
	view, err := service.Create(ctx, user, draft)
	if err != nil {
		return err
	}
	for _, sh := range c.shared {
		if err := s.share(ctx, service, user, view.ID, sh, at); err != nil {
			return err
		}
	}
	addNumbers := func(list []numbers) error {
		for _, n := range list {
			at(n.ago)
			if _, err := service.AddEntry(ctx, user, view.ID, claims.NewEntry{Numbers: n.toAPI()}); err != nil {
				return err
			}
		}
		return nil
	}
	if c.bet != nil {
		before := 0
		for before < len(later) && later[before].ago >= c.bet.own.ago {
			before++
		}
		if err := addNumbers(later[:before]); err != nil {
			return err
		}
		later = later[before:]
		at(c.bet.own.ago)
		round := c.bet.toAPI(users)
		for _, name := range c.bet.groups {
			group, err := s.groupOf(ctx, user, name)
			if err != nil {
				return err
			}
			round.Groups = append(round.Groups, group)
		}
		view, err := service.AddRound(ctx, user, view.ID, round)
		if err != nil {
			return err
		}
		for i, p := range c.bet.places {
			if p.says == nil {
				continue
			}
			at(p.says.ago)
			which, joins := claims.Invited{Token: view.Waiting.Invitations[i].Token}, find(users, p.email).ID
			offer, err := service.LookUp(ctx, joins, which)
			if err != nil {
				return err
			}
			said := claims.Bet{Numbers: p.says.toAPI(), MaxBet: hundredths(c.bet.most)}
			if _, err := service.Join(ctx, joins, claims.Joining{Invited: which, Terms: offer.Claim.Terms, Bet: said}); err != nil {
				return err
			}
		}
		for _, email := range c.bet.showing {
			with := shared{group: c.bet.groups[0], ago: c.bet.places[len(c.bet.places)-1].says.ago}
			if err := s.share(ctx, service, find(users, email).ID, view.ID, with, at); err != nil {
				return err
			}
		}
	}
	if c.bet != nil {
		for _, r := range c.bet.later {
			if err := s.addLaterRound(ctx, service, users, user, view.ID, r, at); err != nil {
				return err
			}
		}
	}
	if err := addNumbers(later); err != nil {
		return err
	}
	if c.deleted > 0 {
		at(c.deleted)
		now, err := service.Get(ctx, user, view.ID)
		if err != nil {
			return err
		}
		if _, err := service.DeleteEntry(ctx, user, view.ID, now.Entries[len(now.Entries)-1].ID); err != nil {
			return err
		}
	}
	if c.copied != nil {
		at(c.copied.ago)
		if view.ID, err = service.Copy(ctx, user, view.ID, claims.Key{}); err != nil {
			return err
		}
		return addNumbers(c.copied.says)
	}
	if c.left > 0 {
		at(c.left)
		_, err = service.Leave(ctx, user, view.ID, claims.Stamp{})
		return err
	}
	if c.result != nil {
		at(c.result.ago)
		if _, err = service.SetResult(ctx, user, view.ID, c.result.toAPI(view, s.today.Add(-timeOfDay))); err != nil {
			return err
		}
		return s.markReceived(ctx, service, users, view.ID, c.received, at)
	}
	votes := func(list []vote) error {
		for _, v := range list {
			at(v.ago)
			now, err := service.Get(ctx, find(users, v.by).ID, view.ID)
			if err != nil {
				return err
			}
			vote := claims.Vote{Agree: &v.agree}
			if _, err = service.SetVote(ctx, find(users, v.by).ID, view.ID, now.Proposals[0].ID, vote); err != nil {
				return err
			}
		}
		return nil
	}
	ask := func(asked cancelled, proposal claims.NewProposal) error {
		by := user
		if asked.by != "" {
			by = find(users, asked.by).ID
		}
		now, err := service.Get(ctx, by, view.ID)
		if err != nil {
			return err
		}
		at(asked.ago)
		proposal.Version = &now.Version
		if _, err := service.Propose(ctx, by, view.ID, proposal); err != nil {
			return err
		}
		return votes(asked.votes)
	}
	if c.cancelled != nil {
		return ask(*c.cancelled, claims.NewProposal{Kind: store.CancelProposal, Round: 1})
	}
	if n := c.changed; n != nil {
		return ask(n.cancelled, claims.NewProposal{Kind: store.ChangeProposal, Change: &claims.NewText{
			Text: n.text, Details: n.details, Outcomes: view.Outcomes,
		}})
	}
	if n := c.showing; n != nil {
		group, err := s.groupOf(ctx, find(users, n.by).ID, n.group)
		if err != nil {
			return err
		}
		return ask(n.cancelled, claims.NewProposal{Kind: store.ShareProposal, Share: &claims.NewShare{Group: group}})
	}
	if c.proposed == nil {
		return nil
	}
	propose := func(p proposed) error {
		proposer := user
		if p.by != "" {
			proposer = find(users, p.by).ID
		}
		at(p.ago)
		happened := p.toAPI(view, s.today.Add(-timeOfDay))
		proposal := claims.NewProposal{Kind: "result", Result: &claims.NewProposedResult{
			Outcome: happened.Outcome, KnownOn: happened.KnownOn, KnownAt: happened.KnownAt,
		}}
		if _, err := service.Propose(ctx, proposer, view.ID, proposal); err != nil {
			return err
		}
		return votes(p.votes)
	}
	if err := propose(*c.proposed); err != nil {
		return err
	}
	if err := s.markReceived(ctx, service, users, view.ID, c.received, at); err != nil || c.corrected == nil {
		return err
	}
	return propose(*c.corrected)
}

// groupOf finds a group of the user by its name.
func (s *seeder) groupOf(ctx context.Context, user int64, name string) (string, error) {
	list, err := groups.New(s.Store, s.now).List(ctx, user)
	if err != nil {
		return "", err
	}
	return list[slices.IndexFunc(list, func(g groups.Summary) bool { return g.Name == name })].ID, nil
}

// share lets a group see the log of the user, perhaps only for some days.
func (s *seeder) share(
	ctx context.Context, service *claims.Claims, user int64, claim string, with shared, at func(ago int),
) error {
	group, err := s.groupOf(ctx, user, with.group)
	if err != nil {
		return err
	}
	at(with.ago)
	if _, err = service.ShareLog(ctx, user, claim, group); err != nil || with.until == 0 {
		return err
	}
	at(with.until)
	_, err = service.UnshareLog(ctx, user, claim, group)
	return err
}

// markReceived lets everybody mark what they may.
func (s *seeder) markReceived(
	ctx context.Context, service *claims.Claims, users []store.User, claim string, ago int, at func(ago int),
) error {
	if ago == 0 {
		return nil
	}
	at(ago)
	for _, user := range users {
		view, err := service.Get(ctx, user.ID, claim)
		if errors.Is(err, claims.ErrNotFound) {
			continue
		}
		if err != nil {
			return err
		}
		for _, payment := range view.Settlements {
			if !payment.MayMark || payment.ReceivedAt != nil {
				continue
			}
			if _, err := service.SetReceived(ctx, user.ID, claim, payment.ID, true); err != nil {
				return err
			}
		}
	}
	return nil
}

func (s *seeder) addLaterRound(
	ctx context.Context, service *claims.Claims, users []store.User, owner int64, claim string, r round, at func(ago int),
) error {
	idOf := func(email string) int64 {
		if email == "" {
			return owner
		}
		return find(users, email).ID
	}
	now, err := service.Get(ctx, idOf(r.by), claim)
	if err != nil {
		return err
	}
	again := bet{most: r.most, own: r.own, guests: r.guests, places: r.places}.toAPI(users)
	again.Version = &now.Version
	for i, g := range again.Guests {
		for _, p := range now.Participants {
			if p.Kind == "guest" && *p.Name == g.Name {
				again.Guests[i].Participant, again.Guests[i].Name = p.ID, ""
			}
		}
	}
	at(r.own.ago)
	if _, err := service.AddRound(ctx, idOf(r.by), claim, again); err != nil {
		return err
	}
	for _, a := range r.answers {
		at(a.says.ago)
		seen, err := service.Get(ctx, idOf(a.by), claim)
		if err != nil {
			return err
		}
		said := claims.Answer{
			Stamp: claims.Stamp{Version: &seen.Version}, Own: claims.Bet{Numbers: a.says.toAPI(), MaxBet: hundredths(a.most)},
		}
		if _, err := service.SetAnswer(ctx, idOf(a.by), claim, seen.Waiting.Number, said); err != nil {
			return err
		}
	}
	return nil
}

// toAPI counts the days back from the time at which this claim is entered.
func (r result) toAPI(of claims.View, today time.Time) claims.NewResult {
	happened := claims.NewResult{Outcome: claims.Nullable[int64]{Given: true}}
	if r.outcome != invalid {
		happened.Outcome.Value = of.Outcomes[r.outcome].ID
	}
	known := today.AddDate(0, 0, -r.known)
	happened.KnownOn = known.Format(time.DateOnly)
	if r.known > r.ago {
		end := time.Date(known.Year(), known.Month(), known.Day()+1, 0, 0, 0, 0, known.Location()).Unix()
		happened.KnownAt = &end
	}
	return happened
}

func (n numbers) toAPI() claims.Numbers {
	said := claims.Numbers{Note: n.note}
	for _, percent := range n.say {
		said.Probabilities = append(said.Probabilities, hundredths(percent))
	}
	return said
}

func (b bet) toAPI(users []store.User) claims.NewRound {
	most := hundredths(b.most)
	round := claims.NewRound{Stakes: b.stakes, Own: claims.Bet{Numbers: b.own.toAPI(), MaxBet: most}}
	for _, g := range b.guests {
		said := numbers{say: g.say}.toAPI()
		round.Guests = append(round.Guests, claims.Guest{Name: g.name, Bet: claims.Bet{Numbers: said, MaxBet: most}})
	}
	for _, p := range b.places {
		if p.email == "" {
			round.Invitations = append(round.Invitations, claims.NewInvitation{Kind: "link", Text: p.name})
		} else {
			round.Invitations = append(round.Invitations, claims.NewInvitation{Kind: "username", Text: find(users, p.email).Username})
		}
	}
	return round
}

func hundredths(n float64) int64 { return int64(math.Round(n * 100)) }

// link asks for a login mail as if it were in a week, so that its link works until then: the server
// only refuses links that are too old.
func (s *seeder) link(ctx context.Context, email string) (string, error) {
	s.clock = s.today.Add(linkLife)
	var inbox mailbox
	if _, err := auth.New(s.Store, &inbox, s.cfg.baseURL, s.now).StartLogin(ctx, email, "dev-seed"); err != nil {
		return "", err
	}
	for line := range strings.Lines(inbox.body) {
		if strings.HasPrefix(line, s.cfg.baseURL+"/login#") {
			return strings.TrimSpace(line), nil
		}
	}
	return "", errors.New("no link in the login mail")
}

// mailbox keeps the last mail instead of sending it.
type mailbox struct {
	body  string
	count int
}

func (m *mailbox) Send(_ context.Context, message mail.Message) error {
	m.body = message.Body
	m.count++
	return nil
}

// forgetLogins deletes the login mails of earlier runs. As they are dated ahead, they would count for the
// limit of the address all the time. It also takes back the names of accounts that are meant to be new.
// The server has no reason to do either, so this is the only place with its own SQL.
func (s *seeder) forgetLogins(ctx context.Context) error {
	db, err := connect(s.cfg.db(), "rw")
	if err != nil {
		return err
	}
	for _, a := range accounts {
		if _, e := db.ExecContext(ctx, "DELETE FROM confirmations WHERE email = ?", a.email); e != nil {
			err = errors.Join(err, e)
		}
		if a.username != "" {
			continue
		}
		if _, e := db.ExecContext(ctx, "UPDATE users SET username = NULL, display_name = NULL WHERE email = ?", a.email); e != nil {
			err = errors.Join(err, e)
		}
	}
	return errors.Join(err, db.Close())
}

// checkTables compares the tables with those of a new database: while a release is developed, its
// migrations still change, and the version of the database does not show that. Only a copy is brought up
// to date here: the database may be one that this command must not touch.
func checkTables(ctx context.Context, path string) error {
	if _, err := os.Stat(path); errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	dir, err := os.MkdirTemp("", "dev-seed")
	if err != nil {
		return err
	}
	defer func() { _ = os.RemoveAll(dir) }()
	copied := filepath.Join(dir, "copy")
	if err := copyDatabase(ctx, path, copied); err != nil {
		return fmt.Errorf("database %s: %w", path, err)
	}
	got, err := tables(ctx, copied)
	if err != nil {
		return fmt.Errorf("a copy of the database %s: %w", path, err)
	}
	want, err := tables(ctx, filepath.Join(dir, "new"))
	if err != nil {
		return err
	}
	if got != want {
		return fmt.Errorf(`database %s: its tables are not those of the present version

If the database is from an earlier state of the development, stop the server, delete the database and
run make dev-seed again:

  rm -f '%s'{,-shm,-wal}

This removes everything in it, also the accounts and claims you made yourself`, path, path)
	}
	return nil
}

func copyDatabase(ctx context.Context, from, to string) (err error) {
	db, err := connect(from, "ro")
	if err != nil {
		return err
	}
	defer func() { err = errors.Join(err, db.Close()) }()
	_, err = db.ExecContext(ctx, "VACUUM INTO ?", to)
	return err
}

// tables brings the database up to date and returns how its tables are defined.
func tables(ctx context.Context, path string) (definition string, err error) {
	data, err := store.Open(ctx, path)
	if err != nil {
		return "", err
	}
	defer func() { err = errors.Join(err, data.Close()) }()
	db, err := connect(path, "ro")
	if err != nil {
		return "", err
	}
	defer func() { err = errors.Join(err, db.Close()) }()
	// Without the tables of SQLite itself, which come and go
	err = db.QueryRowContext(ctx, `
		SELECT group_concat(sql, char(10) ORDER BY type, name) FROM sqlite_master
		WHERE name NOT LIKE 'sqlite_%'`).Scan(&definition)
	return definition, err
}

func connect(path, mode string) (*sql.DB, error) {
	// A running server may be writing
	dsn := url.URL{Scheme: "file", Path: path, RawQuery: "_busy_timeout=5000&mode=" + mode}
	return sql.Open("sqlite", dsn.String())
}
