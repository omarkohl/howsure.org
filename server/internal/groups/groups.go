// Package groups has the rules for groups: who is in one, who may change it, and how one joins.
package groups

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/claims"
	"github.com/omarkohl/howsure.org/server/internal/names"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

const (
	// linkLife is how long a link works, for as many people as want to join.
	linkLife = 7 * 24 * time.Hour

	// Far more than friends need
	maxMembers = 100
	maxGroups  = 50 // of one user
)

var (
	// ErrNotFound is also for whoever is not a member: nobody else hears that there is a group.
	ErrNotFound      = errors.New("there is no such group")
	ErrNotAllowed    = errors.New("only for admins")
	ErrNoMember      = errors.New("this person is not a member of the group")
	ErrLinkOver      = errors.New("link unknown, replaced or too old")
	ErrFull          = errors.New("too many members")
	ErrTooManyGroups = errors.New("in too many groups")
)

type Groups struct {
	store  *store.Store
	claims *claims.Claims
	now    func() time.Time
}

func New(s *store.Store, now func() time.Time) *Groups { return &Groups{s, claims.New(s, now), now} }

type Summary struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Members int    `json:"members"`
	Admin   bool   `json:"admin"` // the user is one
	// Usernames of the other members, to see which groups have all people of a new wager
	Usernames []string `json:"usernames"`
	Names     []string `json:"names"` // of the same people: they are all connected with the user
	// LastWagerAt: when the group got the last wager of the user; null if there is none
	LastWagerAt *int64 `json:"lastWagerAt"`
}

// View is a group as one of its members sees it.
type View struct {
	ID      string   `json:"id"`
	Name    string   `json:"name"`
	Admin   bool     `json:"admin"`   // the user is one
	Members []Member `json:"members"` // in the order of joining
	Link    *Link    `json:"link"`    // only for admins; null also if there is none that works
	// Invited are those who have not joined, the oldest invitation first; only for admins.
	Invited []Invited `json:"invited"`
	// Shared are the claims of which the group sees something. Also whoever joins later sees all of them.
	Shared    []claims.Shared `json:"shared"`
	Withdrawn []Withdrawn     `json:"withdrawn"` // the last one first
}

// Withdrawn is what stays of a prediction that somebody has taken back.
type Withdrawn struct {
	claims.Person
	SharedAt    int64 `json:"sharedAt"`
	WithdrawnAt int64 `json:"withdrawnAt"`
}

type Member struct {
	ID int64 `json:"id"`
	claims.Person
	Admin bool `json:"admin"`
	You   bool `json:"you"`
}

type Link struct {
	Token     string `json:"token"`
	ExpiresAt int64  `json:"expiresAt"`
}

// group is one with everybody in it.
type group struct {
	store.Group
	members []store.Member
}

func read(tx *store.Tx, id string) (g group, err error) {
	if g.Group, err = tx.Group(id); errors.Is(err, store.ErrNotFound) {
		return g, ErrNotFound
	} else if err != nil {
		return g, err
	}
	g.members, err = tx.Members(id)
	return g, err
}

// readAs is for one of the members, whom it returns too.
func readAs(tx *store.Tx, user int64, id string) (g group, me store.Member, err error) {
	if g, err = read(tx, id); err != nil {
		return g, me, err
	}
	found := g.member(user)
	if found == nil {
		return g, me, ErrNotFound
	}
	return g, *found, nil
}

func (g group) member(user int64) *store.Member {
	return g.find(func(m store.Member) bool { return m.UserID == user })
}

func (g group) withID(id int64) *store.Member {
	return g.find(func(m store.Member) bool { return m.ID == id })
}

func (g group) find(is func(store.Member) bool) *store.Member {
	if i := slices.IndexFunc(g.members, is); i >= 0 {
		return &g.members[i]
	}
	return nil
}

func (g group) hasLink(now time.Time) bool { return g.Token != "" && now.Before(g.ExpiresAt) }

func (g group) view(user int64, now time.Time) View {
	v := View{ID: g.ID, Name: g.Name, Members: []Member{}, Invited: []Invited{}, Shared: []claims.Shared{}, Withdrawn: []Withdrawn{}}
	for _, m := range g.members {
		you := m.UserID == user
		v.Members = append(v.Members, Member{m.ID, claims.PersonOf(m.Known), m.IsAdmin, you})
		v.Admin = v.Admin || you && m.IsAdmin
	}
	if v.Admin && g.hasLink(now) {
		v.Link = &Link{g.Token, g.ExpiresAt.Unix()}
	}
	return v
}

func (g *Groups) List(ctx context.Context, user int64) (list []Summary, err error) {
	list = []Summary{}
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		all, err := tx.GroupsOf(user)
		for _, m := range all {
			s := Summary{ID: m.GroupID, Name: m.Name, Members: m.Members, Admin: m.IsAdmin, Usernames: m.Usernames, Names: m.Names}
			if !m.LastWagerAt.IsZero() {
				at := m.LastWagerAt.Unix()
				s.LastWagerAt = &at
			}
			list = append(list, s)
		}
		return err
	})
	return list, err
}

// Seen is what a group shows its members.
type Seen struct {
	ID     string          `json:"id"`
	Name   string          `json:"name"`
	Shared []claims.Shared `json:"shared"`
}

// Seen lists what all groups of the user show, also what the user has shared.
func (g *Groups) Seen(ctx context.Context, user int64) (list []Seen, err error) {
	list = []Seen{}
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		all, err := tx.GroupsOf(user)
		if err != nil {
			return err
		}
		for _, m := range all {
			shared, err := g.claims.SharedWith(tx, user, m.GroupID)
			if err != nil {
				return err
			}
			list = append(list, Seen{m.GroupID, m.Name, shared})
		}
		return nil
	})
	return list, err
}

func (g *Groups) Get(ctx context.Context, user int64, id string) (v View, err error) {
	err = g.store.Read(ctx, func(tx *store.Tx) error {
		v, err = g.load(tx, user, id)
		return err
	})
	return v, err
}

func (g *Groups) load(tx *store.Tx, user int64, id string) (View, error) {
	found, _, err := readAs(tx, user, id)
	if err != nil {
		return View{}, err
	}
	now := g.now()
	v := found.view(user, now)
	if v.Admin {
		invitations, err := tx.GroupInvitations(id)
		if err != nil {
			return View{}, err
		}
		for _, i := range invitations {
			person, err := invitedPerson(tx, user, i)
			if err != nil {
				return View{}, err
			}
			invited := Invited{i.ID, person, nil, i.IsOpen(now), i.ExpiresAt.Unix()}
			if i.Token != "" && invited.Open {
				invited.Token = &i.Token
			}
			v.Invited = append(v.Invited, invited)
		}
	}
	if v.Shared, err = g.claims.SharedWith(tx, user, id); err != nil {
		return View{}, err
	}
	gone, err := tx.Withdrawals(id)
	for _, w := range gone {
		v.Withdrawn = append(v.Withdrawn, Withdrawn{claims.PersonOf(w.Known), w.SharedAt.Unix(), w.WithdrawnAt.Unix()})
	}
	return v, err
}

// Create makes a group with the user as its first admin.
func (g *Groups) Create(ctx context.Context, user int64, name string) (v View, err error) {
	name, err = cleanName(name)
	if err != nil {
		return v, err
	}
	err = g.store.Write(ctx, func(tx *store.Tx) error {
		if err := hasRoom(tx, user); err != nil {
			return err
		}
		id := rand.Text()
		if err := errors.Join(
			tx.AddGroup(store.Group{ID: id, Name: name, CreatedAt: g.now()}),
			tx.AddMember(id, user, true, g.now()),
		); err != nil {
			return err
		}
		v, err = g.load(tx, user, id)
		return err
	})
	return v, err
}

func cleanName(name string) (string, error) {
	name = names.Clean(name)
	switch {
	case name == "":
		return "", claims.InvalidError{Message: "The group needs a name."}
	case utf8.RuneCountInString(name) > names.MaxLength:
		return "", claims.InvalidError{Message: fmt.Sprintf("The name is longer than %d characters.", names.MaxLength)}
	}
	return name, nil
}

// hasRoom says whether the user can be in one more group.
func hasRoom(tx *store.Tx, user int64) error {
	all, err := tx.GroupsOf(user)
	if err == nil && len(all) >= maxGroups {
		err = ErrTooManyGroups
	}
	return err
}

// manage runs a change of an admin and returns the group after it.
func (g *Groups) manage(ctx context.Context, user int64, id string, change func(*store.Tx, group) error) (v View, err error) {
	err = g.store.Write(ctx, func(tx *store.Tx) error {
		found, me, err := readAs(tx, user, id)
		switch {
		case err != nil:
			return err
		case !me.IsAdmin:
			return ErrNotAllowed
		}
		if err := change(tx, found); err != nil {
			return err
		}
		v, err = g.load(tx, user, id)
		return err
	})
	return v, err
}

func (g *Groups) Rename(ctx context.Context, user int64, id, name string) (View, error) {
	name, err := cleanName(name)
	if err != nil {
		return View{}, err
	}
	return g.manage(ctx, user, id, func(tx *store.Tx, _ group) error { return tx.SetGroupName(id, name) })
}

// NewLink makes a link to join. The one before does not work any more.
func (g *Groups) NewLink(ctx context.Context, user int64, id string) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, _ group) error {
		return tx.SetGroupLink(id, rand.Text(), g.now().Add(linkLife))
	})
}

func (g *Groups) Appoint(ctx context.Context, user int64, id string, member int64) (View, error) {
	return g.manage(ctx, user, id, func(tx *store.Tx, found group) error { return appoint(tx, found, found.withID(member)) })
}

func appoint(tx *store.Tx, found group, member *store.Member) error {
	if member == nil {
		return ErrNoMember
	}
	return tx.MakeAdmin(found.ID, member.UserID)
}

// AppointBySiteAdmin is for a group whose admins do not answer.
func (g *Groups) AppointBySiteAdmin(ctx context.Context, id, username string) error {
	return g.store.Write(ctx, func(tx *store.Tx) error {
		found, err := read(tx, id)
		if err != nil {
			return err
		}
		return appoint(tx, found, found.find(func(m store.Member) bool { return strings.EqualFold(m.Username, strings.TrimSpace(username)) }))
	})
}

// Remove takes a member out of the group. For themselves everybody may do that: then they have left, and there is nothing
// to see any more.
func (g *Groups) Remove(ctx context.Context, user int64, id string, member int64) (v View, left bool, err error) {
	err = g.store.Write(ctx, func(tx *store.Tx) error {
		found, me, err := readAs(tx, user, id)
		switch {
		case err != nil:
			return err
		case me.ID == member:
			left = true
			return leave(tx, id, user)
		case !me.IsAdmin:
			return ErrNotAllowed
		}
		if m := found.withID(member); m != nil { // or they have left, or another admin was faster
			err = leave(tx, id, m.UserID)
		}
		// They may still have the link
		if err := errors.Join(err, tx.EndGroupLink(id)); err != nil {
			return err
		}
		v, err = g.load(tx, user, id)
		return err
	})
	return v, left, err
}

// leave leaves no group without an admin, and no empty group.
func leave(tx *store.Tx, id string, user int64) error {
	if err := errors.Join(tx.RemoveMember(id, user), tx.PruneShares(id), tx.ForgetWithdrawals(id, user),
		tx.ForgetGroupInvitation(id, user)); err != nil {
		return err
	}
	left, err := tx.Members(id)
	switch {
	case err != nil:
		return err
	case len(left) == 0:
		return tx.DeleteGroup(id)
	case !slices.ContainsFunc(left, func(m store.Member) bool { return m.IsAdmin }):
		return tx.MakeAdmin(id, left[0].UserID)
	}
	return nil
}

// RemoveUser takes a user who deletes the account out of all groups.
func (g *Groups) RemoveUser(tx *store.Tx, user int64) error {
	all, err := tx.GroupsOf(user)
	for _, m := range all {
		err = errors.Join(err, leave(tx, m.GroupID, user))
	}
	return err
}
