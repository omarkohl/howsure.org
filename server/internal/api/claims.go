package api

import (
	"net/http"
	"strconv"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// member runs a handler only for a user with a session and a username, as others know people by it.
func (a *API) member(handler func(http.ResponseWriter, *http.Request, store.User)) http.HandlerFunc {
	return a.loggedIn(func(w http.ResponseWriter, r *http.Request, user store.User) {
		if user.Username == "" {
			writeError(w, http.StatusConflict, "username_missing", "Choose a username first.")
			return
		}
		handler(w, r, user)
	})
}

type claimList struct {
	Claims []claims.Summary `json:"claims"`
}

func (a *API) listClaims(w http.ResponseWriter, r *http.Request, user store.User) {
	kind := r.URL.Query().Get("kind")
	if kind != "predictions" && kind != "wagers" {
		writeError(w, http.StatusBadRequest, "invalid_request", "The kind of the list is not known.")
		return
	}
	list, err := a.Claims.List(r.Context(), user.ID, kind == "wagers")
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, claimList{list})
}

func (a *API) getTasks(w http.ResponseWriter, r *http.Request, user store.User) {
	tasks, err := a.Claims.Tasks(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, tasks)
}

func (a *API) createClaim(w http.ResponseWriter, r *http.Request, user store.User) {
	var draft claims.Draft
	if !readJSON(w, r, &draft) {
		return
	}
	claim, err := a.Claims.Create(r.Context(), user.ID, draft)
	answerClaim(w, r, claim, err)
}

func (a *API) getClaim(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.Get(r.Context(), user.ID, r.PathValue("id"))
	answerClaim(w, r, claim, err)
}

func (a *API) patchClaim(w http.ResponseWriter, r *http.Request, user store.User) {
	var change claims.Change
	if !readJSON(w, r, &change) {
		return
	}
	claim, err := a.Claims.Update(r.Context(), user.ID, r.PathValue("id"), change)
	answerClaim(w, r, claim, err)
}

func (a *API) deleteClaim(w http.ResponseWriter, r *http.Request, user store.User) {
	if err := a.Claims.Delete(r.Context(), user.ID, r.PathValue("id")); err != nil {
		fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

type copied struct {
	ID string `json:"id"`
}

func (a *API) copyClaim(w http.ResponseWriter, r *http.Request, user store.User) {
	var key claims.Key
	if !readJSON(w, r, &key) {
		return
	}
	id, err := a.Claims.Copy(r.Context(), user.ID, r.PathValue("id"), key)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, copied{id})
}

func (a *API) shareLog(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.ShareLog(r.Context(), user.ID, r.PathValue("id"), r.PathValue("group"))
	answerClaim(w, r, claim, err)
}

func (a *API) unshareLog(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.UnshareLog(r.Context(), user.ID, r.PathValue("id"), r.PathValue("group"))
	answerClaim(w, r, claim, err)
}

func (a *API) leave(w http.ResponseWriter, r *http.Request, user store.User) {
	var stamp claims.Stamp
	if !readJSON(w, r, &stamp) {
		return
	}
	claim, err := a.Claims.Leave(r.Context(), user.ID, r.PathValue("id"), stamp)
	answerClaim(w, r, claim, err)
}

func (a *API) comeBack(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.ComeBack(r.Context(), user.ID, r.PathValue("id"))
	answerClaim(w, r, claim, err)
}

func (a *API) addEntry(w http.ResponseWriter, r *http.Request, user store.User) {
	var entry claims.NewEntry
	if !readJSON(w, r, &entry) {
		return
	}
	claim, err := a.Claims.AddEntry(r.Context(), user.ID, r.PathValue("id"), entry)
	answerClaim(w, r, claim, err)
}

func (a *API) deleteEntry(w http.ResponseWriter, r *http.Request, user store.User) {
	entry, err := strconv.ParseInt(r.PathValue("entry"), 10, 64)
	if err != nil {
		fail(w, r, claims.ErrNotFound)
		return
	}
	claim, err := a.Claims.DeleteEntry(r.Context(), user.ID, r.PathValue("id"), entry)
	answerClaim(w, r, claim, err)
}

func (a *API) addRound(w http.ResponseWriter, r *http.Request, user store.User) {
	var round claims.NewRound
	if !readJSON(w, r, &round) {
		return
	}
	claim, err := a.Claims.AddRound(r.Context(), user.ID, r.PathValue("id"), round)
	answerClaim(w, r, claim, err)
	a.InvitationMails.Wake()
	a.RoundMails.Wake()
}

func (a *API) createWager(w http.ResponseWriter, r *http.Request, user store.User) {
	var wager claims.Wager
	if !readJSON(w, r, &wager) {
		return
	}
	claim, err := a.Claims.CreateWager(r.Context(), user, wager)
	answerClaim(w, r, claim, err)
}

func (a *API) setResult(w http.ResponseWriter, r *http.Request, user store.User) {
	var result claims.NewResult
	if !readJSON(w, r, &result) {
		return
	}
	claim, err := a.Claims.SetResult(r.Context(), user.ID, r.PathValue("id"), result)
	answerClaim(w, r, claim, err)
}

func (a *API) clearResult(w http.ResponseWriter, r *http.Request, user store.User) {
	claim, err := a.Claims.ClearResult(r.Context(), user.ID, r.PathValue("id"))
	answerClaim(w, r, claim, err)
}

func (a *API) propose(w http.ResponseWriter, r *http.Request, user store.User) {
	var proposal claims.NewProposal
	if !readJSON(w, r, &proposal) {
		return
	}
	claim, err := a.Claims.Propose(r.Context(), user.ID, r.PathValue("id"), proposal)
	answerClaim(w, r, claim, err)
	a.ResultMails.Wake()
}

func (a *API) setVote(w http.ResponseWriter, r *http.Request, user store.User) {
	proposal, ok := number(w, r, "proposal")
	var vote claims.Vote
	if !ok || !readJSON(w, r, &vote) {
		return
	}
	claim, err := a.Claims.SetVote(r.Context(), user.ID, r.PathValue("id"), proposal, vote)
	answerClaim(w, r, claim, err)
}

func (a *API) withdrawProposal(w http.ResponseWriter, r *http.Request, user store.User) {
	proposal, ok := number(w, r, "proposal")
	if !ok {
		return
	}
	claim, err := a.Claims.WithdrawProposal(r.Context(), user.ID, r.PathValue("id"), proposal)
	answerClaim(w, r, claim, err)
	a.InvitationMails.Wake() // they wait while a result is proposed
	a.RoundMails.Wake()
}

func (a *API) setReceived(received bool) func(http.ResponseWriter, *http.Request, store.User) {
	return func(w http.ResponseWriter, r *http.Request, user store.User) {
		settlement, ok := number(w, r, "settlement")
		if !ok {
			return
		}
		claim, err := a.Claims.SetReceived(r.Context(), user.ID, r.PathValue("id"), settlement, received)
		answerClaim(w, r, claim, err)
	}
}

func (a *API) getPayments(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.Payments(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (a *API) getOffline(w http.ResponseWriter, r *http.Request, user store.User) {
	all, err := a.Claims.Offline(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, all)
}

func (a *API) getStats(w http.ResponseWriter, r *http.Request, user store.User) {
	stats, err := a.Claims.Stats(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, stats)
}

func answerClaim(w http.ResponseWriter, r *http.Request, claim claims.View, err error) {
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, claim)
}
