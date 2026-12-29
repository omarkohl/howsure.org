package api

import (
	"net/http"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/auth"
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

// findUsername tells whether one can invite somebody by this name.
func (a *API) findUsername(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Username string `json:"username"`
	}
	if readJSON(w, r, &body) && a.usersExist(w, r, user, body.Username) {
		w.WriteHeader(http.StatusNoContent)
	}
}

// usersExist answers the request and returns false if nobody has one of the usernames.
func (a *API) usersExist(w http.ResponseWriter, r *http.Request, user store.User, names ...string) bool {
	for _, name := range names {
		found, err := a.Auth.FindUsername(r.Context(), user, name)
		if err == nil && !found {
			err = claims.NoSuchUser(name)
		}
		if err != nil {
			fail(w, r, err)
			return false
		}
	}
	return true
}

// usernamesIn are those by which people are invited. What is no username at all, the invitation itself refuses.
func usernamesIn(list ...claims.NewInvitation) (names []string) {
	for _, n := range list {
		if n.Kind == "username" && auth.CanBeUsername(strings.ToLower(strings.TrimSpace(n.Text))) {
			names = append(names, n.Text)
		}
	}
	return names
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
