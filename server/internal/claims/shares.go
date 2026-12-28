package claims

import (
	"context"
	"encoding/json"
	"errors"
	"slices"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// A group can see two things of a claim: the wager, if all have agreed, and the log of a participant, which is up to them. Who
// has joined the group later sees both too.

var (
	// ErrNoGroup is also for a group in which the user is not: nobody else hears that there is one.
	ErrNoGroup = errors.New("no such group, or the user is not in it")
	// ErrWagerNotShared is for the own log in a wager: its text belongs to the others too.
	ErrWagerNotShared = errors.New("the others have not agreed that the group sees the wager")
	ErrShareProposed  = errors.New("it is proposed who sees the wager")
)

// SeenGroup is a group that somebody else can be in, so they see no more of it than this.
type SeenGroup struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Members int    `json:"members"`
	Member  bool   `json:"member"` // the viewer is one
}

// SharedGroup sees something of the claim.
type SharedGroup struct {
	SeenGroup
	SharedAt int64 `json:"sharedAt"`
}

// SharedLog is one that the viewer sees as a member of a group.
type SharedLog struct {
	Participant int64    `json:"participant"`
	Score       *float64 `json:"score"`
	// Waits: there are numbers that nobody else sees before a round starts. False if the viewer does not see that there is a
	// wager.
	Waits bool `json:"waits"`
	// Groups are those of the viewer.
	Groups []SharedGroup `json:"groups"`
}

// DeletedEntry is all that a group sees of an entry that was deleted after the log was shared.
type DeletedEntry struct {
	Participant int64  `json:"participant"`
	CreatedAt   int64  `json:"createdAt"` // of the entry
	MadeAt      *int64 `json:"madeAt"`
}

func (c claim) takesPart(viewer int64) bool { return c.participant(viewer) != 0 }

func (c claim) isIn(group string) bool {
	return slices.ContainsFunc(c.groups, func(g store.SeenGroup) bool { return g.ID == group && g.Member })
}

// sharesSeen are those of a log, or of the wager (0), that go to a group of the viewer, the oldest first.
func (c claim) sharesSeen(participant int64) []store.Share {
	return slices.DeleteFunc(slices.Clone(c.shares), func(s store.Share) bool {
		return s.ParticipantID != participant || !c.isIn(s.GroupID)
	})
}

// seesWager says whether somebody sees that there is a wager, and who is in it.
func (c claim) seesWager(viewer int64) bool { return c.takesPart(viewer) || len(c.sharesSeen(0)) > 0 }

// seesRounds is about those that have started.
func (c claim) seesRounds(viewer int64) bool { return c.seesWager(viewer) }

// seesLog is about the log of somebody else. To take part comes first: a group must not show what somebody in a round
// that waits has to wait for.
func (c claim) seesLog(viewer, participant int64) bool {
	if c.waiting() != nil && c.takesPart(viewer) {
		return false
	}
	return len(c.sharesSeen(participant)) > 0
}

// seesPerson: of a round that waits, a group does not hear who is asked.
func (c claim) seesPerson(viewer int64, p store.Participant) bool {
	return c.takesPart(viewer) || c.seesLog(viewer, p.ID) || c.seesWager(viewer) && c.isShownIn(p)
}

func (c claim) isShownIn(p store.Participant) bool {
	return c.hasBet(p.ID) || p.UserID != 0 && p.UserID == c.OwnerID
}

// sharesOf are all of a log, or of the wager (0).
func (c claim) sharesOf(participant int64) []store.Share {
	return slices.DeleteFunc(slices.Clone(c.shares), func(s store.Share) bool { return s.ParticipantID != participant })
}

// viewOfGroups shows those that see the wager to all who take part. Members of a group hear only of their own.
func (c claim) viewOfGroups(viewer int64) []SharedGroup {
	if c.takesPart(viewer) {
		return c.groupsOf(c.sharesOf(0))
	}
	return c.groupsOf(c.sharesSeen(0))
}

func (c claim) groupsOf(shares []store.Share) []SharedGroup {
	list := []SharedGroup{}
	for _, s := range shares {
		for _, g := range c.groups {
			if g.ID == s.GroupID {
				list = append(list, SharedGroup{SeenGroup(g), s.CreatedAt.Unix()})
			}
		}
	}
	return list
}

func (c claim) viewOfLogGroups(viewer int64) []SharedGroup {
	if !c.takesPart(viewer) {
		return []SharedGroup{}
	}
	return c.groupsOf(c.sharesOf(c.participant(viewer)))
}

func (c claim) viewOfLogs(viewer int64) []SharedLog {
	list := []SharedLog{}
	for _, p := range c.participants {
		if p.UserID == viewer || !c.seesLog(viewer, p.ID) {
			continue
		}
		waiting := c.waiting()
		waits := c.seesWager(viewer) && waiting != nil && betOf(*waiting, p.ID) != nil
		list = append(list, SharedLog{p.ID, c.score(p.UserID), waits, c.groupsOf(c.sharesSeen(p.ID))})
	}
	return list
}

// viewOfDeletedEntries: what was deleted before a group saw the log, it does not hear of.
func (c claim) viewOfDeletedEntries(viewer int64) []DeletedEntry {
	list := []DeletedEntry{}
	for _, e := range c.deletedEntries {
		isOwn := e.ParticipantID == c.participant(viewer)
		if !isOwn && (!c.seesLog(viewer, e.ParticipantID) || !e.DeletedAt.After(c.sharesSeen(e.ParticipantID)[0].CreatedAt)) {
			continue
		}
		list = append(list, DeletedEntry{e.ParticipantID, e.CreatedAt.Unix(), secondsOf(e.MadeAt)})
	}
	return list
}

// Shared is a claim in the list of a group. The numbers are one click away.
type Shared struct {
	ID         string          `json:"id"`
	Text       string          `json:"text"`
	ExpectedOn *string         `json:"expectedOn"`
	Outcomes   []store.Outcome `json:"outcomes"`
	Result     *Result         `json:"result"`
	SharedAt   int64           `json:"sharedAt"` // the first part of it
	// Logs are the people whose log the group sees.
	Logs []LogOwner `json:"logs"`
	// Wager is null if the group does not see that there is one.
	Wager *SharedWager `json:"wager"`
}

// LogOwner is a Party with its id in the claim.
type LogOwner struct {
	Participant int64 `json:"participant"`
	Party
}

type SharedWager struct {
	People   []Party       `json:"people"`
	Waiting  bool          `json:"waiting"`  // a round waits
	Disputed bool          `json:"disputed"` // somebody does not agree with a proposed result
	Bets     []PersonalBet `json:"bets"`
	Stakes   *string       `json:"stakes"`
}

// SharedWith lists what the members of a group see, for one of them.
func (c *Claims) SharedWith(tx *store.Tx, viewer int64, group string) ([]Shared, error) {
	list := []Shared{}
	ids, err := tx.ClaimsSharedWith(group)
	if err != nil {
		return nil, err
	}
	for _, id := range ids {
		found, _, err := c.look(tx, viewer, id)
		if err != nil {
			return nil, err
		}
		s := Shared{
			ID: id, Text: found.Text, ExpectedOn: orNull(found.ExpectedOn), Outcomes: found.outcomes, Result: viewOf(found.Result),
			Logs: []LogOwner{},
		}
		for _, share := range found.shares {
			if share.GroupID != group {
				continue
			}
			if s.SharedAt == 0 {
				s.SharedAt = share.CreatedAt.Unix()
			}
			if share.ParticipantID == 0 {
				s.Wager = found.sharedWager(viewer)
				continue
			}
			p := found.participantWith(share.ParticipantID)
			s.Logs = append(s.Logs, LogOwner{p.ID, Party{kindOf(p, viewer), personOf(p)}})
		}
		list = append(list, s)
	}
	return list, nil
}

func (c claim) sharedWager(viewer int64) *SharedWager {
	w := SharedWager{People: []Party{}, Waiting: c.waiting() != nil, Bets: c.said(viewer), Stakes: orNull(c.Stakes)}
	for _, p := range c.participants {
		if c.isShownIn(p) {
			w.People = append(w.People, Party{kindOf(p, viewer), personOf(p)})
		}
	}
	if p := c.proposal(store.ResultProposal); p != nil {
		w.Disputed = isDisputed(*p)
	}
	return &w
}

// ShareLog lets a group see the whole log of the user, also what is added later. A second time is no change.
func (c *Claims) ShareLog(ctx context.Context, viewer int64, id, group string) (View, error) {
	return c.setLog(ctx, viewer, id, func(tx *store.Tx, found claim, may Rights) error {
		isMember, err := tx.IsMember(group, viewer)
		switch {
		case err != nil:
			return err
		case !isMember:
			return ErrNoGroup
		case !may.ShareLog:
			return ErrLogMoved
		case !may.ShareLogAnywhere && !found.isSharedWith(group, 0):
			return ErrWagerNotShared
		case found.isSharedWith(group, found.participant(viewer)):
			return nil
		}
		return tx.AddShare(id, store.Share{GroupID: group, ParticipantID: found.participant(viewer), CreatedAt: c.now()})
	})
}

// UnshareLog is always possible. The group sees that it has happened.
func (c *Claims) UnshareLog(ctx context.Context, viewer int64, id, group string) (View, error) {
	return c.setLog(ctx, viewer, id, func(tx *store.Tx, found claim, _ Rights) error {
		return c.withdrawLogs(tx, found, func(s store.Share) bool {
			return s.GroupID == group && s.ParticipantID == found.participant(viewer)
		})
	})
}

// setLog raises no version, as nothing changes about which an open form could be wrong.
func (c *Claims) setLog(ctx context.Context, viewer int64, id string, fn func(*store.Tx, claim, Rights) error) (View, error) {
	return c.updateWith(ctx, viewer, id, Stamp{}, fn, func(*store.Tx, claim) error { return nil })
}

func (c claim) isSharedWith(group string, participant int64) bool {
	return slices.ContainsFunc(c.shares, func(s store.Share) bool { return s.GroupID == group && s.ParticipantID == participant })
}

// withdrawLogs leaves a line in each group, but not for somebody who is just deleting the account. It must come before
// anything else that somebody does to take a log away.
func (c *Claims) withdrawLogs(tx *store.Tx, found claim, which func(store.Share) bool) (err error) {
	for _, s := range found.shares {
		if s.ParticipantID == 0 || !which(s) {
			continue
		}
		err = errors.Join(err, tx.DeleteShare(found.ID, s))
		if user := found.participantWith(s.ParticipantID).UserID; user != 0 {
			err = errors.Join(err, tx.AddWithdrawal(s.GroupID, store.Withdrawal{
				UserID: user, SharedAt: s.CreatedAt, WithdrawnAt: c.now(),
			}))
		}
	}
	return err
}

// deleteEntry leaves a trace if a group has seen it.
func (c *Claims) deleteEntry(tx *store.Tx, found claim, e store.Entry) error {
	err := tx.DeleteEntry(e.ID)
	if len(found.sharesOf(e.ParticipantID)) > 0 {
		err = errors.Join(err, tx.AddDeletedEntry(store.DeletedEntry{
			ParticipantID: e.ParticipantID, CreatedAt: e.CreatedAt, MadeAt: e.MadeAt, DeletedAt: c.now(),
		}))
	}
	return err
}

// shareWith lets groups of the user see a new wager. Whoever joins sees them before.
func (c *Claims) shareWith(tx *store.Tx, viewer int64, id string, groups []string) error {
	for _, group := range groups {
		if isMember, err := tx.IsMember(group, viewer); err != nil {
			return err
		} else if !isMember {
			return ErrNoGroup
		}
		if err := tx.AddShare(id, store.Share{GroupID: group, CreatedAt: c.now()}); err != nil {
			return err
		}
	}
	return nil
}

// NewShare is the payload of a proposal too.
type NewShare struct {
	Group    string `json:"group"`
	Withdraw bool   `json:"withdraw"` // the group does not see the wager any more
}

// ProposedShare is what one sees of it.
type ProposedShare struct {
	SeenGroup
	Withdraw bool `json:"withdraw"`
}

// whyNoShare says why nobody can propose now who sees the wager, or nil.
func (c claim) whyNoShare(viewer int64) error {
	if len(c.rounds) == 0 {
		return invalid("This is not a wager.")
	}
	return c.whyNoQuestion()
}

// proposeShare asks all with an account, also whoever only waits for a round: their numbers will be seen too.
func (c *Claims) proposeShare(tx *store.Tx, viewer int64, found claim, n NewProposal) error {
	if n.Share == nil {
		return invalid("It is not known what you propose.")
	}
	if err := found.whyNoShare(viewer); err != nil {
		return err
	}
	isShared := found.isSharedWith(n.Share.Group, 0)
	switch isMember, err := tx.IsMember(n.Share.Group, viewer); {
	case err != nil:
		return err
	case n.Share.Withdraw && !isShared:
		return invalid("The group does not see this wager.")
	case n.Share.Withdraw: // also for those who are not in it
	case !isMember:
		return ErrNoGroup
	case isShared:
		return invalid("The group sees this wager already.")
	}
	if len(found.accounts()) == 1 {
		return c.setShare(tx, found, *n.Share)
	}
	return c.ask(tx, viewer, found, n, n.Share, false)
}

func (c *Claims) setShare(tx *store.Tx, found claim, n NewShare) error {
	if !n.Withdraw {
		return tx.AddShare(found.ID, store.Share{GroupID: n.Group, CreatedAt: c.now()})
	}
	if err := tx.DeleteShare(found.ID, store.Share{GroupID: n.Group}); err != nil || !found.hasOthers() {
		return err
	}
	// The group sees a log in a wager with others only together with that
	return c.withdrawLogs(tx, found, func(s store.Share) bool { return s.GroupID == n.Group })
}

func shareOf(p store.Proposal) (n NewShare, err error) {
	return n, json.Unmarshal(p.Payload, &n)
}

func (c claim) viewOfShare(p store.Proposal) *ProposedShare {
	n, err := shareOf(p)
	i := slices.IndexFunc(c.groups, func(g store.SeenGroup) bool { return g.ID == n.Group })
	if err != nil || i < 0 {
		return nil
	}
	return &ProposedShare{SeenGroup(c.groups[i]), n.Withdraw}
}

// seenVersions: of the earlier texts, a group sees those that it has seen when they were the present one.
func (c claim) seenVersions(viewer int64) []store.Version {
	if c.takesPart(viewer) {
		return c.versions
	}
	shares := c.sharesSeen(0)
	return slices.DeleteFunc(slices.Clone(c.versions), func(v store.Version) bool {
		return len(shares) == 0 || !v.ReplacedAt.After(shares[0].CreatedAt)
	})
}
