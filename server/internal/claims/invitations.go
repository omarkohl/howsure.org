package claims

import (
	"cmp"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base32"
	"encoding/json"
	"errors"
	mathrand "math/rand/v2"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/auth"
	"github.com/omarkohl/howsure.org/server/internal/names"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// invitationLife is how long a link works.
const invitationLife = 7 * 24 * time.Hour

// invitationsPerDay is for one user, whatever becomes of them.
const invitationsPerDay = 20

// Invitation is a place in a waiting round for somebody who has not joined.
type Invitation struct {
	ID    int64  `json:"id"`
	Label string `json:"label"` // as typed
	Name  string `json:"name"`  // how the person is called: the display name, if the viewer may see it, or the label
	State string `json:"state"`
	// ByUsername: the label is one, as the owner has typed it, whether or not somebody has it. That person answers for
	// themselves; for the others, the owner can type the numbers.
	ByUsername bool `json:"byUsername"`
	// Only for whoever may renew it
	Token     *string `json:"token"` // null also if it does not work any more
	ExpiresAt *int64  `json:"expiresAt"`
}

// isOpen says whether somebody can still join with it.
func (c claim) isOpen(i store.Invitation, at time.Time) bool {
	return i.ParticipantID == 0 && i.DeclinedAt.IsZero() && at.Before(i.ExpiresAt)
}

func (c claim) viewOfInvitation(i store.Invitation, isInviter bool, now time.Time) Invitation {
	view := Invitation{ID: i.ID, Label: i.Label, Name: nameOfInvited(i), State: out, ByUsername: i.ByUsername}
	if c.isOpen(i, now) {
		view.State = noWord
	}
	if isInviter {
		view.ExpiresAt = secondsOf(i.ExpiresAt)
		if view.State == noWord {
			view.Token = &i.Token
		}
	}
	return view
}

// nameOfInvited is only for after hideNames.
func nameOfInvited(i store.Invitation) string { return cmp.Or(i.DisplayName, i.Label) }

// NewInvitation says whom the user wants to invite. The kinds are not mixed in one field: a typed first name
// could be the username of a stranger.
type NewInvitation struct {
	Kind string `json:"kind"` // username, email or link
	Text string `json:"text"` // for a link: how the user calls the person
	Name string `json:"name"` // for an email address: the same
}

// NewPlace is one more invitation to a round that waits already.
type NewPlace struct {
	Stamp
	NewInvitation
}

// byEmail is the label of whoever was invited by an address before there was a name for that.
const byEmail = "Invited by email"

func (c *Claims) Invite(ctx context.Context, viewer int64, id string, n NewPlace) (View, error) {
	return c.manage(ctx, viewer, id, n.Stamp, func(tx *store.Tx, found claim) error {
		return c.invite(tx, viewer, id, []NewInvitation{n.NewInvitation})
	})
}

// invite adds places to the waiting round of a claim. Neither its result nor its errors may tell whether an address has an
// account.
func (c *Claims) invite(tx *store.Tx, viewer int64, id string, list []NewInvitation) error {
	me, err := tx.User(viewer)
	if err != nil {
		return err
	}
	found, err := read(tx, id)
	if err != nil {
		return err
	}
	now := c.now()
	if found.people(now)+len(list) > maxPeople {
		return tooMany
	}
	taken := found.takenNames()
	taken["you"] = true
	for _, n := range list {
		label, typed, user, err := lookUp(tx, me, n)
		if err != nil {
			return err
		}
		if taken[strings.ToLower(typed)] {
			return invalid("%s is there already.", typed)
		} else if label != typed && taken[strings.ToLower(label)] {
			return invalid("%s is there already.", label)
		}
		taken[strings.ToLower(typed)], taken[strings.ToLower(label)] = true, true
		if err := c.CountInvitation(tx, viewer); err != nil {
			return err
		}
		added, err := tx.AddInvitation(store.Invitation{
			RoundID: found.waiting().ID, Label: label, Token: rand.Text(), InviterID: viewer,
			ByUsername: n.Kind == "username", UserID: user, CreatedAt: now, ExpiresAt: now.Add(invitationLife),
		})
		if err != nil {
			return err
		}
		if err := tx.Notify(store.Event{Invitation: added, At: now}); err != nil {
			return err
		}
		if err := tx.DeleteNoticesAbout(id, label); err != nil {
			return err
		}
	}
	return nil
}

// takenNames are those by which people of the claim are called, in lower case, also those who are only invited.
func (c claim) takenNames() map[string]bool {
	taken := map[string]bool{}
	for _, p := range c.participants {
		taken[strings.ToLower(p.GuestName)] = true
		taken[p.Username] = true
	}
	for _, i := range c.invitations {
		taken[strings.ToLower(i.Label)] = true
	}
	delete(taken, "") // of the others
	delete(taken, strings.ToLower(byEmail))
	return taken
}

// CountInvitation is for one more invitation of a user, or a renewed one, also to a group.
func (c *Claims) CountInvitation(tx *store.Tx, user int64) error {
	now := c.now()
	given, err := tx.InvitationsGivenBy(user, now.Add(-24*time.Hour), now)
	if err != nil {
		return err
	}
	if given >= invitationsPerDay {
		return ErrTooManyInvitations
	}
	return tx.CountInvitation(user, now)
}

var tooMany = invalid("A wager needs %d to %d people, open invitations included.", minPeople, maxPeople)

// people counts those who take part or still can.
func (c claim) people(now time.Time) int {
	n := len(c.participants)
	for _, i := range c.invitations {
		if c.isOpen(i, now) {
			n++
		}
	}
	return n
}

// lookUp returns the label of an invitation, what the user has typed, and the account of the person, or 0.
func lookUp(tx *store.Tx, me store.User, n NewInvitation) (label, typed string, user int64, err error) {
	switch n.Kind {
	case "username":
		name := strings.ToLower(strings.TrimSpace(n.Text))
		switch {
		case !auth.CanBeUsername(name):
			return "", "", 0, invalid("%s is not a username.", n.Text)
		case name == me.Username:
			return "", "", 0, invalid("%s is you.", name)
		}
		if user, err = tx.FindUser(name, ""); err == nil && user == 0 {
			err = NoSuchUser(name)
		}
		return name, name, user, err
	case "email":
		address, ok := auth.NormalizeAddress(n.Text)
		switch {
		case !ok:
			return "", "", 0, invalid("%s is not an email address.", n.Text)
		case address == me.Email:
			return "", "", 0, invalid("%s is you.", address)
		}
		name, err := cleanName(n.Name)
		if err != nil {
			return "", "", 0, err
		}
		user, err = tx.FindUser("", address)
		return name, address, user, err
	case "link":
		name, err := cleanName(n.Text)
		return name, name, 0, err
	}
	return "", "", 0, invalid("It is not known how to invite this person.")
}

// cleanName is for the name by which the owner calls a person, which all who take part see.
func cleanName(typed string) (string, error) {
	name := names.Clean(typed)
	switch {
	case name == "":
		return "", invalid("Each person needs a name.")
	case utf8.RuneCountInString(name) > names.MaxLength:
		return "", invalid("The name of a person is longer than %d characters.", names.MaxLength)
	}
	return name, nil
}

// NoSuchUser is for a name that nobody has.
func NoSuchUser(name string) error { return invalid("Nobody has the username %s.", name) }

// Renew gives an invitation a new link and a new week. The old link does not work any more.
func (c *Claims) Renew(ctx context.Context, viewer int64, id string, invitation int64, s Stamp) (View, error) {
	return c.manage(ctx, viewer, id, s, func(tx *store.Tx, found claim) error {
		i, err := found.invitation(invitation)
		if err != nil {
			return err
		}
		now := c.now()
		if !found.isOpen(i, now) && found.people(now) >= maxPeople {
			return tooMany
		}
		if err := c.CountInvitation(tx, viewer); err != nil {
			return err
		}
		return errors.Join(tx.DeleteNoticesAbout(id, i.Label),
			tx.RenewInvitation(i.ID, viewer, rand.Text(), now.Add(invitationLife)),
			tx.Notify(store.Event{Invitation: i.ID, At: now}))
	})
}

// What becomes of a waiting round
const (
	goesOn = "waits"
	starts = "starts"
	ends   = "ends"
)

// Withdraw can start or end the round, if it was the last one that was missing. So the user says what they expect.
// The version alone does not tell whether they know who is missing: another invitation can have expired since.
func (c *Claims) Withdraw(ctx context.Context, viewer int64, id string, invitation, version int64, expected string) (View, error) {
	switch expected {
	case goesOn, starts, ends:
	default:
		return View{}, invalid("It is not known what you expect.")
	}
	return c.manage(ctx, viewer, id, Stamp{Version: &version}, func(tx *store.Tx, found claim) error {
		i, err := found.invitation(invitation)
		if err != nil {
			return err
		}
		if err := tx.DeleteInvitation(i.ID); err != nil {
			return err
		}
		if err := c.conclude(tx, id, c.now()); err != nil {
			return err
		}
		after, err := read(tx, id)
		if err != nil {
			return err
		}
		happened := ends
		if after.waiting() != nil {
			happened = goesOn
		} else if len(after.rounds) == len(found.rounds) {
			happened = starts
		}
		if happened != expected {
			return ErrConflict // and nothing of this is done
		}
		return nil
	})
}

// invitation returns one that nobody has joined with.
func (c claim) invitation(id int64) (store.Invitation, error) {
	for _, i := range c.invitations {
		if i.ID == id && i.ParticipantID == 0 {
			return i, nil
		}
	}
	return store.Invitation{}, ErrInvitationOver
}

// Invited says which invitation somebody has got: by the token of a link, or by its id if it was sent to their
// account.
type Invited struct {
	Token      *string `json:"token"`
	Invitation *int64  `json:"invitation"`
}

// find returns an invitation that is open, or one with which the user has joined already. user is 0 without a
// login.
func (n Invited) find(tx *store.Tx, user int64, now time.Time) (i store.Invitation, found claim, err error) {
	switch {
	case n.Token != nil && n.Invitation == nil:
		i, err = tx.InvitationByToken(*n.Token)
	case n.Token == nil && n.Invitation != nil && user != 0:
		if i, err = tx.Invitation(*n.Invitation); err == nil && i.UserID != user {
			err = store.ErrNotFound
		}
	default:
		err = store.ErrNotFound
	}
	if errors.Is(err, store.ErrNotFound) {
		return i, found, ErrInvitationOver
	} else if err != nil {
		return i, found, err
	}
	if found, err = read(tx, i.ClaimID); err != nil {
		return i, found, err
	}
	joined := i.ParticipantID != 0 && user != 0 && i.ParticipantID == found.participant(user)
	if n.Token == nil && !joined {
		// Whoever has the link uses it on purpose, also from somebody they have blocked
		if blocked, err := tx.HasBlocked(user, i.InviterID); err != nil {
			return i, found, err
		} else if blocked {
			return i, found, ErrInvitationOver
		}
	}
	if !joined && (!found.isOpen(i, now) || found.waiting() == nil) {
		return i, found, ErrInvitationOver
	}
	return i, found, nil
}

// Received is an invitation on the start page of an account. What the claim is comes with a click, as anybody
// can invite somebody whose name they know.
type Received struct {
	ID        int64  `json:"id"`
	Inviter   Person `json:"inviter"`
	CreatedAt int64  `json:"createdAt"`
	ExpiresAt int64  `json:"expiresAt"`
}

func (c *Claims) openInvitationsTo(tx *store.Tx, user int64) ([]Received, error) {
	list := []Received{}
	invitations, err := tx.InvitationsTo(user)
	if err != nil {
		return nil, err
	}
	for _, i := range invitations {
		found, err := read(tx, i.ClaimID)
		if err != nil {
			return nil, err
		}
		// "Somebody invites you" would say nothing. The link still works after the inviter has deleted the account
		if i.InviterID != 0 && found.isOpen(i, c.now()) && found.participant(user) == 0 {
			inviter, err := inviterFor(tx, user, i)
			if err != nil {
				return nil, err
			}
			list = append(list, Received{i.ID, inviter, i.CreatedAt.Unix(), i.ExpiresAt.Unix()})
		}
	}
	return list, nil
}

// openGroupInvitationsTo is here, as they are on the start page too.
func (c *Claims) openGroupInvitationsTo(tx *store.Tx, user int64) ([]Received, error) {
	list := []Received{}
	invitations, err := tx.GroupInvitationsTo(user)
	if err != nil {
		return nil, err
	}
	for _, i := range invitations {
		if i.IsOpen(c.now()) {
			inviter, err := PersonFor(tx, user, i.Inviter)
			if err != nil {
				return nil, err
			}
			list = append(list, Received{i.ID, inviter, i.CreatedAt.Unix(), i.ExpiresAt.Unix()})
		}
	}
	return list, nil
}

// inviterFor is without names if the account is deleted.
func inviterFor(tx *store.Tx, viewer int64, i store.Invitation) (Person, error) {
	if i.InviterID == 0 {
		return Person{}, nil
	}
	u, err := tx.User(i.InviterID)
	if err != nil {
		return Person{}, err
	}
	return PersonFor(tx, viewer, knownOf(u))
}

func knownOf(u store.User) store.Known {
	return store.Known{UserID: u.ID, Username: u.Username, DisplayName: u.DisplayName}
}

// Offer is what an invitation is about.
type Offer struct {
	Inviter Person `json:"inviter"`
	// Joined is the id of the claim if the user takes part already.
	Joined *string  `json:"joined"`
	Claim  *Offered `json:"claim"` // null without a login
	// Guest has the wagers that the user takes over by joining, as the inviter has made them with a guest of the same name;
	// null if there is none, and without a login
	Guest *GuestWagers `json:"guest"`
	// Answered: the inviter has typed the numbers of this person. The link is that of a guest now.
	Answered bool `json:"answered"`
}

// Offered is a claim before joining: without anybody's numbers and amounts, not even that they are hidden.
type Offered struct {
	Text       string          `json:"text"`
	Details    string          `json:"details"`
	ExpectedOn *string         `json:"expectedOn"`
	Stakes     string          `json:"stakes"`
	Outcomes   []string        `json:"outcomes"`
	People     []OfferedPerson `json:"people"`
	Invited    []string        `json:"invited"` // others who have not joined yet
	// Groups will see everything too.
	Groups []OfferedGroup `json:"groups"`
	Terms  string         `json:"terms"`
}

// OfferedGroup has no id, as the user has not decided to take part.
type OfferedGroup struct {
	Name    string `json:"name"`
	Members int    `json:"members"`
	Member  bool   `json:"member"` // the user is one
}

type OfferedPerson struct {
	Kind string `json:"kind"`
	Person
}

// LookUp shows an invitation. user is 0 without a login.
func (c *Claims) LookUp(ctx context.Context, user int64, which Invited) (offer Offer, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		now := c.now()
		invitation, found, err := which.find(tx, user, now)
		if errors.Is(err, ErrInvitationOver) && which.Token != nil {
			guest, err := c.lookUpGuest(tx, user, *which.Token)
			if err != nil {
				return err
			}
			offer.Inviter, offer.Answered = guest.Inviter, true
			return nil
		} else if err != nil {
			return err
		}
		if offer.Inviter, err = inviterFor(tx, user, invitation); err != nil {
			return err
		}
		if user == 0 {
			return nil
		}
		if found.groups, err = tx.GroupsOfClaim(found.ID, user); err != nil {
			return err
		}
		if found.participant(user) != 0 {
			offer.Joined = &found.ID
		} else if link := guestOf(invitation); link.Name != "" {
			if offer.Guest, err = c.guestWagers(tx, user, link); err != nil {
				return err
			}
			if len(offer.Guest.Wagers) == 0 {
				offer.Guest = nil
			}
		}
		if err := found.hideNames(tx, user); err != nil {
			return err
		}
		offer.Claim = found.offered(user, invitation.ID, now)
		return nil
	})
	return offer, err
}

func (c claim) offered(viewer, invitation int64, now time.Time) *Offered {
	o := Offered{
		Text: c.Text, Details: c.Details, ExpectedOn: orNull(c.ExpectedOn), Stakes: c.Stakes,
		People: []OfferedPerson{}, Invited: []string{}, Groups: []OfferedGroup{}, Terms: c.terms(),
	}
	for _, g := range c.groups {
		if c.isSharedWith(g.ID, 0) {
			o.Groups = append(o.Groups, OfferedGroup{g.Name, g.Members, g.Member})
		}
	}
	for _, outcome := range c.outcomes {
		o.Outcomes = append(o.Outcomes, outcome.Label)
	}
	for _, p := range c.participants {
		o.People = append(o.People, OfferedPerson{kindOf(p, viewer), personOf(p)})
	}
	for _, i := range c.invitations {
		if i.ID != invitation && c.isOpen(i, now) {
			o.Invited = append(o.Invited, nameOfInvited(i))
		}
	}
	return &o
}

// terms stands for what people agree to by joining. The version of the claim would change with each person who
// joins, and the expected day is no part of the bet. A group can get another name.
func (c claim) terms() string {
	var groups []string
	for _, s := range c.sharesOf(0) {
		groups = append(groups, s.GroupID)
	}
	all, err := json.Marshal([]any{c.Text, c.Details, c.Stakes, labelsOf(c.outcomes), groups})
	if err != nil {
		panic(err) // only strings
	}
	sum := sha256.Sum256(all)
	return base32.StdEncoding.EncodeToString(sum[:])[:26]
}

// Joining is an invitation with the numbers of the person.
type Joining struct {
	Invited
	Terms string `json:"terms"` // of the claim that the user has seen
	Made
	Bet
}

// Join does nothing if the user has joined with this invitation already: the answer may have been lost.
func (c *Claims) Join(ctx context.Context, user int64, j Joining) (view View, err error) {
	if err := j.check(c.now()); err != nil {
		return View{}, err
	}
	err = c.store.Write(ctx, func(tx *store.Tx) error {
		now := c.now()
		invitation, found, err := j.find(tx, user, now)
		if err != nil {
			return err
		}
		if invitation.ParticipantID == 0 {
			if err := c.join(tx, user, invitation, found, j); err != nil {
				return err
			}
		}
		after, may, err := c.load(tx, user, found.ID)
		view = after.view(user, may, now)
		return err
	})
	if err != nil {
		return View{}, err
	}
	return view, nil
}

func (c *Claims) join(tx *store.Tx, user int64, invitation store.Invitation, found claim, j Joining) error {
	switch {
	case found.participant(user) != 0:
		return ErrTakesPart
	case j.Terms != found.terms():
		return ErrConflict
	}
	if err := checkBet("You", j.Bet, len(found.outcomes)); err != nil {
		return err
	}
	now := c.now()
	round := found.waiting()
	// Random: with 0, somebody who leaves and joins again could get a version that an old page has seen. If it
	// went on from the last one, the others could tell from it how much was in the private log.
	participant, err := tx.AddParticipant(found.ID, user, mathrand.Int64N(1<<48))
	if err != nil {
		return err
	}
	if err := c.addBet(tx, round.ID, participant, j.Bet, j.after(round.CreatedAt).madeAt(now), found.outcomes); err != nil {
		return err
	}
	if err := errors.Join(
		tx.UseInvitation(invitation.ID, participant),
		tx.SkipRemindersOf(user, found.ID, now),
		tx.RaiseVersion(found.ID),
	); err != nil {
		return err
	}
	if link := guestOf(invitation); link.Name != "" {
		if err := c.takeOver(tx, link, user); err != nil {
			return err
		}
	}
	return c.conclude(tx, found.ID, now)
}

// guestOf says of which guest somebody takes over the wagers by joining: of the one with the name of the invitation, as the
// owner calls both the same. The name is empty for a username, which is no name of a guest, and for old invitations.
func guestOf(i store.Invitation) store.GuestLink {
	if i.ByUsername || i.Label == byEmail || i.InviterID == 0 {
		return store.GuestLink{}
	}
	return store.GuestLink{OwnerID: i.InviterID, Name: i.Label}
}

// Decline needs no login with the token of a link: nobody should have to make an account to say no.
func (c *Claims) Decline(ctx context.Context, user int64, which Invited) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		now := c.now()
		invitation, found, err := which.find(tx, user, now)
		if err != nil {
			return err
		}
		if invitation.ParticipantID != 0 {
			return ErrTakesPart // to leave the round is another request
		}
		if err := errors.Join(tx.DeclineInvitation(invitation.ID, now),
			c.tellOwner(tx, found, invitation, store.Declined), tx.RaiseVersion(found.ID)); err != nil {
			return err
		}
		return c.conclude(tx, found.ID, now)
	})
}
