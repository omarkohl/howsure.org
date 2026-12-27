package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type groupList struct {
	Groups []groups.Summary `json:"groups"`
}

type seenList struct {
	Groups []groups.Seen `json:"groups"`
}

type groupName struct {
	Name string `json:"name"`
}

type groupLink struct {
	Token string `json:"token"`
}

func answerGroup(w http.ResponseWriter, r *http.Request, group groups.View, err error) {
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, group)
}

func (a *API) listGroups(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Groups.List(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, groupList{list})
}

func (a *API) listShared(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Groups.Seen(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, seenList{list})
}

func (a *API) createGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var body groupName
	if !readJSON(w, r, &body) {
		return
	}
	group, err := a.Groups.Create(r.Context(), user.ID, body.Name)
	answerGroup(w, r, group, err)
}

func (a *API) getGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	group, err := a.Groups.Get(r.Context(), user.ID, r.PathValue("id"))
	answerGroup(w, r, group, err)
}

func (a *API) getRankings(w http.ResponseWriter, r *http.Request, user store.User) {
	rankings, err := a.Groups.Rankings(r.Context(), user.ID, r.PathValue("id"))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, rankings)
}

func (a *API) renameGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var body groupName
	if !readJSON(w, r, &body) {
		return
	}
	group, err := a.Groups.Rename(r.Context(), user.ID, r.PathValue("id"), body.Name)
	answerGroup(w, r, group, err)
}

func (a *API) newGroupLink(w http.ResponseWriter, r *http.Request, user store.User) {
	group, err := a.Groups.NewLink(r.Context(), user.ID, r.PathValue("id"))
	answerGroup(w, r, group, err)
}

func (a *API) appointAdmin(w http.ResponseWriter, r *http.Request, user store.User) {
	member, ok := number(w, r, "member")
	var body struct {
		Admin bool `json:"admin"`
	}
	if !ok || !readJSON(w, r, &body) {
		return
	}
	if !body.Admin { // nobody can take it away again
		writeInvalidBody(w)
		return
	}
	group, err := a.Groups.Appoint(r.Context(), user.ID, r.PathValue("id"), member)
	answerGroup(w, r, group, err)
}

func (a *API) removeMember(w http.ResponseWriter, r *http.Request, user store.User) {
	member, ok := number(w, r, "member")
	if !ok {
		return
	}
	group, left, err := a.Groups.Remove(r.Context(), user.ID, r.PathValue("id"), member)
	if left {
		answerDone(w, r, err)
		return
	}
	answerGroup(w, r, group, err)
}

func (a *API) lookUpGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var link groupLink
	if !readJSON(w, r, &link) {
		return
	}
	offer, err := a.Groups.LookUp(r.Context(), user.ID, link.Token)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, offer)
}

func (a *API) joinGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var link groupLink
	if !readJSON(w, r, &link) {
		return
	}
	group, err := a.Groups.Join(r.Context(), user.ID, link.Token)
	answerGroup(w, r, group, err)
}
