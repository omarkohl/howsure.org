package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type notificationList struct {
	Notifications []claims.Notification `json:"notifications"`
}

func (a *API) listNotifications(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.Notifications(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, notificationList{list})
}

func (a *API) listReadNotifications(w http.ResponseWriter, r *http.Request, user store.User) {
	list, err := a.Claims.ReadOnes(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, notificationList{list})
}

func (a *API) readNotifications(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		IDs []int64 `json:"ids"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	answerDone(w, r, a.Claims.ReadNotifications(r.Context(), user.ID, body.IDs))
}
