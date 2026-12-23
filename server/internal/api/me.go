package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

type me struct {
	Key      string  `json:"key"`
	Username *string `json:"username"`
	Email    string  `json:"email"`
}

func meOf(user store.User) me {
	m := me{Key: user.Key, Email: user.Email}
	if user.Username != "" {
		m.Username = &user.Username
	}
	return m
}

func (a *API) getMe(w http.ResponseWriter, _ *http.Request, user store.User) {
	writeJSON(w, http.StatusOK, meOf(user))
}

func (a *API) patchMe(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Username string `json:"username"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	user, err := a.Auth.ChooseUsername(r.Context(), user, body.Username)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, meOf(user))
}
