package auth

import (
	"fmt"
	"testing"
	"time"
)

func TestLimiter(t *testing.T) {
	start := time.Unix(1_800_000_000, 0)
	l := newLimiter(2, time.Hour)
	for _, step := range []struct {
		key     string
		minutes int
		want    bool
	}{
		{"a", 0, true},
		{"a", 30, true},
		{"a", 59, false},
		{"b", 59, true},
		{"a", 60, true}, // the first one is an hour old
		{"a", 61, false},
		{"a", 90, true},
	} {
		if got := l.allow(step.key, start.Add(time.Duration(step.minutes)*time.Minute)); got != step.want {
			t.Errorf("%s after %d minutes: %v, want %v", step.key, step.minutes, got, step.want)
		}
	}
	l.allow("c", start.Add(5*time.Hour))
	if len(l.events) != 1 {
		t.Errorf("remembers %d clients, want only the last one", len(l.events))
	}
}

func TestLimiterWithVeryManyClients(t *testing.T) {
	now := time.Unix(1_800_000_000, 0)
	l := newLimiter(1, time.Hour)
	l.allow("first", now)
	for i := range 3 * maxKeys {
		if !l.allow(fmt.Sprint(i), now.Add(30*time.Minute)) {
			t.Fatalf("client %d is refused", i)
		}
	}
	if len(l.events) > maxKeys {
		t.Errorf("remembers %d clients", len(l.events))
	}
	if l.allow("first", now.Add(59*time.Minute)) {
		t.Error("the others pushed out the first client")
	}
	// All are old after an hour and a half, so there is room again
	l.allow("late", now.Add(90*time.Minute))
	if l.allow("late", now.Add(91*time.Minute)) || len(l.events) != 1 {
		t.Errorf("a new client is not counted, %d remembered", len(l.events))
	}
}
