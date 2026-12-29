package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

type Group struct {
	ID        string
	Name      string
	CreatedAt time.Time
	Token     string    // of the link to join; empty if there is none
	ExpiresAt time.Time // of the link
}

// Member is somebody in a group.
type Member struct {
	Known
	ID       int64 // stays while the person is in the group
	IsAdmin  bool
	JoinedAt time.Time
}

// Membership is a group as one of its members sees it in a list.
type Membership struct {
	GroupID string
	Name    string
	Members int
	IsAdmin bool
	// Usernames of the other members, and how they are called, in the same order
	Usernames, Names []string
	// LastWagerAt: when the group got the last wager in which the user takes part; zero if there is none
	LastWagerAt time.Time
}

func (t *Tx) AddGroup(g Group) error {
	return t.exec(`INSERT INTO groups (id, name, created_at) VALUES (?, ?, ?)`, g.ID, g.Name, g.CreatedAt.Unix())
}

func (t *Tx) Group(id string) (Group, error) { return t.group(`id = ?`, id) }

func (t *Tx) GroupByToken(token string) (Group, error) { return t.group(`invite_token = ?`, token) }

func (t *Tx) group(where, arg string) (g Group, err error) {
	var created int64
	var expires sql.NullInt64
	err = t.one(`SELECT id, name, created_at, ifnull(invite_token, ''), invite_expires_at FROM groups WHERE `+where, []any{arg},
		&g.ID, &g.Name, &created, &g.Token, &expires)
	g.CreatedAt, g.ExpiresAt = time.Unix(created, 0), timeOrZero(expires)
	return g, err
}

func (t *Tx) SetGroupName(id, name string) error {
	return t.exec(`UPDATE groups SET name = ? WHERE id = ?`, name, id)
}

// SetGroupLink ends the link before.
func (t *Tx) SetGroupLink(id, token string, expires time.Time) error {
	return t.exec(`UPDATE groups SET invite_token = ?, invite_expires_at = ? WHERE id = ?`, token, expires.Unix(), id)
}

func (t *Tx) EndGroupLink(id string) error {
	return t.exec(`UPDATE groups SET invite_token = NULL, invite_expires_at = NULL WHERE id = ?`, id)
}

func (t *Tx) DeleteGroup(id string) error {
	return t.exec(`DELETE FROM groups WHERE id = ?`, id)
}

// Members are in the order in which they have joined.
func (t *Tx) Members(group string) ([]Member, error) {
	return many(t, `SELECT group_members.id, users.id, ifnull(username, ''), ifnull(display_name, ''), is_admin, joined_at
		FROM group_members JOIN users ON users.id = user_id WHERE group_id = ? ORDER BY group_members.id`, []any{group},
		func(rows *sql.Rows) (m Member, err error) {
			var joined int64
			err = rows.Scan(&m.ID, &m.UserID, &m.Username, &m.DisplayName, &m.IsAdmin, &joined)
			m.JoinedAt = time.Unix(joined, 0)
			return m, err
		})
}

func (t *Tx) AddMember(group string, user int64, isAdmin bool, now time.Time) error {
	return t.exec(`INSERT INTO group_members (group_id, user_id, is_admin, joined_at) VALUES (?, ?, ?, ?)`,
		group, user, isAdmin, now.Unix())
}

func (t *Tx) MakeAdmin(group string, user int64) error {
	return t.exec(`UPDATE group_members SET is_admin = 1 WHERE group_id = ? AND user_id = ?`, group, user)
}

func (t *Tx) RemoveMember(group string, user int64) error {
	return t.exec(`DELETE FROM group_members WHERE group_id = ? AND user_id = ?`, group, user)
}

// GroupsOf returns those of a user, by name.
func (t *Tx) GroupsOf(user int64) ([]Membership, error) {
	return many(t, `SELECT groups.id, name, is_admin, (SELECT count(*) FROM group_members WHERE group_id = groups.id), (
			SELECT json_group_array(username ORDER BY others.id)
			FROM group_members AS others JOIN users ON users.id = others.user_id
			WHERE others.group_id = groups.id AND others.user_id <> ?1), (
			SELECT json_group_array(coalesce(display_name, username) ORDER BY others.id)
			FROM group_members AS others JOIN users ON users.id = others.user_id
			WHERE others.group_id = groups.id AND others.user_id <> ?1), (
			SELECT max(shares.created_at) FROM shares JOIN participants ON participants.claim_id = shares.claim_id
			WHERE shares.group_id = groups.id AND shares.participant_id IS NULL AND participants.user_id = ?1)
		FROM group_members JOIN groups ON groups.id = group_id WHERE user_id = ?1 ORDER BY name COLLATE NOCASE, group_members.id`,
		[]any{user}, func(rows *sql.Rows) (m Membership, err error) {
			var usernames, names []byte
			var last sql.NullInt64
			if err := rows.Scan(&m.GroupID, &m.Name, &m.IsAdmin, &m.Members, &usernames, &names, &last); err != nil {
				return m, err
			}
			m.LastWagerAt = timeOrZero(last)
			return m, errors.Join(json.Unmarshal(usernames, &m.Usernames), json.Unmarshal(names, &m.Names))
		})
}
