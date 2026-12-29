package api

import (
	"net/http"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

func (a *API) closeNotice(w http.ResponseWriter, r *http.Request, user store.User) {
	if id, ok := number(w, r, "id"); ok {
		answerDone(w, r, a.Claims.CloseNotice(r.Context(), user.ID, id))
	}
}
