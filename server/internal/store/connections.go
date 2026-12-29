package store

import "database/sql"

// connected is the rule for who sees the display name and the picture of whom: two users who share a group, or were both in a
// wager that has started. Everybody else sees the username only. Invitations and wagers that wait do not connect: anybody can
// make them. a and b are SQL for the ids of the two.
func connected(a, b string) string {
	return `(EXISTS (SELECT 1 FROM group_members AS mine JOIN group_members AS theirs USING (group_id)
			WHERE mine.user_id = ` + a + ` AND theirs.user_id = ` + b + `)
		OR EXISTS (SELECT 1 FROM participants AS mine JOIN participants AS theirs USING (claim_id) JOIN rounds USING (claim_id)
			WHERE mine.user_id = ` + a + ` AND theirs.user_id = ` + b + ` AND revealed_at IS NOT NULL))`
}

// AreConnected is false for user 0, who is nobody.
func (t *Tx) AreConnected(user, other int64) (are bool, err error) {
	err = t.one(`SELECT `+connected(`?1`, `?2`), []any{user, other}, &are)
	return are, err
}

// PartnersOf returns with whom a user has been in a wager that has started, the latest first, without those whom the
// user has blocked.
func (t *Tx) PartnersOf(user int64) ([]Known, error) {
	return many(t, `SELECT users.id, username, ifnull(display_name, '')
		FROM participants AS mine
		JOIN rounds ON rounds.claim_id = mine.claim_id AND revealed_at IS NOT NULL
		JOIN participants AS theirs ON theirs.claim_id = mine.claim_id
		JOIN users ON users.id = theirs.user_id
		WHERE mine.user_id = ?1 AND users.id <> ?1
			AND NOT EXISTS (SELECT 1 FROM blocks WHERE user_id = ?1 AND blocked_id = users.id)
		GROUP BY users.id ORDER BY max(revealed_at) DESC, username`, []any{user},
		func(rows *sql.Rows) (k Known, err error) { return k, rows.Scan(&k.UserID, &k.Username, &k.DisplayName) })
}
