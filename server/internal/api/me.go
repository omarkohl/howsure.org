package api

import (
	"context"
	"errors"
	"net/http"
	"net/url"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type me struct {
	Key             string  `json:"key"`
	Username        *string `json:"username"`
	DisplayName     *string `json:"displayName"`
	Email           string  `json:"email"`
	RemindResult    bool    `json:"remindResult"`
	MailInvitation  bool    `json:"mailInvitation"`
	MailResult      bool    `json:"mailResult"`
	Language        *string `json:"language"`
	Stakes          *string `json:"stakes"`
	Amount          *int64  `json:"amount"`
	Shortcuts       bool    `json:"shortcuts"`
	StartsWithTable bool    `json:"startsWithTable"`
	DateFormat      string  `json:"dateFormat"`
	Admin           bool    `json:"admin"`
}

func (a *API) meOf(user store.User) me {
	m := me{
		Key: user.Key, Email: user.Email,
		RemindResult: user.RemindResult, MailInvitation: user.MailInvitation, MailResult: user.MailResult,
	}
	m.Username, m.DisplayName = orNil(user.Username), orNil(user.DisplayName)
	m.Language, m.Stakes = orNil(user.Language), orNil(user.Stakes)
	m.Shortcuts, m.StartsWithTable, m.DateFormat = user.Shortcuts, user.StartsWithTable, user.DateFormat
	m.Admin = a.isAdmin(user)
	if user.Amount > 0 {
		m.Amount = &user.Amount
	}
	return m
}

func orNil(text string) *string {
	if text == "" {
		return nil
	}
	return &text
}

func (a *API) getMe(w http.ResponseWriter, _ *http.Request, user store.User) {
	writeJSON(w, http.StatusOK, a.meOf(user))
}

func (a *API) patchMe(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Username        *string `json:"username"`
		DisplayName     *string `json:"displayName"`
		RemindResult    *bool   `json:"remindResult"`
		MailInvitation  *bool   `json:"mailInvitation"`
		MailResult      *bool   `json:"mailResult"`
		Language        *string `json:"language"`
		Stakes          *string `json:"stakes"`
		Amount          *int64  `json:"amount"`
		Shortcuts       *bool   `json:"shortcuts"`
		StartsWithTable *bool   `json:"startsWithTable"`
		DateFormat      *string `json:"dateFormat"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	hasNames := body.Username != nil || body.DisplayName != nil
	settings := auth.Settings{
		RemindResult: body.RemindResult, MailInvitation: body.MailInvitation, MailResult: body.MailResult,
		Language: body.Language, Stakes: body.Stakes, Amount: body.Amount,
		Shortcuts: body.Shortcuts, StartsWithTable: body.StartsWithTable, DateFormat: body.DateFormat,
	}
	hasSettings := settings != auth.Settings{}
	if !hasNames && !hasSettings {
		writeInvalidBody(w)
		return
	}
	var err error
	if hasNames {
		user, err = a.Auth.SetNames(r.Context(), user, body.Username, body.DisplayName)
	}
	if err == nil && hasSettings {
		user, err = a.Auth.SetSettings(r.Context(), user, settings)
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, a.meOf(user))
}

// These are for the links in mails, on any device. The token says who has got the mail.

func (a *API) turnRemindersOff(w http.ResponseWriter, r *http.Request) {
	turnOff(w, r, a.Reminders.TurnOff)
}

func (a *API) turnInvitationMailsOff(w http.ResponseWriter, r *http.Request) {
	turnOff(w, r, a.invitationMailsOff)
}

func (a *API) invitationMailsOff(ctx context.Context, token string) error {
	if auth.IsAboutAddress(token) { // a mail that a user has sent to an address
		return a.Auth.RefuseLinks(ctx, token)
	}
	return a.InvitationMails.TurnOff(ctx, token)
}

// unsubscribe is for the button of a mail program (RFC 8058): the token is in the address, and the body says nothing
// new. Only the pattern of an address gets into the log.
func (a *API) unsubscribe(w http.ResponseWriter, r *http.Request) {
	off, ok := map[string]func(context.Context, string) error{
		"reminders":   a.Reminders.TurnOff,
		"invitations": a.invitationMailsOff,
		"results":     a.ResultMails.TurnOff,
	}[r.PathValue("kind")]
	if !ok {
		fail(w, r, reminders.ErrOver)
		return
	}
	answerDone(w, r, off(r.Context(), r.PathValue("token")))
}

// showUnsubscribe is for a mail program that only opens the address. It turns nothing off, as programs that look for
// viruses open addresses too, but leads to the page that asks.
func (a *API) showUnsubscribe(w http.ResponseWriter, r *http.Request) {
	kind := r.PathValue("kind")
	if !slices.Contains([]string{"reminders", "invitations", "results"}, kind) {
		fail(w, r, reminders.ErrOver)
		return
	}
	w.Header().Set("Location", a.BaseURL+"/"+kind+"#"+url.PathEscape(r.PathValue("token")))
	w.WriteHeader(http.StatusSeeOther)
}

func (a *API) turnResultMailsOff(w http.ResponseWriter, r *http.Request) {
	turnOff(w, r, a.ResultMails.TurnOff)
}

func turnOff(w http.ResponseWriter, r *http.Request, off func(context.Context, string) error) {
	var body struct {
		Token string `json:"token"`
	}
	if readJSON(w, r, &body) {
		answerDone(w, r, off(r.Context(), body.Token))
	}
}

func (a *API) startEmailChange(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Email string `json:"email"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	id, err := a.Auth.StartEmailChange(r.Context(), user, body.Email, a.client(r), languageOf(r))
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

func (a *API) askNewAddress(w http.ResponseWriter, r *http.Request, user store.User) {
	var body struct {
		Email string `json:"email"`
		mailedCode
	}
	if !readJSON(w, r, &body) {
		return
	}
	id, err := a.Auth.AskNewAddress(r.Context(), user, body.Email, body.Confirmation, body.Code, a.client(r), languageOf(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, mailSent{id})
}

func (a *API) confirmEmailChange(w http.ResponseWriter, r *http.Request, user store.User) {
	var body mailedCode
	if !readJSON(w, r, &body) {
		return
	}
	user, err := a.Auth.ConfirmEmailChange(r.Context(), user, a.session(r), body.Confirmation, body.Code, languageOf(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, a.meOf(user))
}

func (a *API) startDeletion(w http.ResponseWriter, r *http.Request, user store.User) {
	id, err := a.Auth.StartDeletion(r.Context(), user, a.client(r), languageOf(r))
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
	if err := a.Auth.Delete(r.Context(), user, body.Confirmation, body.Code, a.removeUser); err != nil {
		fail(w, r, err)
		return
	}
	a.endSession(w)
}

func (a *API) removeUser(tx *store.Tx, user int64) error {
	return errors.Join(a.Claims.RemoveUser(tx, user), a.Groups.RemoveUser(tx, user))
}

// export is written for a person to read.
type export struct {
	Account exportedAccount   `json:"account"`
	Claims  []claims.Exported `json:"claims"`
	// Invitations are those that the user has got and not accepted.
	Invitations []claims.ExportedReceived `json:"invitations"`
	// Notices say what has become of invitations to others.
	Notices []claims.ExportedNotice `json:"notices"`
	Groups  []groups.Exported       `json:"groups"`
	// GroupInvitations are like Invitations.
	GroupInvitations []claims.ExportedReceived `json:"groupInvitations"`
}

type exportedAccount struct {
	me
	CreatedAt time.Time          `json:"createdAt"`
	Sessions  []exportedSession  `json:"sessions"`
	Mails     []exportedMail     `json:"mails"`
	Reminders []exportedReminder `json:"reminders"`
	// InvitationMails are those about invitations.
	InvitationMails []exportedSentMail `json:"invitationMails"`
	// ResultMails are those about proposed results.
	ResultMails []exportedSentMail `json:"resultMails"`
	Blocked     []exportedBlock    `json:"blocked"`
	// Picture is a JPEG in base64, or null.
	Picture []byte `json:"picture"`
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

type exportedSentMail struct {
	SentAt time.Time `json:"sentAt"`
}

type exportedBlock struct {
	Username string    `json:"username"`
	Since    time.Time `json:"since"`
}

func (a *API) export(w http.ResponseWriter, r *http.Request, user store.User) {
	records, err := a.Auth.Records(r.Context(), user)
	if err != nil {
		fail(w, r, err)
		return
	}
	all, received, notices, err := a.Claims.Export(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	memberships, asked, err := a.Groups.Export(r.Context(), user.ID)
	if err != nil {
		fail(w, r, err)
		return
	}
	account := exportedAccount{
		me: a.meOf(user), CreatedAt: records.CreatedAt.UTC(),
		Sessions: []exportedSession{}, Mails: []exportedMail{}, Reminders: []exportedReminder{},
		InvitationMails: []exportedSentMail{}, ResultMails: []exportedSentMail{}, Blocked: []exportedBlock{},
		Picture: records.Picture,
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
	for _, sent := range records.InvitationMails {
		account.InvitationMails = append(account.InvitationMails, exportedSentMail{sent.UTC()})
	}
	for _, sent := range records.ResultMails {
		account.ResultMails = append(account.ResultMails, exportedSentMail{sent.UTC()})
	}
	for _, b := range records.Blocked {
		account.Blocked = append(account.Blocked, exportedBlock{b.Username, b.Since.UTC()})
	}
	writeJSON(w, http.StatusOK, export{account, all, received, notices, memberships, asked})
}
