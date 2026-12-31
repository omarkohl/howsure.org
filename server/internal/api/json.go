package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
)

// maxBody is more than the longest claim with all its texts needs.
const maxBody = 64 << 10

type errorBody struct {
	Error errorDetail `json:"error"`
}

type errorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// writeError tells the client a code to act on and a message in plain English for people. Internal
// errors belong into the log, not into the message.
func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, errorBody{errorDetail{code, message}})
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(value); err != nil {
		slog.Warn("answer not sent", "error", err)
	}
}

// readJSON fills into from the body. If that fails, it answers the request and returns false.
func readJSON(w http.ResponseWriter, r *http.Request, into any) bool {
	if kind, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type")); kind != "application/json" {
		writeError(w, http.StatusUnsupportedMediaType, "invalid_request", "The body must be application/json.")
		return false
	}
	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody))
	decoder.DisallowUnknownFields()
	err := decoder.Decode(into)
	if err == nil {
		if _, err = decoder.Token(); err == io.EOF {
			return true
		}
	}
	if tooLarge := new(http.MaxBytesError); errors.As(err, &tooLarge) {
		writeError(w, http.StatusRequestEntityTooLarge, "too_large", "This is too much text. Make it shorter.")
		return false
	}
	writeInvalidBody(w)
	return false
}

func writeInvalidBody(w http.ResponseWriter) {
	writeError(w, http.StatusBadRequest, "invalid_request", "The app and the server do not have the same version. Load the page again.")
}

type answer struct {
	status        int
	code, message string
}

// answers to the errors that the user or the client can do something about
var answers = map[error]answer{
	auth.ErrInvalidAddress: {http.StatusBadRequest, "invalid_address",
		"This is not an email address."},
	auth.ErrSameAddress: {http.StatusBadRequest, "invalid_address",
		"This is the address of your account already."},
	auth.ErrAddressTaken: {http.StatusConflict, "address_taken",
		"This address has got an account of its own in the meantime. Log in with it to delete that one, or use another address."},
	auth.ErrTheirAddress: {http.StatusBadRequest, "invalid_address",
		"This is the address of this account already."},
	auth.ErrTheirAddressTaken: {http.StatusConflict, "address_taken",
		"This address has an account of its own. Use another one, or let its owner delete that account first."},
	auth.ErrNoUser: {http.StatusNotFound, "not_found",
		"Nobody has this username."},
	errNotAdmin: {http.StatusForbidden, "not_allowed",
		"Only an admin of this site can do this."},
	errNoGroup: {http.StatusNotFound, "not_found",
		"There is no such group."},
	auth.ErrTooManyMails: {http.StatusTooManyRequests, "too_many_mails",
		"There were 3 mails to this address within an hour. Use the last one, or try again later."},
	auth.ErrTooManyInDay: {http.StatusTooManyRequests, "too_many_mails",
		"There were 12 mails to this address within a day. Use the last one, or try again tomorrow."},
	auth.ErrTooManyLinks: {http.StatusTooManyRequests, "too_many_mails",
		"You have sent enough mails for today. Send the link yourself, for example in a chat."},
	auth.ErrTooManyToThem: {http.StatusTooManyRequests, "too_many_mails",
		"This address has got enough mails for today. Send the link yourself, for example in a chat."},
	auth.ErrRefusesMails: {http.StatusConflict, "mail_refused",
		"This person wants no mails from here. Send them the link yourself."},
	auth.ErrTooManyRequests: {http.StatusTooManyRequests, "too_many_mails",
		"Too many mails were asked for from your connection. Try again in an hour."},
	auth.ErrTooManyToday: {http.StatusTooManyRequests, "too_many_mails",
		"This site cannot send more mails today. Try again tomorrow."},
	auth.ErrMail: {http.StatusServiceUnavailable, "mail_failed",
		"The mail could not be sent. Check the address, or try again later."},
	auth.ErrOver: {http.StatusGone, "confirmation_over",
		"This mail is too old, was used already, or the code was wrong too often. Ask for a new one."},
	reminders.ErrOver: {http.StatusGone, "link_over",
		"This link does not work any more."},
	auth.ErrNoSession: {http.StatusUnauthorized, "not_logged_in",
		"You are not logged in."},
	errOtherAccount: {http.StatusConflict, "other_account",
		"This browser is logged in to another account now. Nothing was changed."},
	errOutdatedPage: {http.StatusConflict, "outdated_page",
		"This page is older than the server. Load it again: what you have typed stays."},
	auth.ErrInvalidUsername: {http.StatusBadRequest, "invalid_username",
		"Use 3 to 20 characters: a-z, 0-9, - and _."},
	auth.ErrInvalidDisplayName: {http.StatusBadRequest, "invalid_display_name",
		"The name must have 1 to 50 visible characters."},
	auth.ErrInvalidLanguage:   {http.StatusBadRequest, "invalid_input", "There is no such language."},
	auth.ErrInvalidAmount:     {http.StatusBadRequest, "invalid_input", "There is no such amount."},
	auth.ErrInvalidDateFormat: {http.StatusBadRequest, "invalid_input", "There is no such date format."},
	auth.ErrInvalidStakes:     {http.StatusBadRequest, "invalid_input", "There is no such unit."},
	auth.ErrUsernameTaken: {http.StatusConflict, "username_taken",
		"This name is taken."},
	auth.ErrTooManyNames: {http.StatusTooManyRequests, "too_many_names",
		"You have changed your username 3 times within a day. Try again tomorrow."},
	claims.ErrNotFound: {http.StatusNotFound, "not_found",
		"This does not exist, or it is not shared with you."},
	claims.ErrNotAllowed: {http.StatusForbidden, "not_allowed",
		"You are not allowed to do this."},
	claims.ErrHasResult: {http.StatusConflict, "has_result",
		"There is a result already. Remove it first."},
	claims.ErrHasRound: {http.StatusConflict, "has_round",
		"This is a wager already."},
	claims.ErrRoundEntry: {http.StatusConflict, "round_entry",
		"This is part of the wager. It cannot be deleted."},
	claims.ErrLogMoved: {http.StatusConflict, "log_moved",
		"You have made a copy of this. Private numbers belong there now."},
	claims.ErrLastEntry: {http.StatusConflict, "last_entry",
		"This is the only entry. Delete the whole prediction instead."},
	claims.ErrConflict: {http.StatusConflict, "conflict",
		"This was changed in the meantime. Nothing was saved."},
	claims.ErrNeedsOthers: {http.StatusConflict, "needs_others",
		"Others with an account take part, so you cannot decide this alone."},
	claims.ErrRoundWaits: {http.StatusConflict, "round_waits",
		"This waits for people. It has to start or end first."},
	claims.ErrRoundOver: {http.StatusConflict, "round_over",
		"This has started or ended in the meantime. Nothing was saved."},
	claims.ErrTooFew: {http.StatusConflict, "too_few",
		"At least two people have to be ready."},
	claims.ErrInvitationOver: {http.StatusGone, "invitation_over",
		"This invitation does not work any more."},
	claims.ErrProposed: {http.StatusConflict, "result_proposed",
		"Somebody has said what happened. First all have to agree about that."},
	claims.ErrCancelProposed: {http.StatusConflict, "cancel_proposed",
		"It is proposed to cancel a round. First that has to be decided."},
	claims.ErrChangeProposed: {http.StatusConflict, "change_proposed",
		"It is proposed to change the text. First that has to be decided."},
	claims.ErrShareProposed: {http.StatusConflict, "share_proposed",
		"It is proposed who sees the wager. First that has to be decided."},
	claims.ErrPublicLinkOver: {http.StatusGone, "public_link_over",
		"This link does not work any more."},
	claims.ErrNoGroup: {http.StatusNotFound, "not_found",
		"This group does not exist, or you are not in it."},
	claims.ErrWagerNotShared: {http.StatusConflict, "wager_not_shared",
		"The others have not agreed that this group sees the wager. Make a copy to share your own numbers."},
	claims.ErrProposalOver: {http.StatusGone, "proposal_over",
		"This was decided, withdrawn or replaced in the meantime. Nothing was changed."},
	claims.ErrPaymentOver: {http.StatusGone, "payment_over",
		"The payments of this wager have changed in the meantime. This change was not saved."},
	auth.ErrTooManyMisses: {http.StatusTooManyRequests, "too_many_names",
		"You have typed 20 usernames today that nobody has. Try again tomorrow, or invite with a link."},
	claims.ErrTooManyInvitations: {http.StatusTooManyRequests, "too_many_invitations",
		"You can give 20 invitations a day, renewed ones included. Try again tomorrow."},
	claims.ErrNobody: {http.StatusNotFound, "not_found",
		"Nobody has this username."},
	claims.ErrTakesPart: {http.StatusConflict, "takes_part",
		"You take part already."},
	claims.ErrOwnGuest: {http.StatusConflict, "own_guest",
		"This link is for your guest. Send it to them."},
	groups.ErrNotFound: {http.StatusNotFound, "not_found",
		"This group does not exist, or you are not in it."},
	groups.ErrNotAllowed: {http.StatusForbidden, "not_allowed",
		"Only an admin of the group can do this."},
	groups.ErrNoMember: {http.StatusNotFound, "not_found",
		"This person is not in the group."},
	groups.ErrLinkOver: {http.StatusGone, "invitation_over",
		"This link does not work any more. Ask for a new one."},
	groups.ErrFull: {http.StatusConflict, "group_full",
		"This group has 100 members already. That is the most."},
	groups.ErrTooManyGroups: {http.StatusConflict, "too_many_groups",
		"You are in 50 groups already. That is the most."},
	claims.ErrOutcomesFixed: {http.StatusConflict, "outcomes_fixed",
		"Outcomes can only be added or removed before there is a second entry or a wager."},
}

// fail answers with an error. Errors that nobody expects are logged.
func fail(w http.ResponseWriter, r *http.Request, err error) {
	if wrong := (auth.WrongCodeError{}); errors.As(err, &wrong) {
		writeError(w, http.StatusBadRequest, "wrong_code", wrongCodeMessage(wrong.Left))
		return
	}
	if invalid := (claims.InvalidError{}); errors.As(err, &invalid) {
		writeError(w, http.StatusBadRequest, "invalid_input", invalid.Message)
		return
	}
	for known, a := range answers {
		if errors.Is(err, known) {
			if a.status >= 500 || known == auth.ErrTooManyToday {
				slog.Error("request failed", "path", r.Pattern, "error", oneLine(err))
			}
			writeError(w, a.status, a.code, a.message)
			return
		}
	}
	level := slog.LevelError
	if errors.Is(err, context.Canceled) && r.Context().Err() != nil {
		level = slog.LevelDebug // the browser has given up, for example because the page was closed
	}
	slog.Log(r.Context(), level, "request failed", "path", r.Pattern, "error", oneLine(err))
	writeError(w, http.StatusInternalServerError, "internal", "Something went wrong on the server.")
}

func wrongCodeMessage(left int) string {
	switch left {
	case 0:
		return "The code is not right. That was the last try: ask for a new mail."
	case 1:
		return "The code is not right. You have one more try."
	}
	return fmt.Sprintf("The code is not right. You have %d more tries.", left)
}

func oneLine(err error) string {
	return strings.ReplaceAll(err.Error(), "\n", "; ")
}
