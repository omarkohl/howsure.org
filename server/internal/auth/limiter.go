package auth

import (
	"sync"
	"time"
)

// maxKeys bounds the memory if somebody has very many addresses.
const maxKeys = 10_000

// limiter allows each key a number of events within a time window. It forgets everything at a restart.
type limiter struct {
	max    int
	window time.Duration

	mu        sync.Mutex
	events    map[string][]time.Time
	lastSweep time.Time
}

func newLimiter(max int, window time.Duration) *limiter {
	return &limiter{max: max, window: window, events: map[string][]time.Time{}}
}

func (l *limiter) allow(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	_, known := l.events[key]
	full := !known && len(l.events) >= maxKeys
	l.sweep(now, full)
	if full && len(l.events) >= maxKeys {
		// Not counted. To forget another one instead would lift the limit of that one, and to refuse
		// would lock out everybody new. The limit for all clients together still holds.
		return true
	}
	recent := l.recent(key, now)
	if len(recent) >= l.max {
		return false
	}
	l.events[key] = append(recent, now)
	return true
}

// isFull says whether the next one would be refused, without counting anything.
func (l *limiter) isFull(key string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	return len(l.recent(key, now)) >= l.max
}

func (l *limiter) recent(key string, now time.Time) []time.Time {
	events := l.events[key]
	for len(events) > 0 && !events[0].After(now.Add(-l.window)) {
		events = events[1:]
	}
	return events
}

// sweep forgets the keys that did not come back: once per window, or each minute if there is no room.
func (l *limiter) sweep(now time.Time, full bool) {
	if age := now.Sub(l.lastSweep); age < l.window && (!full || age < time.Minute) {
		return
	}
	l.lastSweep = now
	for key := range l.events {
		if len(l.recent(key, now)) == 0 {
			delete(l.events, key)
		}
	}
}
