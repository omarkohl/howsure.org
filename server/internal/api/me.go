package api

import (
	"net/http"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type me struct {
	Key          string  `json:"key"`
	Username     *string `json:"username"`
	DisplayName  *string `json:"displayName"`
	Email        string  `json:"email"`
	RemindResult bool    `json:"remindResult"`
}

func meOf(user store.User) me {
	m := me{Key: user.Key, Email: user.Email, RemindResult: user.RemindResult}
	if user.Username != "" {
		m.Username = &user.Username
	}
	if user.DisplayName != "" {
		m.DisplayName = &user.DisplayName
	}
	return m
}

func (a *API) getMe(w http.ResponseWriter, _ *http.Request, user store.User) {
	writeJSON(w, http.StatusOK, meOf(user))
}

func (a *API) patchMe(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Username     *string `json:"username"`
		DisplayName  *string `json:"displayName"`
		RemindResult *bool   `json:"remindResult"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	hasNames := body.Username != nil || body.DisplayName != nil
	if !hasNames && body.RemindResult == nil {
		writeInvalidBody(w)
		return
	}
	var err error
	if hasNames {
		user, err = a.Auth.SetNames(r.Context(), user, body.Username, body.DisplayName)
	}
	if err == nil && body.RemindResult != nil {
		user, err = a.Auth.SetRemindResult(r.Context(), user, *body.RemindResult)
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, meOf(user))
}

// turnRemindersOff is for the link in a mail, on any device. The token says whose reminders they are.
func (a *API) turnRemindersOff(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Token string `json:"token"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	if err := a.Reminders.TurnOff(r.Context(), body.Token); err != nil {
		fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *API) startEmailChange(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Email string `json:"email"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	id, err := a.Auth.StartEmailChange(r.Context(), user, body.Email, a.client(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, mailSent{id})
}

type mailedCode struct {
	Confirmation string `json:"confirmation"`
	Code         string `json:"code"`
}

func (a *API) confirmEmailChange(w http.ResponseWriter, r *http.Request, user store.User) {
	var body mailedCode
	if !readJSON(w, r, &body) {
		return
	}
	user, err := a.Auth.ConfirmEmailChange(r.Context(), user, body.Confirmation, body.Code)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, meOf(user))
}

func (a *API) startDeletion(w http.ResponseWriter, r *http.Request, user store.User) {
	id, err := a.Auth.StartDeletion(r.Context(), user, a.client(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, mailSent{id})
}

func (a *API) confirmDeletion(w http.ResponseWriter, r *http.Request, user store.User) {
	var body mailedCode
	if !readJSON(w, r, &body) {
		return
	}
	if err := a.Auth.Delete(r.Context(), user, body.Confirmation, body.Code, a.Claims.RemoveUser); err != nil {
		fail(w, r, err)
		return
	}
	a.endSession(w)
}

// export is written for a person to read.
type export struct {
	Account exportedAccount   `json:"account"`
	Claims  []claims.Exported `json:"claims"`
	// Invitations are those that the user has got and not accepted.
	Invitations []claims.ExportedReceived `json:"invitations"`
}

type exportedAccount struct {
	me
	CreatedAt time.Time          `json:"createdAt"`
	Sessions  []exportedSession  `json:"sessions"`
	Mails     []exportedMail     `json:"mails"`
	Reminders []exportedReminder `json:"reminders"`
}

type exportedSession struct {
	LastSeenAt time.Time `json:"lastSeenAt"`
}

type exportedMail struct {
	Purpose string     `json:"purpose"`
	Email   string     `json:"email"`
	SentAt  time.Time  `json:"sentAt"`
	UsedAt  *time.Time `json:"usedAt"`
}

type exportedReminder struct {
	ExpectedOn string    `json:"expectedOn"`
	SentAt     time.Time `json:"sentAt"`
}

func (a *API) export(w http.ResponseWriter, r *http.Request, user store.User) {
	records, err := a.Auth.Records(r.Context(), user)
	if err != nil {
		fail(w, r, err)
		return
	}
	all, received, err := a.Claims.Export(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	account := exportedAccount{
		me: meOf(user), CreatedAt: records.CreatedAt.UTC(),
		Sessions: []exportedSession{}, Mails: []exportedMail{}, Reminders: []exportedReminder{},
	}
	for _, seen := range records.Sessions {
		account.Sessions = append(account.Sessions, exportedSession{seen.UTC()})
	}
	for _, m := range records.Mails {
		mail := exportedMail{Purpose: m.Purpose, Email: m.Email, SentAt: m.SentAt.UTC()}
		if m.UsedAt != nil {
			used := m.UsedAt.UTC()
			mail.UsedAt = &used
		}
		account.Mails = append(account.Mails, mail)
	}
	for _, m := range records.Reminders {
		account.Reminders = append(account.Reminders, exportedReminder{m.ExpectedOn, m.SentAt.UTC()})
	}
	writeJSON(w, http.StatusOK, export{account, all, received})
}
