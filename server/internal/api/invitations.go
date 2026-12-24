package api

import (
	"net/http"
	"strconv"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// number reads a part of the path. If it is none, it answers the request and returns false.
func number(w http.ResponseWriter, r *http.Request, part string) (int64, bool) {
	n, err := strconv.ParseInt(r.PathValue(part), 10, 64)
	if err != nil {
		fail(w, r, claims.ErrNotFound)
	}
	return n, err == nil
}

// seen reads a number in the path and the version of the claim that the user has seen, for requests without a body.
// If one is missing, it answers the request and returns false.
func seen(w http.ResponseWriter, r *http.Request, part string) (n, version int64, ok bool) {
	if n, ok = number(w, r, part); !ok {
		return 0, 0, false
	}
	version, err := strconv.ParseInt(r.URL.Query().Get("version"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid_request", "The version of the claim is missing.")
	}
	return n, version, err == nil
}

// hasVersion is the same for requests with a body. Without the version, a late one could mean the round before,
// which had the same number.
func hasVersion(w http.ResponseWriter, s claims.Stamp) bool {
	if s.Version == nil {
		writeError(w, http.StatusBadRequest, "invalid_request", "The version of the claim is missing.")
	}
	return s.Version != nil
}

func (a *API) setAnswer(w http.ResponseWriter, r *http.Request, user store.User) {
	round, ok := number(w, r, "round")
	var answer claims.Answer
	if !ok || !readJSON(w, r, &answer) || !hasVersion(w, answer.Stamp) {
		return
	}
	claim, err := a.Claims.SetAnswer(r.Context(), user.ID, r.PathValue("id"), round, answer)
	answerClaim(w, r, claim, err)
}

func (a *API) leaveRound(w http.ResponseWriter, r *http.Request, user store.User) {
	round, version, ok := seen(w, r, "round")
	if !ok {
		return
	}
	claim, err := a.Claims.LeaveRound(r.Context(), user.ID, r.PathValue("id"), round, version)
	if err != nil || claim == nil {
		answerDone(w, r, err)
		return
	}
	answerClaim(w, r, *claim, nil)
}

func (a *API) startRound(w http.ResponseWriter, r *http.Request, user store.User) {
	round, ok := number(w, r, "round")
	var stamp claims.Stamp
	if !ok || !readJSON(w, r, &stamp) || !hasVersion(w, stamp) {
		return
	}
	claim, err := a.Claims.StartRound(r.Context(), user.ID, r.PathValue("id"), round, stamp)
	answerClaim(w, r, claim, err)
}

func (a *API) withdrawRound(w http.ResponseWriter, r *http.Request, user store.User) {
	round, version, ok := seen(w, r, "round")
	if !ok {
		return
	}
	claim, err := a.Claims.WithdrawRound(r.Context(), user.ID, r.PathValue("id"), round, version)
	answerClaim(w, r, claim, err)
}

func (a *API) invite(w http.ResponseWriter, r *http.Request, user store.User) {
	var place claims.NewPlace
	if !readJSON(w, r, &place) {
		return
	}
	claim, err := a.Claims.Invite(r.Context(), user.ID, r.PathValue("id"), place)
	answerClaim(w, r, claim, err)
	a.InvitationMails.Wake()
}

func (a *API) renewInvitation(w http.ResponseWriter, r *http.Request, user store.User) {
	invitation, ok := number(w, r, "invitation")
	var stamp claims.Stamp
	if !ok || !readJSON(w, r, &stamp) {
		return
	}
	claim, err := a.Claims.Renew(r.Context(), user.ID, r.PathValue("id"), invitation, stamp)
	answerClaim(w, r, claim, err)
	a.InvitationMails.Wake()
}

func (a *API) withdrawInvitation(w http.ResponseWriter, r *http.Request, user store.User) {
	invitation, version, ok := seen(w, r, "invitation")
	if !ok {
		return
	}
	claim, err := a.Claims.Withdraw(r.Context(), user.ID, r.PathValue("id"), invitation, version,
		r.URL.Query().Get("then"))
	answerClaim(w, r, claim, err)
}

func (a *API) lookUpInvitation(w http.ResponseWriter, r *http.Request, user store.User) {
	var which claims.Invited
	if !readJSON(w, r, &which) {
		return
	}
	offer, err := a.Claims.LookUp(r.Context(), user.ID, which)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, offer)
}

func (a *API) join(w http.ResponseWriter, r *http.Request, user store.User) {
	var joining claims.Joining
	if !readJSON(w, r, &joining) {
		return
	}
	claim, err := a.Claims.Join(r.Context(), user.ID, joining)
	answerClaim(w, r, claim, err)
}

func (a *API) decline(w http.ResponseWriter, r *http.Request, user store.User) {
	var which claims.Invited
	if !readJSON(w, r, &which) {
		return
	}
	answerDone(w, r, a.Claims.Decline(r.Context(), user.ID, which))
}

func answerDone(w http.ResponseWriter, r *http.Request, err error) {
	if err != nil {
		fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
