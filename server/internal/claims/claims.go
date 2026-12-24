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
	CreatedAt    int64           `json:"createdAt"`
	EditedAt     *int64          `json:"editedAt"`
	EditedMadeAt *int64          `json:"editedMadeAt"`
	Stakes       *string         `json:"stakes"`
	Outcomes     []store.Outcome `json:"outcomes"`
	Participants []Participant   `json:"participants"`
	Entries      []Entry         `json:"entries"`
	Rounds       []Round         `json:"rounds"`
	Result       *Result         `json:"result"`
	Score        *float64        `json:"score"`
	Settlements  []Settlement    `json:"settlements"`
	May          Rights          `json:"may"`
}

type Participant struct {
	ID   int64   `json:"id"`
	Kind string  `json:"kind"`
	Name *string `json:"name"`
}

type Entry struct {
	ID            int64   `json:"id"`
	Participant   int64   `json:"participant"`
	Round         *int64  `json:"round"` // null: outside of a round, only for its author
	CreatedAt     int64   `json:"createdAt"`
	MadeAt        *int64  `json:"madeAt"` // null: at once
	Probabilities []int64 `json:"probabilities"`
	Note          string  `json:"note"`
	MayDelete     bool    `json:"mayDelete"`
}

// Rights are what a person may do with a claim that they see.
type Rights struct {
	AddEntry       bool `json:"addEntry"`
	AddRound       bool `json:"addRound"`
	Edit           bool `json:"edit"`
	ChangeOutcomes bool `json:"changeOutcomes"`
	SetResult      bool `json:"setResult"`
	Delete         bool `json:"delete"`
}

// claim is everything about a claim, not only what one person may see.
type claim struct {
	store.Claim
	outcomes     []store.Outcome
	participants []store.Participant
	entries      []store.Entry
	rounds       []store.Round
	settlements  []store.Settlement
}

// rightsOf is the one place that decides who sees a claim and what they may do.
func rightsOf(viewer int64, c claim) (may Rights, visible bool) {
	if viewer != c.OwnerID {
		return Rights{}, false
	}
	return Rights{
		AddEntry: c.Result == nil, // it would not count
		AddRound: c.Result == nil && len(c.rounds) == 0,
		Edit:     true,
		// Older entries would lose their numbers
		ChangeOutcomes: len(c.entries) == 1 && len(c.rounds) == 0 && c.Result == nil,
		SetResult:      true,
		Delete:         true,
	}, true
}

// load returns a claim only if the viewer may see it.
func load(tx *store.Tx, viewer int64, id string) (c claim, may Rights, err error) {
	if c.Claim, err = tx.Claim(id); errors.Is(err, store.ErrNotFound) {
		return c, may, ErrNotFound
	} else if err != nil {
		return c, may, err
	}
	if c.outcomes, err = tx.Outcomes(id); err != nil {
		return c, may, err
	}
	if c.participants, err = tx.Participants(id); err != nil {
		return c, may, err
	}
	if c.entries, err = tx.Entries(id); err != nil {
		return c, may, err
	}
	if c.rounds, err = tx.Rounds(id); err != nil {
		return c, may, err
	}
	if c.settlements, err = tx.Settlements(id); err != nil {
		return c, may, err
	}
	may, visible := rightsOf(viewer, c)
	if !visible {
		return claim{}, Rights{}, ErrNotFound
	}
	return c, may, nil
}

func (c claim) participantOf(user int64) store.Participant {
	for _, p := range c.participants {
		if p.UserID == user {
			return p
		}
	}
	return store.Participant{}
}

// participant returns the id of a user in the claim.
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

func (c claim) view(viewer int64, may Rights) View {
	v := View{
		ID:           c.ID,
		Version:      c.Version,
		Text:         c.Text,
		Details:      c.Details,
		ExpectedOn:   orNull(c.ExpectedOn),
		CreatedAt:    c.CreatedAt.Unix(),
		EditedAt:     secondsOf(c.EditedAt),
		EditedMadeAt: secondsOf(c.EditedMadeAt),
		Stakes:       orNull(c.Stakes),
		Outcomes:     c.outcomes,
		Rounds:       []Round{},
		Result:       viewOf(c.Result),
		Score:        c.score(viewer),
		Settlements:  []Settlement{},
		May:          may,
	}
	numbers := map[int64]*int64{0: nil} // of the rounds by id
	for _, r := range c.rounds {
		numbers[r.ID] = &r.Number
		v.Rounds = append(v.Rounds, viewOfRound(r))
	}
	for _, s := range c.settlements {
		v.Settlements = append(v.Settlements, Settlement{s.FromID, s.ToID, s.Amount})
	}
	for _, p := range c.participants {
		kind, name := "deleted", ""
		switch {
		case p.UserID == viewer:
			kind, name = "you", p.Username
		case p.UserID != 0:
			kind, name = "account", p.Username
		case p.GuestName != "":
			kind, name = "guest", p.GuestName
		}
		v.Participants = append(v.Participants, Participant{p.ID, kind, orNull(name)})
	}
	for _, e := range c.entries {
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
		participant, err := tx.AddParticipant(created.ID, user)
		if err != nil {
			return err
		}
		return c.addEntry(tx, participant, d.Numbers, d.Waited, outcomes)
	})
}

// createOnce runs fn and returns the new claim, or the one that is there already.
func (c *Claims) createOnce(ctx context.Context, user int64, id string, fn func(*store.Tx) error) (View, error) {
	return c.change(ctx, user, id, func(tx *store.Tx) error {
		if _, _, err := load(tx, user, id); !errors.Is(err, ErrNotFound) {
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
		after, may, err := load(tx, viewer, id)
		view = after.view(viewer, may)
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
		found, may, err := load(tx, viewer, id)
		if err != nil {
			return err
		}
		view = found.view(viewer, may)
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
	Others        []*string       `json:"others"` // their names; null: a deleted account
	Probabilities []int64         `json:"probabilities"`
	UpdatedAt     int64           `json:"updatedAt"`
	Result        *Result         `json:"result"`
	Stakes        *string         `json:"stakes"`
	Payout        *int64          `json:"payout"` // of the viewer
	Score         *float64        `json:"score"`  // of the viewer
}

// List returns the claims in which the viewer takes part, the newest first.
func (c *Claims) List(ctx context.Context, viewer int64, wagers bool) (list []Summary, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		list, err = listOf(tx, viewer, wagers)
		return err
	})
	return list, err
}

func listOf(tx *store.Tx, viewer int64, wagers bool) ([]Summary, error) {
	list := []Summary{}
	found, err := tx.ClaimsOf(viewer, wagers)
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
		list = append(list, Summary{
			ID:            s.ID,
			Text:          s.Text,
			ExpectedOn:    orNull(s.ExpectedOn),
			Outcomes:      s.Outcomes,
			Others:        s.Others,
			Probabilities: s.Probabilities,
			UpdatedAt:     s.UpdatedAt.Unix(),
			Result:        viewOf(s.Result),
			Stakes:        orNull(s.Stakes),
			Payout:        s.Payout,
			Score:         scores[s.ID],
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
	return c.update(ctx, viewer, id, e.Stamp, func(tx *store.Tx, found claim, may Rights) error {
		if found.Result != nil {
			return ErrHasResult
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
	return c.update(ctx, viewer, id, Stamp{}, func(tx *store.Tx, found claim, _ Rights) error {
		i := slices.IndexFunc(found.entries, func(e store.Entry) bool { return e.ID == entry })
		if i < 0 {
			return ErrNotFound
		}
		if found.entries[i].RoundID != 0 {
			return ErrRoundEntry
		}
		if !found.mayDeleteEntry(viewer, found.entries[i]) {
			return ErrLastEntry
		}
		return tx.DeleteEntry(entry)
	})
}

func (c *Claims) Delete(ctx context.Context, viewer int64, id string) error {
	return c.store.Write(ctx, func(tx *store.Tx) error {
		_, may, err := load(tx, viewer, id)
		if err != nil {
			return err
		}
		if !may.Delete {
			return ErrNotAllowed
		}
		return tx.DeleteClaim(id)
	})
}
