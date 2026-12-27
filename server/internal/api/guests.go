package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

func (a *API) newGuestLink(w http.ResponseWriter, r *http.Request, user store.User) {
	var guest struct {
		Name string `json:"name"`
	}
	if !readJSON(w, r, &guest) {
		return
	}
	link, err := a.Claims.NewGuestLink(r.Context(), user.ID, guest.Name)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, link)
}

func (a *API) lookUpGuest(w http.ResponseWriter, r *http.Request, user store.User) {
	var link groupLink
	if !readJSON(w, r, &link) {
		return
	}
	offer, err := a.Claims.LookUpGuest(r.Context(), user.ID, link.Token)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, offer)
}

func (a *API) acceptGuest(w http.ResponseWriter, r *http.Request, user store.User) {
	var link groupLink
	if readJSON(w, r, &link) {
		answerDone(w, r, a.Claims.AcceptGuest(r.Context(), user.ID, link.Token))
	}
}
