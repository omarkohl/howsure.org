package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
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
	var which claims.Invited
	if !readJSON(w, r, &which) {
		return
	}
	offer, err := a.Groups.LookUp(r.Context(), user.ID, which)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, offer)
}

func (a *API) joinGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var which claims.Invited
	if !readJSON(w, r, &which) {
		return
	}
	group, err := a.Groups.Join(r.Context(), user.ID, which)
	answerGroup(w, r, group, err)
}

func (a *API) declineGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var which claims.Invited
	if !readJSON(w, r, &which) {
		return
	}
	if user.ID == 0 && which.Token == nil {
		fail(w, r, auth.ErrNoSession)
		return
	}
	answerDone(w, r, a.Groups.Decline(r.Context(), user.ID, which))
}

func (a *API) inviteToGroup(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Username *string `json:"username"`
		Name     string  `json:"name"` // for a link
	}
	if !readJSON(w, r, &body) {
		return
	}
	id := r.PathValue("id")
	if body.Username == nil {
		group, err := a.Groups.InviteByLink(r.Context(), user.ID, id, body.Name)
		answerGroup(w, r, group, err)
		return
	}
	if !a.usersExist(w, r, user, *body.Username) {
		return
	}
	group, err := a.Groups.Invite(r.Context(), user.ID, id, *body.Username)
	answerGroup(w, r, group, err)
	a.GroupInvitationMails.Wake()
}

func (a *API) withdrawGroupInvitation(w http.ResponseWriter, r *http.Request, user store.User) {
	invitation, ok := number(w, r, "invitation")
	if !ok {
		return
	}
	group, err := a.Groups.Withdraw(r.Context(), user.ID, r.PathValue("id"), invitation)
	answerGroup(w, r, group, err)
}
