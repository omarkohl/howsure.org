package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

func (a *API) renewLink(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.RenewLink(r.Context(), user.ID, r.PathValue("id"))
	answerClaim(w, r, claim, err)
}

func (a *API) endLink(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.EndLink(r.Context(), user.ID, r.PathValue("id"))
	answerClaim(w, r, claim, err)
}

// lookUpLink does not look at the session: whoever has the link sees the same.
func (a *API) lookUpLink(w http.ResponseWriter, r *http.Request) {
	var link struct {
		Token string `json:"token"`
	}
	if !readJSON(w, r, &link) {
		return
	}
	claim, err := a.Claims.Public(r.Context(), link.Token)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, claim)
}
