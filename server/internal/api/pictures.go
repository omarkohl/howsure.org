package api

import (
	"context"
	"crypto/rand"
	"errors"
	"log/slog"
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/pictures"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type picture struct {
	Username string `json:"username"`
	ID       string `json:"id"`
}

type pictureList struct {
	Pictures []picture `json:"pictures"`
}

func (a *API) listPictures(w http.ResponseWriter, r *http.Request, user store.User) {
	a.answerPictures(w, r, user, func(*store.Tx) error { return nil })
}

// getPicture is for an <img>, which sends no X-Account.
func (a *API) getPicture(w http.ResponseWriter, r *http.Request, user store.User) {
	var jpeg []byte
	err := a.Store.Read(r.Context(), func(tx *store.Tx) (err error) {
		jpeg, err = tx.PictureFor(user.ID, r.PathValue("id"))
		return err
	})
	if errors.Is(err, store.ErrNotFound) {
		err = claims.ErrNotFound
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	// Each picture has its own id. "private": no proxy may keep it
	w.Header().Set("Cache-Control", "private, max-age=604800, immutable")
	w.Header().Set("Content-Type", "image/jpeg")
	if _, err := w.Write(jpeg); err != nil {
		slog.Warn("picture not sent", "error", err)
	}
}

func (a *API) setPicture(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		JPEG []byte `json:"jpeg"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	clean, err := pictures.Clean(body.JPEG)
	if errors.Is(err, pictures.ErrInvalid) {
		writeError(w, http.StatusBadRequest, "invalid_input", "This picture cannot be used. Choose another one.")
		return
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	a.answerPictures(w, r, user, func(tx *store.Tx) error { return tx.SetPicture(user.ID, rand.Text(), clean) })
}

func (a *API) deletePicture(w http.ResponseWriter, r *http.Request, user store.User) {
	a.answerPictures(w, r, user, func(tx *store.Tx) error { return tx.DeletePicture(user.ID) })
}

// answerPictures returns all that the user can see after a change.
func (a *API) answerPictures(w http.ResponseWriter, r *http.Request, user store.User, change func(*store.Tx) error) {
	list := pictureList{Pictures: []picture{}}
	run := func(ctx context.Context, do func(*store.Tx) error) error { return a.Store.Read(ctx, do) }
	if r.Method != http.MethodGet {
		run = func(ctx context.Context, do func(*store.Tx) error) error { return a.Store.Write(ctx, do) }
	}
	err := run(r.Context(), func(tx *store.Tx) error {
		if err := change(tx); err != nil {
			return err
		}
		all, err := tx.PicturesFor(user.ID)
		for _, p := range all {
			list.Pictures = append(list.Pictures, picture{p.Username, p.ID})
		}
		return err
	})
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}
