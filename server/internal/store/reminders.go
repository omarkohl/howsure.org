package store

import (
	"encoding/json"
	"time"
)

// DayBegun is when a day has begun in the last time zone, after midnight UTC. The server does not know that
// of the user.
const DayBegun = 12 * time.Hour

// Reminder is a mail that the day has come on which a user expects a result.
type Reminder struct {
	UserID     int64
	Email      string
	Language   string
	ClaimID    string
	ExpectedOn string // YYYY-MM-DD
	IsWager    bool
	IsShared   bool // somebody else with an account takes part
}

// ReminderRules say who gets one now.
type ReminderRules struct {
	First, Last  string    // the days that count, YYYY-MM-DD
	PerUser      int       // at most
	After, Until time.Time // counts for PerUser
	Without      []int64   // users
}

// NextReminder returns any one that is due, or ErrNotFound.
func (t *Tx) NextReminder(r ReminderRules) (due Reminder, err error) {
	without, err := json.Marshal(append([]int64{}, r.Without...)) // not null
	if err != nil {
		return due, err
	}
	err = t.one(`SELECT users.id, users.email, ifnull(users.language, ''), claims.id, claims.expected_on,
			EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id),
			EXISTS (SELECT 1 FROM participants AS others WHERE claim_id = claims.id AND others.user_id <> users.id)
		`+dueClaims+`
			AND remind_result
			AND EXISTS (SELECT 1 FROM notifications AS n WHERE n.claim_id = claims.id AND n.user_id = users.id
				AND n.expected_on = claims.expected_on)
			AND (SELECT count(*) FROM reminders WHERE user_id = users.id AND sent_at > ? AND sent_at <= ?) < ?
			AND users.id NOT IN (SELECT value FROM json_each(?))
		ORDER BY random() LIMIT 1`,
		[]any{r.First, r.Last, int64(DayBegun.Seconds()), r.After.Unix(), r.Until.Unix(), r.PerUser, string(without)},
		&due.UserID, &due.Email, &due.Language, &due.ClaimID, &due.ExpectedOn, &due.IsWager, &due.IsShared)
	return due, err
}

// dueClaims are the claims and users for whom the day has come on which they expect a result, and nobody has been told
// by mail. Its values are the first and the last day, and DayBegun in seconds.
const dueClaims = `FROM claims
		JOIN participants ON participants.claim_id = claims.id
		JOIN users ON users.id = participants.user_id
		WHERE result IS NULL AND left_at IS NULL
			AND NOT EXISTS (SELECT 1 FROM rounds WHERE claim_id = claims.id AND revealed_at IS NULL)
			AND NOT EXISTS (SELECT 1 FROM proposals WHERE claim_id = claims.id AND kind = 'result')
			AND claims.expected_on BETWEEN ? AND ?
			AND claims.created_at < unixepoch(claims.expected_on) + ?
			AND NOT EXISTS (SELECT 1 FROM reminders WHERE claim_id = claims.id AND user_id = users.id
				AND reminders.expected_on = claims.expected_on)`

func (t *Tx) AddReminder(r Reminder, tokenHash []byte, now time.Time) error {
	return t.exec(`INSERT INTO reminders (user_id, claim_id, expected_on, token_hash, sent_at)
		VALUES (?, ?, ?, ?, ?)`, r.UserID, r.ClaimID, r.ExpectedOn, tokenHash, now.Unix())
}

// SkipReminders makes sure that no mail goes out for a claim whose day has begun already. Its row looks
// like a mail of yesterday, which does not count for the limits of today. The hash is too short for a link.
func (t *Tx) SkipReminders(claim string, now time.Time) error {
	return t.skipReminders(claim, 0, now)
}

// SkipRemindersOf is the same for one user only.
func (t *Tx) SkipRemindersOf(user int64, claim string, now time.Time) error {
	return t.skipReminders(claim, user, now)
}

func (t *Tx) skipReminders(claim string, user int64, now time.Time) error {
	return t.exec(`INSERT INTO reminders (user_id, claim_id, expected_on, token_hash, sent_at)
		SELECT user_id, claims.id, expected_on, randomblob(16), ?
		FROM claims JOIN participants ON participants.claim_id = claims.id
		WHERE claims.id = ? AND user_id IS NOT NULL AND ? IN (0, user_id) AND unixepoch(expected_on) + ? <= ?
		ON CONFLICT (claim_id, user_id, expected_on) DO NOTHING`,
		now.Add(-24*time.Hour).Unix(), claim, user, int64(DayBegun.Seconds()), now.Unix())
}

// EndReminderLinks makes the links in all mails to a user useless. The mails still count.
func (t *Tx) EndReminderLinks(user int64) error {
	return t.exec(`UPDATE reminders SET token_hash = randomblob(length(token_hash)) WHERE user_id = ?`, user)
}

func (t *Tx) DeleteReminder(tokenHash []byte) error {
	return t.exec(`DELETE FROM reminders WHERE token_hash = ?`, tokenHash)
}

// UserOfReminder returns to whom the mail with this token went.
func (t *Tx) UserOfReminder(tokenHash []byte) (user int64, err error) {
	err = t.one(`SELECT user_id FROM reminders WHERE token_hash = ?`, []any{tokenHash}, &user)
	return user, err
}

// DeleteReminders deletes those from outside of the given time.
func (t *Tx) DeleteReminders(after, until time.Time) error {
	return t.exec(`DELETE FROM reminders WHERE sent_at <= ? OR sent_at > ?`, after.Unix(), until.Unix())
}
