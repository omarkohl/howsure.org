// Package claims holds the rules for predictions: who may see and change a claim, and what is valid.
package claims

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base32"
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

var (
	// ErrNotFound is the answer for somebody else's claim too: nobody may find out that it exists.
	ErrNotFound      = errors.New("no such claim or entry")
	ErrNotAllowed    = errors.New("not allowed for this person")
	ErrHasResult     = errors.New("the claim has a result")
	ErrHasRound      = errors.New("the claim is a wager already")
	ErrRoundEntry    = errors.New("the entry belongs to a round")
	ErrLastEntry     = errors.New("the only entry")
	ErrOutcomesFixed = errors.New("the outcomes cannot change any more")
	ErrConflict      = errors.New("the user has seen another version of the claim")
	ErrNeedsOthers   = errors.New("others with an account take part")
	ErrRoundWaits    = errors.New("a round waits for people")
	// ErrRoundOver is for a round that has started or ended in the meantime.
	ErrRoundOver = errors.New("the round does not wait any more")
	// ErrRoundHeld is for a while after a proposed result was withdrawn.
	ErrRoundHeld = errors.New("the round cannot start yet")
	ErrTooFew    = errors.New("a round needs two people")
	// ErrInvitationOver does not say why, nor whether there was one.
	ErrInvitationOver = errors.New("no such invitation, or not any more")
	ErrTakesPart      = errors.New("the user takes part already")
	ErrOwnGuest       = errors.New("the link is for a guest of the user")
	ErrNobody         = errors.New("no such username")

	// ErrProposed is for a claim about whose result the others have to decide first.
	ErrProposed = errors.New("a result is proposed")
	// ErrCancelProposed: one question after the other.
	ErrCancelProposed = errors.New("it is proposed to cancel a round")
	ErrChangeProposed = errors.New("it is proposed to change the text")
	// ErrProposalOver is for a vote about something that was accepted, withdrawn or replaced in the meantime.
	ErrProposalOver = errors.New("the proposal does not wait any more")

	// ErrLogMoved is for private numbers after the user has made a copy.
	ErrLogMoved = errors.New("the log goes on in a copy")

	ErrTooManyInvitations = errors.New("too many invitations today")
)

type Claims struct {
	store *store.Store
	now   func() time.Time
}

func New(s *store.Store, now func() time.Time) *Claims {
	return &Claims{s, now}
}

// View is a claim as one person sees it.
type View struct {
	ID           string          `json:"id"`
	Version      int64           `json:"version"`
	Text         string          `json:"text"`
	Details      string          `json:"details"`
	ExpectedOn   *string         `json:"expectedOn"`
	CreatedAt    *int64          `json:"createdAt"` // nil for a member of a group: a copy is younger than its entries
	EditedAt     *int64          `json:"editedAt"`
	EditedMadeAt *int64          `json:"editedMadeAt"`
	Stakes       *string         `json:"stakes"`
	Outcomes     []store.Outcome `json:"outcomes"`
	Participants []Participant   `json:"participants"`
	Entries      []Entry         `json:"entries"`
	Rounds       []Round         `json:"rounds"`  // without the one that waits, or none: see isNew
	Waiting      *Waiting        `json:"waiting"` // null: no round waits
	Result       *Result         `json:"result"`
	Score        *float64        `json:"score"`
	Settlements  []Settlement    `json:"settlements"`
	// AtRisk is what the viewer can lose in all rounds together, in hundredths.
	AtRisk    int64      `json:"atRisk"`
	Proposals []Proposal `json:"proposals"` // that wait for somebody
	// Versions are the earlier texts, the oldest first.
	Versions []OldText `json:"versions"`
	// LogMovedTo is the copy of the viewer in which their log goes on.
	LogMovedTo *string `json:"logMovedTo"`
	// CopyOf is the claim from which the log of the viewer has moved here.
	CopyOf *string `json:"copyOf"`
	// AskAgain are the participants to fill in if the viewer copies the wager. Null: a prediction without a result.
	AskAgain []int64 `json:"askAgain"`
	May      Rights  `json:"may"`
	// TakesPart is false for somebody who sees this in a group.
	TakesPart bool `json:"takesPart"`
	// Groups see the wager.
	Groups []SharedGroup `json:"groups"`
	// LogGroups see the log of the viewer.
	LogGroups []SharedGroup `json:"logGroups"`
	// Logs of others that the viewer sees because of a group. Their entries are in Entries.
	Logs []SharedLog `json:"logs"`
	// DeletedEntries are of logs that a group sees, also of the viewer's own.
	DeletedEntries []DeletedEntry `json:"deletedEntries"`
}

type Participant struct {
	ID   int64  `json:"id"`
	Kind string `json:"kind"`
	Person
	LeftAt *int64 `json:"leftAt"` // null: has not left the wager
}

// Person has the display name if there is one, else the username. As anybody can choose any display name, the
// username comes along. Both are null for a deleted user, and a guest has no username.
type Person struct {
	Name     *string `json:"name"`
	Username *string `json:"username"`
}

type Entry struct {
	ID            int64   `json:"id"`
	Participant   int64   `json:"participant"`
	Round         *int64  `json:"round"` // null: outside of a round, or the viewer does not see that there is one
	CreatedAt     int64   `json:"createdAt"`
	MadeAt        *int64  `json:"madeAt"` // null: at once
	Probabilities []int64 `json:"probabilities"`
	Note          string  `json:"note"`
	MayDelete     bool    `json:"mayDelete"`
}

// Rights are what a person may do with a claim that they see.
type Rights struct {
	AddEntry       bool `json:"addEntry"`
	Copy           bool `json:"copy"`
	AddRound       bool `json:"addRound"`     // the first one
	ProposeRound   bool `json:"proposeRound"` // another one
	AddGuests      bool `json:"addGuests"`    // to a round, and speak for them
	Edit           bool `json:"edit"`
	ChangeText     bool `json:"changeText"`    // and details and labels: what the others have agreed to
	ProposeChange  bool `json:"proposeChange"` // of the same, the others have to agree
	ChangeOutcomes bool `json:"changeOutcomes"`
	SetResult      bool `json:"setResult"`     // alone
	ProposeResult  bool `json:"proposeResult"` // the others have to agree
	Delete         bool `json:"delete"`
	// For the waiting round
	Answer      bool `json:"answer"`
	LeaveRound  bool `json:"leaveRound"`
	Leave       bool `json:"leave"`       // the wager
	ManageRound bool `json:"manageRound"` // invite, renew
	StartRound  bool `json:"startRound"`
	// WithdrawRound is also for others if a later round has waited for long
	WithdrawRound bool `json:"withdrawRound"`
	// ShareLog is for the groups that see the wager, ShareLogAnywhere for all of the viewer.
	ShareLog         bool `json:"shareLog"`
	ShareLogAnywhere bool `json:"shareLogAnywhere"`
	ProposeShare     bool `json:"proposeShare"` // the wager with a group, or not any more
}

// claim is everything about a claim, not only what one person may see.
type claim struct {
	store.Claim
	outcomes     []store.Outcome
	participants []store.Participant
	entries      []store.Entry
	rounds       []store.Round // also the one that waits
	invitations  []store.Invitation
	settlements  []store.Settlement
	proposals    []store.Proposal
	versions     []store.Version
	shares       []store.Share
	// For the user who has loaded it
	copyOf         string
	askAgain       []int64
	groups         []store.SeenGroup // of all that see something or are proposed to
	deletedEntries []store.DeletedEntry
}

// rightsOf is the one place that decides who sees a claim and what they may do: those who take part, and the members of a
// group with which it is shared, who can only read. Whose numbers they see is up to maySee.
func rightsOf(viewer int64, c claim, now time.Time) (may Rights, visible bool) {
	if !c.takesPart(viewer) {
		return Rights{}, c.seesWager(viewer) ||
			slices.ContainsFunc(c.participants, func(p store.Participant) bool { return c.seesLog(viewer, p.ID) })
	}
	open := c.Result == nil
	waiting := c.waiting()
	me := c.participant(viewer)
	manages := waiting != nil && c.managerOf(*waiting) == viewer
	isHere := c.participantOf(viewer).LeftAt.IsZero()
	may = Rights{
		AddEntry:      open && c.participantOf(viewer).LogMovedTo == "",                 // it would not count
		Copy:          open && c.hasBet(me) && c.participantOf(viewer).LogMovedTo == "", // without a bet, nothing would be left
		ProposeRound:  open && waiting == nil && !c.isFrozen() && c.hasBet(me) && isHere,
		Answer:        waiting != nil && !c.isFrozen() && isHere,
		Leave:         isHere && c.whyNotLeave(viewer) == nil,
		ProposeChange: c.whyNoChange(viewer) == nil,
		ProposeResult: !c.decidesAlone(viewer) && c.whyNoResult(viewer) == nil,
		LeaveRound: waiting != nil && !c.isFrozen() && waiting.ProposerID != me && !slices.Contains(waiting.Declined, me) &&
			(viewer != c.OwnerID || c.hasStarted()), // nobody else could have the claim
		ManageRound:   manages,
		StartRound:    manages && len(waiting.Bets) >= minPeople && !c.isFrozen() && !now.Before(waiting.HeldUntil),
		WithdrawRound: manages || waiting != nil && c.hasBet(me) && !now.Before(c.staleFrom(*waiting, now)),
		ShareLog:      c.participantOf(viewer).LogMovedTo == "",
		ProposeShare:  c.whyNoShare(viewer) == nil,
	}
	may.ShareLogAnywhere = may.ShareLog && !c.hasOthers()
	if viewer != c.OwnerID {
		return may, true
	}
	alone := !c.hasOthers()
	may.AddRound = open && len(c.rounds) == 0
	may.AddGuests = true
	may.Edit = true
	may.ChangeText = alone
	// Older entries would lose their numbers
	may.ChangeOutcomes = len(c.entries) == 1 && len(c.rounds) == 0 && open
	may.SetResult = c.decidesAlone(viewer)
	may.Delete = alone
	return may, true
}

// maySee is the one place that decides whose numbers, notes and amounts a person sees. round is 0 for what is
// outside of a round. What is part of a bet is in the log of its author too.
func (c claim) maySee(viewer int64, author store.Participant, round int64) bool {
	switch waiting := c.waiting(); {
	case author.UserID == viewer:
		return true
	case waiting != nil && waiting.ID == round: // also in a shared log
		return author.GuestName != "" && viewer == c.OwnerID // who has typed them
	case round != 0 && c.seesRounds(viewer):
		return true
	}
	return c.seesLog(viewer, author.ID)
}

// isNew says whether somebody only waits for their first round in a claim with earlier ones. They must not adapt to
// the numbers in these.
func (c claim) isNew(viewer int64) bool {
	return c.takesPart(viewer) && c.hasStarted() && !c.hasBet(c.participant(viewer))
}

// atRisk is the lowest max bet of each round that counts. In the one that waits it is the user's own: the lowest one
// would say something about the others.
func (c claim) atRisk(viewer int64) (sum int64) {
	for _, r := range c.rounds {
		i := slices.IndexFunc(r.Bets, func(b store.Bet) bool { return b.ParticipantID == c.participant(viewer) })
		if i < 0 || !r.Pays() {
			continue
		}
		most := r.Bets[i].MaxBet
		if !r.RevealedAt.IsZero() {
			for _, b := range r.Bets {
				most = min(most, b.MaxBet)
			}
		}
		sum += most
	}
	return sum
}

// hasOthers says whether somebody besides the owner takes part who can speak for themselves.
func (c claim) hasOthers() bool {
	return slices.ContainsFunc(c.participants, func(p store.Participant) bool {
		return p.UserID != 0 && p.UserID != c.OwnerID
	})
}

// load returns a claim only to somebody who takes part. All that changes one goes through it.
func (c *Claims) load(tx *store.Tx, viewer int64, id string) (found claim, may Rights, err error) {
	found, may, err = c.look(tx, viewer, id)
	if err == nil && !found.takesPart(viewer) {
		return claim{}, Rights{}, ErrNotAllowed
	}
	return found, may, err
}

// look returns a claim only if the viewer may see it, perhaps in a group.
func (c *Claims) look(tx *store.Tx, viewer int64, id string) (found claim, may Rights, err error) {
	if found, err = read(tx, id); err != nil {
		return claim{}, Rights{}, err
	}
	if found.groups, err = tx.GroupsOfClaim(id, viewer); err != nil {
		return claim{}, Rights{}, err
	}
	found.proposals = slices.DeleteFunc(found.proposals, func(p store.Proposal) bool { return isExpired(p, c.now()) })
	may, visible := rightsOf(viewer, found, c.now())
	if !visible {
		return claim{}, Rights{}, ErrNotFound
	}
	if found.deletedEntries, err = tx.DeletedEntries(id); err != nil || !found.takesPart(viewer) {
		return found, may, err
	}
	if found.copyOf, err = tx.ClaimBeforeCopy(id, viewer); err != nil || found.Result == nil && len(found.rounds) == 0 {
		return found, may, err
	}
	blocked, err := tx.BlockedBy(viewer)
	found.askAgain = found.peopleToAskAgain(viewer, blocked)
	return found, may, err
}

func read(tx *store.Tx, id string) (c claim, err error) {
	if c.Claim, err = tx.Claim(id); errors.Is(err, store.ErrNotFound) {
		return c, ErrNotFound
	} else if err != nil {
		return c, err
	}
	if c.outcomes, err = tx.Outcomes(id); err != nil {
		return c, err
	}
	if c.participants, err = tx.Participants(id); err != nil {
		return c, err
	}
	if c.entries, err = tx.Entries(id); err != nil {
		return c, err
	}
	if c.rounds, err = tx.Rounds(id); err != nil {
		return c, err
	}
	if c.invitations, err = tx.Invitations(id); err != nil {
		return c, err
	}
	if c.settlements, err = tx.Settlements(id); err != nil {
		return c, err
	}
	if c.proposals, err = tx.Proposals(id); err != nil {
		return c, err
	}
	if c.versions, err = tx.Versions(id); err != nil {
		return c, err
	}
	c.shares, err = tx.Shares(id)
	return c, err
}

func (c claim) participantOf(user int64) store.Participant {
	for _, p := range c.participants {
		if p.UserID == user {
			return p
		}
	}
	return store.Participant{}
}

func (c claim) participantWith(id int64) store.Participant {
	return c.participants[slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == id })]
}

// version counts what this person can see and could change. Private numbers of others do not change it, also if they are
// shared. For somebody who does not take part it is 0: it would tell of a wager that they do not see.
func (c claim) version(viewer int64) int64 {
	if !c.takesPart(viewer) {
		return 0
	}
	return c.Version + c.participantOf(viewer).Version
}

// participant returns the id of a user in the claim, or 0.
func (c claim) participant(user int64) int64 { return c.participantOf(user).ID }

// mayDeleteEntry: only an own one outside of a round, and not the only one, as a prediction has at least one.
func (c claim) mayDeleteEntry(viewer int64, e store.Entry) bool {
	own := 0
	for _, other := range c.entries {
		if other.ParticipantID == e.ParticipantID {
			own++
		}
	}
	return e.ParticipantID == c.participant(viewer) && e.RoundID == 0 && own > 1
}

// view must not hold anything that maySee does not allow.
func (c claim) view(viewer int64, may Rights, now time.Time) View {
	v := View{
		ID:           c.ID,
		Version:      c.version(viewer),
		Text:         c.Text,
		Details:      c.Details,
		ExpectedOn:   orNull(c.ExpectedOn),
		EditedAt:     secondsOf(c.EditedAt),
		EditedMadeAt: secondsOf(c.EditedMadeAt),
		Outcomes:     c.outcomes,
		Entries:      []Entry{},
		Rounds:       []Round{},
		Waiting:      c.viewOfWaiting(viewer, now),
		Result:       viewOf(c.Result),
		Score:        c.score(viewer),
		Settlements:  c.viewOfSettlements(viewer),
		AtRisk:       c.atRisk(viewer),
		Proposals:    c.viewOfProposals(viewer, now),
		Versions:     c.viewOfVersions(viewer),
		LogMovedTo:   orNull(c.participantOf(viewer).LogMovedTo),
		CopyOf:       orNull(c.copyOf),
		AskAgain:     c.askAgain,
		May:          may,

		TakesPart:      c.takesPart(viewer),
		Groups:         c.viewOfGroups(viewer),
		LogGroups:      c.viewOfLogGroups(viewer),
		Logs:           c.viewOfLogs(viewer),
		DeletedEntries: c.viewOfDeletedEntries(viewer),
	}
	if v.TakesPart {
		v.CreatedAt = secondsOf(c.CreatedAt)
	}
	numbers := map[int64]*int64{} // of the rounds by id
	if c.seesWager(viewer) {
		v.Stakes = orNull(c.Stakes)
		for _, r := range c.rounds {
			numbers[r.ID] = &r.Number
		}
	}
	for _, r := range c.rounds {
		if !r.RevealedAt.IsZero() && c.seesRounds(viewer) {
			v.Rounds = append(v.Rounds, c.viewOfRound(viewer, r))
		}
	}
	authors := map[int64]store.Participant{}
	for _, p := range c.participants {
		authors[p.ID] = p
		if !c.seesPerson(viewer, p) {
			continue
		}
		shown := Participant{ID: p.ID, Kind: kindOf(p, viewer), Person: personOf(p)}
		if v.TakesPart {
			shown.LeftAt = secondsOf(p.LeftAt)
		}
		v.Participants = append(v.Participants, shown)
	}
	for _, e := range c.entries {
		if !c.maySee(viewer, authors[e.ParticipantID], e.RoundID) {
			continue
		}
		v.Entries = append(v.Entries, Entry{
			ID:            e.ID,
			Participant:   e.ParticipantID,
			Round:         numbers[e.RoundID],
			CreatedAt:     e.CreatedAt.Unix(),
			MadeAt:        secondsOf(e.MadeAt),
			Probabilities: e.Probabilities,
			Note:          e.Note,
			MayDelete:     c.mayDeleteEntry(viewer, e),
		})
	}
	return v
}

func kindOf(p store.Participant, viewer int64) string {
	switch {
	case p.UserID == viewer:
		return "you"
	case p.UserID != 0:
		return "account"
	case p.GuestName != "":
		return "guest"
	}
	return "deleted"
}

func personOf(p store.Participant) Person {
	return Person{orNull(p.Name()), orNull(p.Username)}
}

func orNull(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func secondsOf(t time.Time) *int64 {
	if t.IsZero() {
		return nil
	}
	seconds := t.Unix()
	return &seconds
}

// Numbers are what one person thinks at one moment, in hundredths of a percent.
type Numbers struct {
	Probabilities []int64 `json:"probabilities"`
	Note          string  `json:"note"`
}

// Key is made by the browser, once for each thing that it wants to save. A second request with it
// gets the claim of the first one: its answer may have been lost.
type Key struct {
	Key string `json:"key"`
}

func (k Key) claimID(user int64) string {
	if k.Key == "" {
		return rand.Text()
	}
	sum := sha256.Sum256(fmt.Appendf(nil, "%d %s", user, k.Key))
	return base32.StdEncoding.EncodeToString(sum[:])[:26]
}

// Draft is a claim that does not exist yet.
type Draft struct {
	Key
	Waited
	Text       string   `json:"text"`
	Details    string   `json:"details"`
	ExpectedOn *string  `json:"expectedOn"`
	Outcomes   []string `json:"outcomes"`
	Numbers
}

func (c *Claims) Create(ctx context.Context, user int64, d Draft) (View, error) {
	created := store.Claim{
		ID:        d.claimID(user),
		OwnerID:   user,
		Text:      d.Text,
		Details:   d.Details,
		CreatedAt: c.now(),
	}
	if d.ExpectedOn != nil {
		created.ExpectedOn = *d.ExpectedOn
	}
	if err := errors.Join(d.check(), checkClaim(created), checkLabels(d.Outcomes), checkNumbers(d.Numbers, len(d.Outcomes))); err != nil {
		return View{}, err
	}
	return c.createOnce(ctx, user, created.ID, func(tx *store.Tx) error {
		outcomes, err := addClaim(tx, created, d.Outcomes)
		if err != nil {
			return err
		}
		participant, err := tx.AddParticipant(created.ID, user, 0)
		if err != nil {
			return err
		}
		return c.addEntry(tx, participant, d.Numbers, d.Waited, outcomes)
	})
}

// createOnce runs fn and returns the new claim, or the one that is there already.
func (c *Claims) createOnce(ctx context.Context, user int64, id string, fn func(*store.Tx) error) (View, error) {
	return c.change(ctx, user, id, func(tx *store.Tx) error {
		if _, _, err := c.load(tx, user, id); !errors.Is(err, ErrNotFound) {
			return err
		}
		return fn(tx)
	})
}

func addClaim(tx *store.Tx, created store.Claim, labels []string) (outcomes []store.Outcome, err error) {
	if err := tx.AddClaim(created); err != nil {
		return nil, err
	}
	for i, label := range labels {
		id, err := tx.AddOutcome(created.ID, i, label)
		if err != nil {
			return nil, err
		}
		outcomes = append(outcomes, store.Outcome{ID: id, Label: label})
	}
	return outcomes, nil
}

// change runs fn in a transaction and returns the claim as it is afterwards.
func (c *Claims) change(ctx context.Context, viewer int64, id string, fn func(*store.Tx) error) (view View, err error) {
	err = c.store.Write(ctx, func(tx *store.Tx) error {
		if err := fn(tx); err != nil {
			return err
		}
		after, may, err := c.load(tx, viewer, id)
		view = after.view(viewer, may, c.now())
		return err
	})
	if err != nil {
		return View{}, err
	}
	return view, nil
}

func (c *Claims) addEntry(tx *store.Tx, participant int64, n Numbers, w Waited, outcomes []store.Outcome) error {
	now := c.now()
	return tx.AddEntry(store.Entry{
		ParticipantID: participant,
		Probabilities: n.Probabilities,
		Note:          n.Note,
		CreatedAt:     now,
		MadeAt:        w.madeAt(now),
	}, outcomes)
}

func (c *Claims) Get(ctx context.Context, viewer int64, id string) (view View, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		found, may, err := c.look(tx, viewer, id)
		if err != nil {
			return err
		}
		view = found.view(viewer, may, c.now())
		return nil
	})
	return view, err
}

// Summary is a claim in a list, with the last numbers of the viewer. In a wager, those are the ones of
// the bet.
type Summary struct {
	ID            string          `json:"id"`
	Text          string          `json:"text"`
	ExpectedOn    *string         `json:"expectedOn"`
	Outcomes      []store.Outcome `json:"outcomes"`
	Others        []*string       `json:"others"`    // their names; null: a deleted account
	Usernames     []*string       `json:"usernames"` // of the same people; null: no account
	Probabilities []int64         `json:"probabilities"`
	UpdatedAt     int64           `json:"updatedAt"`
	Result        *Result         `json:"result"`
	Stakes        *string         `json:"stakes"`
	Payout        *int64          `json:"payout"`  // of the viewer
	Score         *float64        `json:"score"`   // of the viewer
	Waiting       bool            `json:"waiting"` // a round waits for people
	Asked         bool            `json:"asked"`   // it waits for the viewer too
	// HasBet: the viewer takes part in a round that has started
	HasBet bool `json:"hasBet"`
	// MayWithdraw: the round of somebody else has waited for so long that the viewer can withdraw it
	MayWithdraw bool `json:"mayWithdraw"`
	Shared      bool `json:"shared"` // somebody else with an account takes part
	Left        bool `json:"left"`   // the viewer has left it
	// Proposals wait for somebody, not always for the viewer.
	Proposals []store.OpenProposal `json:"proposals"`
}

// List returns the claims in which the viewer takes part, the newest first.
func (c *Claims) List(ctx context.Context, viewer int64, wagers bool) (list []Summary, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		list, err = c.listOf(tx, viewer, wagers)
		return err
	})
	return list, err
}

func (c *Claims) listOf(tx *store.Tx, viewer int64, wagers bool) ([]Summary, error) {
	list := []Summary{}
	found, err := tx.ClaimsOf(viewer, wagers, c.now().Add(-explicitLife))
	if err != nil {
		return nil, err
	}
	scores := map[string]*float64{}
	histories, err := historiesOf(tx, viewer)
	if err != nil {
		return nil, err
	}
	for _, h := range histories {
		if score, ok := h.score(); ok {
			scores[h.claim] = &score
		}
	}
	for _, s := range found {
		mayWithdraw := false
		if s.Waits && s.HasBet { // only this needs the whole claim
			_, may, err := c.load(tx, viewer, s.ID)
			if err != nil {
				return nil, err
			}
			mayWithdraw = may.WithdrawRound && !may.ManageRound
		}
		list = append(list, Summary{
			ID:            s.ID,
			Text:          s.Text,
			ExpectedOn:    orNull(s.ExpectedOn),
			Outcomes:      s.Outcomes,
			Others:        s.Others,
			Usernames:     s.Usernames,
			Probabilities: s.Probabilities,
			UpdatedAt:     s.UpdatedAt.Unix(),
			Result:        viewOf(s.Result),
			Stakes:        orNull(s.Stakes),
			Payout:        s.Payout,
			Score:         scores[s.ID],
			Waiting:       s.Waits,
			Shared:        s.Shared,
			Left:          s.Left,
			Asked:         s.Asked,
			Proposals:     s.Proposals,
			HasBet:        s.HasBet,
			MayWithdraw:   mayWithdraw,
		})
	}
	return list, nil
}

// NewEntry are the numbers that the user has now.
type NewEntry struct {
	Stamp
	Numbers
}

func (c *Claims) AddEntry(ctx context.Context, viewer int64, id string, e NewEntry) (View, error) {
	return c.updateOwn(ctx, viewer, id, e.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		if found.Result != nil {
			return ErrHasResult
		}
		if found.participantOf(viewer).LogMovedTo != "" {
			return ErrLogMoved
		}
		if !may.AddEntry {
			return ErrNotAllowed
		}
		if err := checkNumbers(e.Numbers, len(found.outcomes)); err != nil {
			return err
		}
		return c.addEntry(tx, found.participant(viewer), e.Numbers, e.Waited, found.outcomes)
	})
}

func (c *Claims) DeleteEntry(ctx context.Context, viewer int64, id string, entry int64) (View, error) {
	return c.updateOwn(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim, _ Rights) error {
		i := slices.IndexFunc(found.entries, func(e store.Entry) bool {
			return e.ID == entry && (e.ParticipantID == found.participant(viewer) ||
				e.RoundID != 0 && found.maySee(viewer, found.participantWith(e.ParticipantID), e.RoundID))
		})
		if i < 0 {
			return ErrNotFound
		}
		if found.entries[i].RoundID != 0 {
			return ErrRoundEntry
		}
		if !found.mayDeleteEntry(viewer, found.entries[i]) {
			return ErrLastEntry
		}
		return c.deleteEntry(tx, found, found.entries[i])
	})
}

// whyNot is for what the owner may do only while nobody else has a say.
func (c claim) whyNot(viewer int64) error {
	switch {
	case viewer != c.OwnerID:
		return ErrNotAllowed
	case c.hasOthers():
		return ErrNeedsOthers
	}
	return ErrRoundWaits
}

func (c *Claims) Delete(ctx context.Context, viewer int64, id string) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		found, may, err := c.load(tx, viewer, id)
		if err != nil {
			return err
		}
		if !may.Delete {
			return found.whyNot(viewer)
		}
		return errors.Join(
			c.withdrawLogs(tx, found, func(store.Share) bool { return true }),
			giveLogBack(tx, found, viewer), tx.DeleteClaim(id))
	})
}
