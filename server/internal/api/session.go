package api

import (
	"errors"
	"net/http"
	"net/netip"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

type mailSent struct {
	Confirmation string `json:"confirmation"`
}

func (a *API) startLogin(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email string `json:"email"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	id, err := a.Auth.StartLogin(r.Context(), body.Email, a.client(r), languageOf(r))
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, mailSent{id})
}

// languageOf is the language of the page, for a mail that the user asks for there.
func languageOf(r *http.Request) mail.Language {
	first, _, _ := strings.Cut(r.Header.Get("Accept-Language"), ",")
	primary, _, _ := strings.Cut(first, "-")
	return mail.Language(strings.ToLower(strings.TrimSpace(primary)))
}

type loginLink struct {
	Email string `json:"email"`
}

func (a *API) lookUpLogin(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Token string `json:"token"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	address, err := a.Auth.LinkAddress(r.Context(), body.Token)
	if err != nil {
		fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, loginLink{address})
}

func (a *API) confirmLogin(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Confirmation *string `json:"confirmation"`
		Code         *string `json:"code"`
		Token        *string `json:"token"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	var session string
	var user store.User
	var err error
	switch {
	case body.Token != nil && body.Confirmation == nil && body.Code == nil:
		session, user, err = a.Auth.LoginWithToken(r.Context(), *body.Token)
	case body.Token == nil && body.Confirmation != nil && body.Code != nil:
		session, user, err = a.Auth.LoginWithCode(r.Context(), *body.Confirmation, *body.Code)
	default:
		writeInvalidBody(w)
		return
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	a.setSession(w, session)
	writeJSON(w, http.StatusOK, a.meOf(user))
}

func (a *API) logout(w http.ResponseWriter, r *http.Request) {
	var body struct {
		All bool `json:"all"`
	}
	if !readJSON(w, r, &body) {
		return
	}
	session := a.session(r)
	user, _, err := a.Auth.Session(r.Context(), session)
	switch {
	case err == nil && !fromPageOf(user, r):
		err = errOtherAccount
	case err == nil && body.All:
		err = a.Auth.LogoutEverywhere(r.Context(), user.ID)
	case err == nil:
		err = a.Auth.Logout(r.Context(), session)
	case errors.Is(err, auth.ErrNoSession) && !body.All:
		err = nil // out already
	}
	if err != nil {
		fail(w, r, err)
		return
	}
	a.endSession(w)
}

func (a *API) endSession(w http.ResponseWriter) {
	a.setCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

// loggedIn runs a handler only for a user with a session, and only if the page belongs to that user.
func (a *API) loggedIn(handler func(http.ResponseWriter, *http.Request, store.User)) http.HandlerFunc {
	return a.withSession(func(w http.ResponseWriter, r *http.Request, user store.User) {
		if !fromPageOf(user, r) {
			fail(w, r, errOtherAccount)
			return
		}
		handler(w, r, user)
	})
}

var errOtherAccount = errors.New("sent by the page of another account")

// fromPageOf compares the session with the account that the page shows. All tabs of a browser share the
// session: if one of them logs in as somebody else, the others must not act for that person.
func fromPageOf(user store.User, r *http.Request) bool {
	page := r.Header.Get("X-Account")
	return page == "" || page == user.Key
}

// memberOrNobody runs a handler also without a login, or before there is a username. Then the user is empty.
func (a *API) memberOrNobody(handler func(http.ResponseWriter, *http.Request, store.User)) http.HandlerFunc {
	member := a.loggedIn(func(w http.ResponseWriter, r *http.Request, user store.User) {
		if user.Username == "" {
			user = store.User{}
		}
		handler(w, r, user)
	})
	return func(w http.ResponseWriter, r *http.Request) {
		if _, _, err := a.Auth.Session(r.Context(), a.session(r)); errors.Is(err, auth.ErrNoSession) {
			handler(w, r, store.User{})
			return
		}
		member(w, r)
	}
}

// withSession runs a handler only for a user with a session.
func (a *API) withSession(handler func(http.ResponseWriter, *http.Request, store.User)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		session := a.session(r)
		user, extended, err := a.Auth.Session(r.Context(), session)
		if err != nil {
			fail(w, r, err)
			return
		}
		if extended {
			a.setSession(w, session)
		}
		handler(w, r, user)
	}
}

// With this prefix, browsers accept the cookie only from this host itself and over https, not from a
// neighbour on another subdomain.
const secureCookie = "__Host-howsure"

func (a *API) cookieName() string {
	if a.secure() {
		return secureCookie
	}
	return "howsure"
}

func (a *API) session(r *http.Request) string {
	cookie, err := r.Cookie(a.cookieName())
	if err != nil {
		return ""
	}
	return cookie.Value
}

func (a *API) setSession(w http.ResponseWriter, session string) {
	a.setCookie(w, session, int(auth.SessionLife.Seconds()))
}

func (a *API) setCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name:     a.cookieName(),
		Value:    value,
		Path:     "/",
		MaxAge:   maxAge,
		HttpOnly: true,
		Secure:   a.secure(),
		SameSite: http.SameSiteLaxMode,
	})
}

// client returns who asks, for the limits. With IPv6 that is the network, as one person can use all
// addresses in it.
func (a *API) client(r *http.Request) string {
	client := r.RemoteAddr
	if a.ProxyHeader != "" {
		// The client can send this header too. The proxy adds what it knows at the end.
		list := strings.Split(strings.Join(r.Header.Values(a.ProxyHeader), ","), ",")
		if last := strings.TrimSpace(list[len(list)-1]); last != "" {
			client = last
		}
	}
	address, err := netip.ParseAddr(client)
	if err != nil {
		withPort, err := netip.ParseAddrPort(client)
		if err != nil {
			return client
		}
		address = withPort.Addr()
	}
	if address = address.Unmap().WithZone(""); address.Is6() {
		network, _ := address.Prefix(64)
		return network.String()
	}
	return address.String()
}
