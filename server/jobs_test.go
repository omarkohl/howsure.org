package main

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"testing"
	"testing/synctest"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

func TestJobsRunAtTheStartAndEveryHour(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		start := time.Now()
		var times []time.Duration
		ctx, stop := context.WithCancel(t.Context())
		done := make(chan struct{})
		go func() {
			defer close(done)
			everyHour(ctx, []job{
				{"broken", func(context.Context) error { return errors.New("no luck") }},
				{"clock", func(context.Context) error {
					times = append(times, time.Since(start))
					return nil
				}},
			})
		}()
		time.Sleep(150 * time.Minute)
		stop()
		<-done
		if len(times) != 3 || times[0] != 0 || times[1] != time.Hour || times[2] != 2*time.Hour {
			t.Errorf("ran after %v", times)
		}
	})
}

func TestSendsRemindersToTheFolder(t *testing.T) {
	cfg := testConfig(t)
	data, err := store.Open(t.Context(), cfg.db)
	if err != nil {
		t.Fatal(err)
	}
	past := time.Now().AddDate(0, 0, -5)
	var user store.User
	if err := data.Write(t.Context(), func(tx *store.Tx) (err error) {
		user, err = tx.EnsureUser("omar@example.org", past)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	day := time.Now().Add(-12 * time.Hour).UTC().Format(time.DateOnly)
	if _, err := claims.New(data, func() time.Time { return past }).Create(t.Context(), user.ID, claims.Draft{
		Text: "It rains", ExpectedOn: &day, Outcomes: []string{"Yes", "No"},
		Numbers: claims.Numbers{Probabilities: []int64{7000, 3000}},
	}); err != nil {
		t.Fatal(err)
	}
	if err := data.Close(); err != nil {
		t.Fatal(err)
	}

	for range 2 { // the second start has nothing to do
		url, stop := serve(t, cfg)
		get(t, url+"/api/health")
		var files []string
		for range 100 {
			if files, err = filepath.Glob(filepath.Join(cfg.mailDir, "*-omar@example.org.eml")); err != nil {
				t.Fatal(err)
			}
			if len(files) > 0 {
				break
			}
			time.Sleep(20 * time.Millisecond)
		}
		if err := stop(); err != nil {
			t.Errorf("stop: %v", err)
		}
		if len(files) != 1 {
			t.Errorf("mails %q", files)
		}
	}
}

func TestTwoReadingsOfTheClock(t *testing.T) {
	at := func(hour int64) time.Time { return time.Unix(hour*3600, 0) }
	readings := []time.Time{at(100), at(101), at(5000), at(102), at(103)}
	var got [][2]int64
	job := withTwoReadings(func() time.Time {
		now := readings[0]
		readings = readings[1:]
		return now
	}, func(_ context.Context, earlier, later time.Time) error {
		got = append(got, [2]int64{earlier.Unix() / 3600, later.Unix() / 3600})
		return errors.New("passed on")
	})
	if err := job(t.Context()); err != nil {
		t.Errorf("first run: %v", err)
	}
	for range 4 {
		if err := job(t.Context()); err == nil {
			t.Error("no error")
		}
	}
	if want := [][2]int64{{100, 101}, {101, 5000}, {102, 5000}, {102, 103}}; !slices.Equal(got, want) {
		t.Errorf("got %v, want %v", got, want)
	}
}

func TestTheHourlyJobsCleanUp(t *testing.T) {
	cfg := testConfig(t)
	data, err := store.Open(t.Context(), cfg.db)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = data.Close() })
	// One of each that is over, and one that is not
	const day = 24 * time.Hour
	now := time.Now()
	add := func(tx *store.Tx, name, claim string, user store.User, confirmed, seen, reminded time.Duration) error {
		return errors.Join(
			tx.AddConfirmation(store.Confirmation{
				ID: name, Purpose: "login", Email: "a@example.org", CodeHash: []byte{0}, CreatedAt: now.Add(-confirmed),
			}),
			tx.AddSession([]byte("session"+name), user.ID, now.Add(-seen)),
			tx.AddReminder(store.Reminder{UserID: user.ID, ClaimID: claim, ExpectedOn: "2020-01-01"}, []byte("reminder"+name), now.Add(-reminded)),
		)
	}
	var user store.User
	if err := data.Write(t.Context(), func(tx *store.Tx) (err error) {
		user, err = tx.EnsureUser("omar@example.org", now)
		return err
	}); err != nil {
		t.Fatal(err)
	}
	var ids []string
	for range 2 {
		c, err := claims.New(data, time.Now).Create(t.Context(), user.ID, claims.Draft{
			Text: "It rains", Outcomes: []string{"Yes", "No"},
			Numbers: claims.Numbers{Probabilities: []int64{7000, 3000}},
		})
		if err != nil {
			t.Fatal(err)
		}
		ids = append(ids, c.ID)
	}
	if err := data.Write(t.Context(), func(tx *store.Tx) error {
		return errors.Join(
			add(tx, "old", ids[0], user, day+time.Minute, 90*day+time.Minute, 90*day+time.Minute),
			add(tx, "new", ids[1], user, day-time.Minute, 90*day-time.Minute, 90*day-time.Minute),
		)
	}); err != nil {
		t.Fatal(err)
	}

	_, jobs, _, _, err := connect(cfg, data)
	if err != nil {
		t.Fatal(err)
	}
	for range 2 {
		for _, j := range jobs {
			if err := j.run(t.Context()); err != nil {
				t.Errorf("%s: %v", j.name, err)
			}
		}
	}
	if err := data.Read(t.Context(), func(tx *store.Tx) error {
		for name, there := range map[string]bool{"old": false, "new": true} {
			_, _, err := tx.SessionUser([]byte("session"+name), time.Time{})
			if (err == nil) != there {
				t.Errorf("%s session: %v", name, err)
			}
			if _, err := tx.UserOfReminder([]byte("reminder" + name)); (err == nil) != there {
				t.Errorf("%s reminder: %v", name, err)
			}
		}
		mails, err := tx.MailsTo("a@example.org", time.Time{}, now)
		if mails != 1 {
			t.Errorf("%d confirmations, want the new one", mails)
		}
		return err
	}); err != nil {
		t.Fatal(err)
	}
	if log, err := os.Stat(cfg.db + "-wal"); err != nil || log.Size() != 0 {
		t.Errorf("database log: %v, %v", log, err)
	}
}
