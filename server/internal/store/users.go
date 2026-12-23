package store

import (
	"crypto/rand"
	"errors"
	"time"
)

type User struct {
	ID       int64
	Key      string // random; tells accounts apart outside of the server, where an id would show how many there are
	Email    string
	Username string // empty until chosen
}

const userColumns = `users.id, users.key, users.email, ifnull(users.username, '')`

func (u *User) fields() []any {
	return []any{&u.ID, &u.Key, &u.Email, &u.Username}
}

// EnsureUser returns the account of an address, and creates it first if there is none.
func (t *Tx) EnsureUser(email string, now time.Time) (User, error) {
	var u User
	err := t.one(`SELECT `+userColumns+` FROM users WHERE email = ?`, []any{email}, u.fields()...)
	if errors.Is(err, ErrNotFound) {
		err = t.one(`INSERT INTO users (key, email, created_at) VALUES (?, ?, ?) RETURNING `+userColumns,
			[]any{rand.Text(), email, now.Unix()}, u.fields()...)
	}
	return u, err
}

func (t *Tx) UsernameTaken(name string) (taken bool, err error) {
	err = t.one(`SELECT EXISTS (SELECT 1 FROM users WHERE username = ?)`, []any{name}, &taken)
	return taken, err
}

// SetUsername returns ErrNotFound if the user has one already.
func (t *Tx) SetUsername(user int64, name string) (User, error) {
	var u User
	err := t.one(`UPDATE users SET username = ? WHERE id = ? AND username IS NULL RETURNING `+userColumns,
		[]any{name, user}, u.fields()...)
	return u, err
}
