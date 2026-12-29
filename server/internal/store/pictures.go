package store

import "database/sql"

// Picture is that of a user, without the image itself.
type Picture struct {
	ID       string
	Username string
}

// SetPicture replaces the one that the user had.
func (t *Tx) SetPicture(user int64, id string, jpeg []byte) error {
	return t.exec(`INSERT INTO pictures (user_id, id, jpeg) VALUES (?, ?, ?)
		ON CONFLICT (user_id) DO UPDATE SET id = excluded.id, jpeg = excluded.jpeg`, user, id, jpeg)
}

func (t *Tx) DeletePicture(user int64) error {
	return t.exec(`DELETE FROM pictures WHERE user_id = ?`, user)
}

// PictureOf returns nil if there is none.
func (t *Tx) PictureOf(user int64) (jpeg []byte, err error) {
	all, err := many(t, `SELECT jpeg FROM pictures WHERE user_id = ?`, []any{user},
		func(rows *sql.Rows) (b []byte, err error) { return b, rows.Scan(&b) })
	if len(all) > 0 {
		jpeg = all[0]
	}
	return jpeg, err
}

// A user sees the own picture and those of people with whom they are connected.
var canSeePicture = `(pictures.user_id = ?1 OR ` + connected(`?1`, `pictures.user_id`) + `)`

// PicturesFor returns all that a user can see.
func (t *Tx) PicturesFor(user int64) ([]Picture, error) {
	return many(t, `SELECT pictures.id, username FROM pictures JOIN users ON users.id = pictures.user_id
		WHERE username IS NOT NULL AND `+canSeePicture+` ORDER BY username`, []any{user},
		func(rows *sql.Rows) (p Picture, err error) { return p, rows.Scan(&p.ID, &p.Username) })
}

// PictureFor returns ErrNotFound also for one that the user cannot see.
func (t *Tx) PictureFor(user int64, id string) (jpeg []byte, err error) {
	err = t.one(`SELECT jpeg FROM pictures WHERE pictures.id = ?2 AND `+canSeePicture, []any{user, id}, &jpeg)
	return jpeg, err
}
