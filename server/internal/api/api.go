// Package api answers everything under /api/, in JSON. openapi.yaml describes it.
package api

import (
	"errors"
	"log/slog"
	"net/http"
	netmail "net/mail"
	"strings"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/groups"
	"github.com/omarkohl/howsure.org/server/internal/push"
	"github.com/omarkohl/howsure.org/server/internal/reminders"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Version is that of the requests and answers in openapi.yaml, which says when to raise it.
const Version = "14"

type Config struct {
	Store     *store.Store
	Auth      *auth.Auth
	Claims    *claims.Claims
	Groups    *groups.Groups
	Reminders *reminders.Reminders
	// These have to run, or nothing is sent.
	InvitationMails, GroupInvitationMails, ResultMails *reminders.Queue
	// Push has to run too.
	Push *push.Service
	// BaseURL is the public origin.
	BaseURL string
	// ProxyHeader is the header with the client address that the reverse proxy sets; empty without one.
	ProxyHeader string
	// Contact is who runs the site; nil if they do not say it.
	Contact *netmail.Address
	// Admins are the addresses of who may change accounts of others.
	Admins []string
	Now    func() time.Time
}

type API struct {
	Config
	mux     *http.ServeMux
	handler http.Handler
}

func New(cfg Config) *API {
	a := &API{Config: cfg, mux: http.NewServeMux()}
	for pattern, handler := range a.routes() {
		a.mux.HandleFunc(pattern, handler)
	}
	// Browsers say where a request comes from. Together with SameSite cookies, this keeps other sites
	// from acting for the user.
	protection := http.NewCrossOriginProtection()
	if err := protection.AddTrustedOrigin(cfg.BaseURL); err != nil {
		panic(err) // the configuration was checked
	}
	// From mail programs, some of which are a web page. The token says who it is, and no cookie
	protection.AddInsecureBypassPattern("POST /api/unsubscribe/{kind}/{token}")
	protection.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusForbidden, "cross_origin", "This request comes from another site.")
	}))
	a.handler = protection.Handler(http.HandlerFunc(a.route))
	return a
}

func (a *API) routes() map[string]http.HandlerFunc {
	return map[string]http.HandlerFunc{
		"GET /api/health":         a.health,
		"GET /api/contact":        a.getContact,
		"POST /api/login":         a.startLogin,
		"POST /api/login/confirm": a.confirmLogin,
		"POST /api/login/lookup":  a.lookUpLogin,
		"POST /api/logout":        a.logout,
		"GET /api/me":             a.withSession(a.getMe),
		"PATCH /api/me":           a.loggedIn(a.patchMe),

		"POST /api/me/email":              a.loggedIn(a.startEmailChange),
		"POST /api/me/email/new":          a.loggedIn(a.askNewAddress),
		"POST /api/me/email/confirm":      a.loggedIn(a.confirmEmailChange),
		"GET /api/admin/statistics":       a.admin(a.getSiteStatistics),
		"POST /api/admin/address":         a.admin(a.startAddressChange),
		"POST /api/admin/address/confirm": a.admin(a.confirmAddressChange),
		"POST /api/admin/group-admins":    a.admin(a.appointGroupAdmin),

		"POST /api/me/deletion":         a.loggedIn(a.startDeletion),
		"POST /api/me/deletion/confirm": a.loggedIn(a.confirmDeletion),
		"GET /api/me/export":            a.loggedIn(a.export),
		"POST /api/reminders/off":       a.turnRemindersOff,

		"GET /api/unsubscribe/{kind}/{token}":  a.showUnsubscribe,
		"POST /api/unsubscribe/{kind}/{token}": a.unsubscribe,

		"GET /api/notifications":                                    a.member(a.listNotifications),
		"GET /api/notifications/read":                               a.member(a.listReadNotifications),
		"POST /api/notifications/read":                              a.member(a.readNotifications),
		"POST /api/push/state":                                      a.member(a.pushState),
		"PUT /api/push/subscription":                                a.member(a.subscribePush),
		"DELETE /api/push/subscription":                             a.member(a.unsubscribePush),
		"GET /api/tasks":                                            a.member(a.getTasks),
		"DELETE /api/notices/{id}":                                  a.member(a.closeNotice),
		"GET /api/claims":                                           a.member(a.listClaims),
		"POST /api/claims":                                          a.member(a.createClaim),
		"GET /api/claims/{id}":                                      a.member(a.getClaim),
		"PATCH /api/claims/{id}":                                    a.member(a.patchClaim),
		"DELETE /api/claims/{id}":                                   a.member(a.deleteClaim),
		"PUT /api/claims/{id}/shares/{group}":                       a.member(a.shareLog),
		"DELETE /api/claims/{id}/shares/{group}":                    a.member(a.unshareLog),
		"POST /api/claims/{id}/copy":                                a.member(a.copyClaim),
		"POST /api/claims/{id}/leave":                               a.member(a.leave),
		"DELETE /api/claims/{id}/leave":                             a.member(a.comeBack),
		"POST /api/claims/{id}/entries":                             a.member(a.addEntry),
		"DELETE /api/claims/{id}/entries/{entry}":                   a.member(a.deleteEntry),
		"POST /api/claims/{id}/rounds":                              a.member(a.addRound),
		"DELETE /api/claims/{id}/rounds/{round}":                    a.member(a.withdrawRound),
		"POST /api/claims/{id}/rounds/{round}/start":                a.member(a.startRound),
		"PUT /api/claims/{id}/rounds/{round}/answer":                a.member(a.setAnswer),
		"DELETE /api/claims/{id}/rounds/{round}/answer":             a.member(a.leaveRound),
		"POST /api/claims/{id}/invitations":                         a.member(a.invite),
		"POST /api/claims/{id}/invitations/{invitation}":            a.member(a.renewInvitation),
		"DELETE /api/claims/{id}/invitations/{invitation}":          a.member(a.withdrawInvitation),
		"POST /api/invitations/lookup":                              a.memberOrNobody(a.lookUpInvitation),
		"POST /api/invitations/join":                                a.member(a.join),
		"POST /api/invitations/decline":                             a.memberOrNobody(a.decline),
		"POST /api/invitations/off":                                 a.turnInvitationMailsOff,
		"POST /api/guests/link":                                     a.member(a.newGuestLink),
		"POST /api/claims/{id}/link":                                a.member(a.renewLink),
		"DELETE /api/claims/{id}/link":                              a.member(a.endLink),
		"POST /api/links/lookup":                                    a.lookUpLink,
		"POST /api/links/mail":                                      a.member(a.mailLink),
		"POST /api/guests/lookup":                                   a.memberOrNobody(a.lookUpGuest),
		"POST /api/guests/decline":                                  a.member(a.declineGuest),
		"POST /api/guests/accept":                                   a.member(a.acceptGuest),
		"POST /api/people/lookup":                                   a.member(a.findUsername),
		"GET /api/people":                                           a.member(a.getPeople),
		"GET /api/pictures":                                         a.member(a.listPictures),
		"GET /api/pictures/{id}":                                    a.member(a.getPicture),
		"PUT /api/me/picture":                                       a.member(a.setPicture),
		"DELETE /api/me/picture":                                    a.member(a.deletePicture),
		"GET /api/blocks":                                           a.member(a.getBlocks),
		"PUT /api/blocks/{username}":                                a.member(a.block),
		"DELETE /api/blocks/{username}":                             a.member(a.unblock),
		"PUT /api/claims/{id}/result":                               a.member(a.setResult),
		"DELETE /api/claims/{id}/result":                            a.member(a.clearResult),
		"POST /api/claims/{id}/proposals":                           a.member(a.propose),
		"PUT /api/claims/{id}/proposals/{proposal}/vote":            a.member(a.setVote),
		"DELETE /api/claims/{id}/proposals/{proposal}":              a.member(a.withdrawProposal),
		"PUT /api/claims/{id}/settlements/{settlement}/received":    a.member(a.setReceived(true)),
		"DELETE /api/claims/{id}/settlements/{settlement}/received": a.member(a.setReceived(false)),
		"GET /api/payments":                                         a.member(a.getPayments),
		"POST /api/results/off":                                     a.turnResultMailsOff,
		"POST /api/wagers":                                          a.member(a.createWager),
		"GET /api/me/offline":                                       a.member(a.getOffline),
		"GET /api/groups":                                           a.member(a.listGroups),
		"GET /api/shared":                                           a.member(a.listShared),
		"POST /api/groups":                                          a.member(a.createGroup),
		"GET /api/groups/{id}":                                      a.member(a.getGroup),
		"PATCH /api/groups/{id}":                                    a.member(a.renameGroup),
		"GET /api/groups/{id}/rankings":                             a.member(a.getRankings),
		"POST /api/groups/{id}/link":                                a.member(a.newGroupLink),
		"POST /api/groups/{id}/invitations":                         a.member(a.inviteToGroup),
		"DELETE /api/groups/{id}/invitations/{invitation}":          a.member(a.withdrawGroupInvitation),
		"PATCH /api/groups/{id}/members/{member}":                   a.member(a.appointAdmin),
		"DELETE /api/groups/{id}/members/{member}":                  a.member(a.removeMember),
		"POST /api/groups/lookup":                                   a.memberOrNobody(a.lookUpGroup),
		"POST /api/groups/join":                                     a.member(a.joinGroup),
		"POST /api/groups/decline":                                  a.memberOrNobody(a.declineGroup),
		"GET /api/me/stats":                                         a.member(a.getStats),
	}
}

func (a *API) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	a.handler.ServeHTTP(w, r)
}

func (a *API) route(w http.ResponseWriter, r *http.Request) {
	if page := r.Header.Get("X-Api-Version"); page != "" && page != Version {
		fail(w, r, errOutdatedPage)
		return
	}
	if _, pattern := a.mux.Handler(r); pattern == "" {
		a.noRoute(w, r)
		return
	}
	a.mux.ServeHTTP(w, r)
}

// Installed apps start with the version that they have stored, and pages stay open for weeks.
var errOutdatedPage = errors.New("sent by a page of another version")

// noRoute lets the mux decide between 404 and 405, but answers in JSON.
func (a *API) noRoute(w http.ResponseWriter, r *http.Request) {
	decision := &discardBody{header: w.Header()}
	a.mux.ServeHTTP(decision, r)
	if decision.status == http.StatusMethodNotAllowed {
		writeError(w, decision.status, "method_not_allowed", "This address does not support "+r.Method+".")
		return
	}
	writeError(w, http.StatusNotFound, "not_found", "There is nothing at this address.")
}

type discardBody struct {
	header http.Header
	status int
}

func (d *discardBody) Header() http.Header         { return d.header }
func (d *discardBody) WriteHeader(status int)      { d.status = status }
func (d *discardBody) Write(b []byte) (int, error) { return len(b), nil }

func (a *API) health(w http.ResponseWriter, r *http.Request) {
	if err := a.Store.Ping(r.Context()); err != nil {
		slog.Error("health check", "error", err)
		writeError(w, http.StatusServiceUnavailable, "unavailable", "The database does not answer.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (a *API) getContact(w http.ResponseWriter, _ *http.Request) {
	type contact struct {
		Name  string `json:"name"`
		Email string `json:"email"`
	}
	var answer struct {
		Contact *contact `json:"contact"`
	}
	if a.Contact != nil {
		answer.Contact = &contact{a.Contact.Name, a.Contact.Address}
	}
	writeJSON(w, http.StatusOK, answer)
}

// secure says whether the site is public under https. Only then may cookies be limited to it.
func (a *API) secure() bool {
	return strings.HasPrefix(a.BaseURL, "https:")
}
