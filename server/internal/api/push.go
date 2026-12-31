package api

import (
	"errors"
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/push"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type pushState struct {
	PublicKey string `json:"publicKey"`
	IsOn      bool   `json:"isOn"`
}

// pushState is by POST: the endpoint that the browser has is a secret, which must not be in an address.
func (a *API) pushState(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Endpoint *string `json:"endpoint"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	key, err := a.Push.PublicKey(r.Context())
	if err != nil {
		fail(w, r, err)
		return
	}
	state := pushState{PublicKey: key}
	if body.Endpoint != nil {
		if state.IsOn, err = a.Push.IsOn(r.Context(), a.session(r), *body.Endpoint); err != nil {
			fail(w, r, err)
			return
		}
	}
	writeJSON(w, http.StatusOK, state)
}

func (a *API) subscribePush(w http.ResponseWriter, r *http.Request, user store.User) {
	var device push.Device
	if !readJSON(w, r, &device) {
		return
	}
	err := a.Push.Subscribe(r.Context(), user.ID, a.session(r), device)
	if errors.Is(err, push.ErrInvalid) {
		writeError(w, http.StatusBadRequest, "invalid_input", "This browser cannot get notifications from here.")
		return
	}
	answerDone(w, r, err)
}

func (a *API) unsubscribePush(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Endpoint string `json:"endpoint"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	answerDone(w, r, a.Push.Unsubscribe(r.Context(), user.ID, body.Endpoint))
}
