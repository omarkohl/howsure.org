package api

import (
	"errors"
	"log/slog"
	"net/http"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

var (
	errNotAdmin = errors.New("only for admins of the site")
	errNoGroup  = errors.New("there is no such group")
)

// isAdmin goes by the address: whoever can read its mails is the one that the configuration names.
func (a *API) isAdmin(user store.User) bool { return slices.Contains(a.Admins, user.Email) }

func (a *API) admin(handler func(http.ResponseWriter, *http.Request, store.User)) http.HandlerFunc {
	return a.loggedIn(func(w http.ResponseWriter, r *http.Request, user store.User) {
		if !a.isAdmin(user) {
			fail(w, r, errNotAdmin)
			return
		}
		handler(w, r, user)
	})
}

const (
	activeDays  = 30
	shownMonths = 12
)

type counts struct {
	Accounts    int `json:"accounts"`
	Wagers      int `json:"wagers"`
	Predictions int `json:"predictions"`
}

type monthCounts struct {
	Month string `json:"month"`
	counts
}

// siteStatistics has only totals: nothing about single people, or what they write.
type siteStatistics struct {
	Active int    `json:"active"`
	Total  counts `json:"total"`
	// Accepted invitations to a wager, and accounts in two wagers or more.
	Accepted  int `json:"accepted"`
	Returning int `json:"returning"`
	// Months are the last ones, the present one first.
	Months []monthCounts `json:"months"`
}

func (a *API) getSiteStatistics(w http.ResponseWriter, r *http.Request, _ store.User) {
	now := a.Now().UTC()
	var s siteStatistics
	var byMonth map[string]store.Counts
	if err := a.Store.Read(r.Context(), func(tx *store.Tx) (err error) {
		if s.Active, err = tx.Active(now.AddDate(0, 0, -activeDays)); err != nil {
			return err
		}
		if s.Accepted, err = tx.Accepted(); err != nil {
			return err
		}
		if s.Returning, err = tx.Returning(); err != nil {
			return err
		}
		byMonth, err = tx.CountsByMonth()
		return err
	}); err != nil {
		fail(w, r, err)
		return
	}
	for _, c := range byMonth {
		s.Total.Accounts += c.Accounts
		s.Total.Wagers += c.Wagers
		s.Total.Predictions += c.Predictions
	}
	for i := range shownMonths {
		month := time.Date(now.Year(), now.Month()-time.Month(i), 1, 0, 0, 0, 0, time.UTC).Format("2006-01")
		s.Months = append(s.Months, monthCounts{month, counts(byMonth[month])})
	}
	writeJSON(w, http.StatusOK, s)
}

type addressChange struct {
	Username string `json:"username"`
	Email    string `json:"email"`
}

func (a *API) startAddressChange(w http.ResponseWriter, r *http.Request, admin store.User) {
	var body addressChange
	if !readJSON(w, r, &body) {
		return
	}
	id, err := a.Auth.StartEmailChangeByAdmin(r.Context(), admin, body.Username, body.Email, a.client(r), languageOf(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, mailSent{id})
}

type changedAddress struct {
	addressChange
	// Told is whether the notice to the old address went out.
	Told bool `json:"told"`
}

func (a *API) confirmAddressChange(w http.ResponseWriter, r *http.Request, admin store.User) {
	var body struct {
		addressChange
		mailedCode
	}
	if !readJSON(w, r, &body) {
		return
	}
	user, notice, err := a.Auth.ChangeEmailByAdmin(r.Context(), admin, body.Username, body.Email, body.Confirmation, body.Code)
	if err != nil {
		fail(w, r, err)
		return
	}
	if notice != nil {
		slog.Error("notice of a changed address not sent", "error", oneLine(notice))
	}
	writeJSON(w, http.StatusOK, changedAddress{addressChange{user.Username, user.Email}, notice == nil})
}

func (a *API) appointGroupAdmin(w http.ResponseWriter, r *http.Request, _ store.User) {
	var body struct {
		Group    string `json:"group"`
		Username string `json:"username"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	err := a.Groups.AppointBySiteAdmin(r.Context(), body.Group, body.Username)
	if errors.Is(err, groups.ErrNotFound) {
		err = errNoGroup // the other answer is for members
	}
	answerDone(w, r, err)
}
