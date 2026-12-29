package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type guestToken struct {
	Token string `json:"token"`
}

func (a *API) newGuestLink(w http.ResponseWriter, r *http.Request, user store.User) {
	var guest struct {
		Name  string `json:"name"`
		Fresh bool   `json:"fresh"`
	}
	if !readJSON(w, r, &guest) {
		return
	}
	link, err := a.Claims.NewGuestLink(r.Context(), user.ID, guest.Name, guest.Fresh)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, link)
}

// mailLink sends a link that the user has made to the person whom it is for.
func (a *API) mailLink(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Token string `json:"token"`
		Email string `json:"email"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	link, err := a.Claims.LinkOf(r.Context(), user.ID, body.Token)
	if err == nil {
		page := "/join#"
		if link.IsGuest {
			page = "/guest#"
		} else if link.IsToGroup {
			page = "/groups/join#"
		}
		err = a.Auth.SendLink(r.Context(), user, body.Email, a.client(r), auth.Link{
			URL: a.BaseURL + page + body.Token, ExpiresAt: link.ExpiresAt, IsGuest: link.IsGuest, IsToGroup: link.IsToGroup, HasMail: link.HasAccount,
		}, languageOf(r))
	}
	answerDone(w, r, err)
}

func (a *API) lookUpGuest(w http.ResponseWriter, r *http.Request, user store.User) {
	var link guestToken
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
	var link guestToken
	if readJSON(w, r, &link) {
		answerDone(w, r, a.Claims.AcceptGuest(r.Context(), user.ID, link.Token))
	}
}

func (a *API) declineGuest(w http.ResponseWriter, r *http.Request, user store.User) {
	var link guestToken
	if readJSON(w, r, &link) {
		answerDone(w, r, a.Claims.DeclineGuest(r.Context(), user.ID, link.Token))
	}
}
