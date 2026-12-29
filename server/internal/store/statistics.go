package store

import (
	"database/sql"
	"time"
)

// Counts says how many there are of each. Whatever was deleted does not count.
type Counts struct{ Accounts, Wagers, Predictions int }

// Active counts the accounts with a device that is logged in and was here after the given time.
func (t *Tx) Active(after time.Time) (n int, err error) {
	err = t.one(`SELECT count(DISTINCT user_id) FROM sessions WHERE last_seen_at > ?`, []any{after.Unix()}, &n)
	return n, err
}

// CountsByMonth has the months, such as "2026-12", in which something was made that is still there.
func (t *Tx) CountsByMonth() (map[string]Counts, error) {
	type month struct {
		name string
		Counts
	}
	months, err := many(t, `SELECT strftime('%Y-%m', created_at, 'unixepoch') AS month,
			sum(kind = 'account'), sum(kind = 'wager'), sum(kind = 'prediction')
		FROM (
			SELECT created_at, 'account' AS kind FROM users
			UNION ALL
			SELECT created_at, iif(EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id), 'wager', 'prediction') FROM claims
		) GROUP BY month`, nil, func(rows *sql.Rows) (m month, err error) {
		return m, rows.Scan(&m.name, &m.Accounts, &m.Wagers, &m.Predictions)
	})
	counts := map[string]Counts{}
	for _, m := range months {
		counts[m.name] = m.Counts
	}
	return counts, err
}
