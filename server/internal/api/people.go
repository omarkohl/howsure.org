package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type people struct {
	People []claims.Person `json:"people"`
}

func answerPeople(w http.ResponseWriter, r *http.Request, list []claims.Person, err error) {
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, people{list})
}

func (a *API) getPeople(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.People(r.Context(), user.ID)
	answerPeople(w, r, list, err)
}

func (a *API) getBlocks(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.Blocked(r.Context(), user.ID)
	answerPeople(w, r, list, err)
}

func (a *API) block(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.Block(r.Context(), user.ID, r.PathValue("username"))
	answerPeople(w, r, list, err)
}

func (a *API) unblock(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.Unblock(r.Context(), user.ID, r.PathValue("username"))
	answerPeople(w, r, list, err)
}
