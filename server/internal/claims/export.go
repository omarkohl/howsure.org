package claims

import (
	"context"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Exported is a claim as a person wants to read it in a file: with names instead of ids, percent, whole
// units of the stakes, and times with a date.
type Exported struct {
	ID           string               `json:"id"`
	Text         string               `json:"text"`
	Details      string               `json:"details"`
	CreatedAt    time.Time            `json:"createdAt"`
	EditedAt     *time.Time           `json:"editedAt"`
	EditedMadeAt *time.Time           `json:"editedMadeAt"`
	ExpectedOn   *string              `json:"expectedOn"`
	Outcomes     []string             `json:"outcomes"`
	Participants []ExportedPerson     `json:"participants"`
	Entries      []ExportedEntry      `json:"entries"`
	Stakes       *string              `json:"stakes"`
	Rounds       []ExportedRound      `json:"rounds"`
	Waiting      *ExportedWaiting     `json:"waiting"`
	Result       *ExportedResult      `json:"result"`
	Score        *float64             `json:"score"`
	Settlements  []ExportedSettlement `json:"settlements"`
	Proposals    []ExportedProposal   `json:"proposals"`
	Versions     []ExportedText       `json:"versions"` // the earlier ones
	LogMovedTo   *string              `json:"logMovedTo"`
	CopyOf       *string              `json:"copyOf"`
	// HasDisputed: the user once did not agree to a result, so their silence is no yes to a later one
	HasDisputed bool `json:"hasDisputed"`
	// Groups see the wager, LogGroups the log of the user.
	Groups         []ExportedShare        `json:"groups"`
	LogGroups      []ExportedShare        `json:"logGroups"`
	DeletedEntries []ExportedDeletedEntry `json:"deletedEntries"`
	// PublicSince: from then on, anybody with the public link can read it
	PublicSince *time.Time `json:"publicSince"`
}

type ExportedShare struct {
	Name     string    `json:"name"`
	SharedAt time.Time `json:"sharedAt"`
}

// ExportedDeletedEntry is what the groups see of it.
type ExportedDeletedEntry struct {
	Participant *string    `json:"participant"`
	CreatedAt   time.Time  `json:"createdAt"`
	MadeAt      *time.Time `json:"madeAt"`
}

func exportOfGroups(groups []SharedGroup) []ExportedShare {
	list := []ExportedShare{}
	for _, g := range groups {
		list = append(list, ExportedShare{g.Name, moment(g.SharedAt)})
	}
	return list
}

type ExportedPerson struct {
	Kind string `json:"kind"`
	Person
	LeftAt *time.Time `json:"leftAt"`
}

type ExportedEntry struct {
	Participant   *string            `json:"participant"`
	Round         *int64             `json:"round"`
	CreatedAt     time.Time          `json:"createdAt"`
	MadeAt        *time.Time         `json:"madeAt"`
	Probabilities map[string]float64 `json:"probabilities"` // percent by outcome
	Note          string             `json:"note"`
}

type ExportedRound struct {
	Number       int64         `json:"number"`
	CreatedAt    time.Time     `json:"createdAt"`
	RevealedAt   time.Time     `json:"revealedAt"`
	Counts       bool          `json:"counts"`
	CancelledAt  *time.Time    `json:"cancelledAt"`
	Participants []ExportedBet `json:"participants"`
}

// ExportedWaiting is a round in which not everybody has answered yet.
type ExportedWaiting struct {
	Number      int64                `json:"number"`
	CreatedAt   time.Time            `json:"createdAt"`
	People      []ExportedAnswer     `json:"people"`
	Invitations []ExportedInvitation `json:"invitations"`
}

type ExportedAnswer struct {
	Name   *string  `json:"name"`
	MaxBet *float64 `json:"maxBet"`
}

type ExportedInvitation struct {
	Label     string     `json:"label"`
	State     string     `json:"state"`
	ExpiresAt *time.Time `json:"expiresAt"`
}

// ExportedReceived is an invitation to the user, also one that is over but not deleted yet.
type ExportedReceived struct {
	Inviter    Person     `json:"inviter"`
	CreatedAt  time.Time  `json:"createdAt"`
	ExpiresAt  time.Time  `json:"expiresAt"`
	DeclinedAt *time.Time `json:"declinedAt"`
}

// ExportedNotice says what has become of an invitation, until the user closes it.
type ExportedNotice struct {
	Kind      string    `json:"kind"`
	Name      string    `json:"name"`
	Username  *string   `json:"username"`
	Claim     *string   `json:"claim"` // its text
	CreatedAt time.Time `json:"createdAt"`
}

type ExportedBet struct {
	Name   *string  `json:"name"`
	MaxBet float64  `json:"maxBet"`
	Brier  *float64 `json:"brier"`
	Payout *float64 `json:"payout"`
}

type ExportedResult struct {
	Outcome *string    `json:"outcome"` // null: no valid result
	KnownOn string     `json:"knownOn"`
	KnownAt time.Time  `json:"knownAt"`
	SetAt   time.Time  `json:"setAt"`
	MadeAt  *time.Time `json:"madeAt"`
}

type ExportedSettlement struct {
	From       *string    `json:"from"`
	To         *string    `json:"to"`
	Amount     float64    `json:"amount"`
	ReceivedAt *time.Time `json:"receivedAt"`
}

// ExportedProposal waits for somebody's consent.
type ExportedProposal struct {
	Kind      string          `json:"kind"`
	Proposer  *string         `json:"proposer"`
	CreatedAt time.Time       `json:"createdAt"`
	MadeAt    *time.Time      `json:"madeAt"`
	Voters    []ExportedVoter `json:"voters"`
	Round     *int64          `json:"round"`   // to cancel
	Outcome   *string         `json:"outcome"` // null: no valid result
	KnownOn   *string         `json:"knownOn"` // null: it is not about a result
	KnownAt   *time.Time      `json:"knownAt"`
	AllRounds *bool           `json:"allRounds"`
	Change    *ProposedText   `json:"change"`
	Group     *string         `json:"group"`    // who is to see the wager
	Withdraw  *bool           `json:"withdraw"` // or not any more
}

type ProposedText struct {
	Text     string   `json:"text"`
	Details  string   `json:"details"`
	Outcomes []string `json:"outcomes"`
}

type ExportedText struct {
	ProposedText
	ReplacedAt time.Time `json:"replacedAt"`
}

type ExportedVoter struct {
	Name        *string    `json:"name"`
	Agrees      *bool      `json:"agrees"`
	SilentUntil *time.Time `json:"silentUntil"`
}

// Export returns all claims in which a user takes part, with everything in them that the user may see, and the
// invitations to others.
func (c *Claims) Export(ctx context.Context, user int64) (all []Exported, received []ExportedReceived, notices []ExportedNotice, err error) {
	all, received, notices = []Exported{}, []ExportedReceived{}, []ExportedNotice{}
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		ids, err := tx.ClaimIDsOf(user)
		if err != nil {
			return err
		}
		for _, id := range ids {
			found, may, err := c.load(tx, user, id)
			if err != nil {
				return err
			}
			exported := exportOf(found.view(user, may, c.now()))
			exported.HasDisputed = found.participantOf(user).HasDisputed // the page has no use for it
			all = append(all, exported)
		}
		invitations, err := tx.InvitationsTo(user)
		if err != nil {
			return err
		}
		for _, i := range invitations {
			inviter, err := inviterFor(tx, user, i)
			if err != nil {
				return err
			}
			received = append(received, ExportedReceived{
				Inviter: inviter, CreatedAt: i.CreatedAt.UTC(), ExpiresAt: i.ExpiresAt.UTC(),
				DeclinedAt: momentOrNull(secondsOf(i.DeclinedAt)),
			})
		}
		told, err := noticesTo(tx, user)
		for _, n := range told {
			notice := ExportedNotice{Kind: n.Kind, Name: n.Name, Username: n.Username, CreatedAt: moment(n.CreatedAt)}
			if n.Claim != nil {
				notice.Claim = &n.Claim.Text
			}
			notices = append(notices, notice)
		}
		return err
	})
	return all, received, notices, err
}

// exportOf starts from what the user sees, so that nothing else can get into the file.
func exportOf(v View) Exported {
	e := Exported{
		ID: v.ID, Text: v.Text, Details: v.Details, CreatedAt: moment(*v.CreatedAt), ExpectedOn: v.ExpectedOn,
		EditedAt: momentOrNull(v.EditedAt), EditedMadeAt: momentOrNull(v.EditedMadeAt),
		Stakes: v.Stakes, Score: v.Score, Rounds: []ExportedRound{}, Settlements: []ExportedSettlement{},
		Proposals: []ExportedProposal{}, Versions: []ExportedText{}, Outcomes: labelsOf(v.Outcomes),
		LogMovedTo: v.LogMovedTo, CopyOf: v.CopyOf,
		Groups: exportOfGroups(v.Groups), LogGroups: exportOfGroups(v.LogGroups), DeletedEntries: []ExportedDeletedEntry{},
	}
	if v.Link != nil {
		e.PublicSince = momentOrNull(&v.Link.CreatedAt)
	}
	for _, old := range v.Versions {
		e.Versions = append(e.Versions, ExportedText{ProposedText{old.Text, old.Details, old.Labels}, moment(old.ReplacedAt)})
	}
	names := map[int64]*string{}
	for _, p := range v.Participants {
		names[p.ID] = p.Name
		e.Participants = append(e.Participants, ExportedPerson{p.Kind, p.Person, momentOrNull(p.LeftAt)})
	}
	for _, entry := range v.Entries {
		probabilities := map[string]float64{}
		for i, p := range entry.Probabilities {
			probabilities[e.Outcomes[i]] = whole(p)
		}
		e.Entries = append(e.Entries, ExportedEntry{
			Participant: names[entry.Participant], Round: entry.Round, CreatedAt: moment(entry.CreatedAt),
			MadeAt:        momentOrNull(entry.MadeAt),
			Probabilities: probabilities, Note: entry.Note,
		})
	}
	for _, gone := range v.DeletedEntries {
		e.DeletedEntries = append(e.DeletedEntries,
			ExportedDeletedEntry{names[gone.Participant], moment(gone.CreatedAt), momentOrNull(gone.MadeAt)})
	}
	for _, r := range v.Rounds {
		round := ExportedRound{Number: r.Number, CreatedAt: moment(r.CreatedAt), RevealedAt: moment(r.RevealedAt),
			Counts: r.Counts, CancelledAt: momentOrNull(r.CancelledAt)}
		for _, p := range r.Participants {
			bet := ExportedBet{Name: names[p.Participant], MaxBet: whole(p.MaxBet), Brier: p.Brier}
			if p.Payout != nil {
				payout := whole(*p.Payout)
				bet.Payout = &payout
			}
			round.Participants = append(round.Participants, bet)
		}
		e.Rounds = append(e.Rounds, round)
	}
	if w := v.Waiting; w != nil {
		e.Waiting = &ExportedWaiting{
			Number: w.Number, CreatedAt: moment(w.CreatedAt),
			People: []ExportedAnswer{}, Invitations: []ExportedInvitation{},
		}
		for _, p := range w.People {
			answer := ExportedAnswer{Name: names[p.Participant]}
			if p.MaxBet != nil {
				most := whole(*p.MaxBet)
				answer.MaxBet = &most
			}
			e.Waiting.People = append(e.Waiting.People, answer)
		}
		for _, i := range w.Invitations {
			e.Waiting.Invitations = append(e.Waiting.Invitations,
				ExportedInvitation{i.Label, i.State, momentOrNull(i.ExpiresAt)})
		}
	}
	if v.Result != nil {
		e.Result = &ExportedResult{KnownOn: v.Result.KnownOn, KnownAt: moment(v.Result.KnownAt),
			SetAt: moment(v.Result.SetAt), MadeAt: momentOrNull(v.Result.MadeAt)}
		e.Result.Outcome = v.label(v.Result.Outcome)
	}
	for _, s := range v.Settlements {
		e.Settlements = append(e.Settlements,
			ExportedSettlement{names[s.From], names[s.To], whole(s.Amount), momentOrNull(s.ReceivedAt)})
	}
	for _, p := range v.Proposals {
		proposal := ExportedProposal{
			Kind: p.Kind, CreatedAt: moment(p.CreatedAt), MadeAt: momentOrNull(p.MadeAt), Round: p.Round,
		}
		if r := p.Result; r != nil {
			proposal.Outcome, proposal.KnownOn = v.label(r.Outcome), &r.KnownOn
			proposal.KnownAt, proposal.AllRounds = momentOrNull(&r.KnownAt), &r.AllRounds
		}
		if n := p.Change; n != nil {
			proposal.Change = &ProposedText{n.Text, n.Details, labelsOf(n.Outcomes)}
		}
		if s := p.Share; s != nil {
			proposal.Group, proposal.Withdraw = &s.Name, &s.Withdraw
		}
		if p.Proposer != nil {
			proposal.Proposer = names[*p.Proposer]
		}
		for _, voter := range p.Voters {
			proposal.Voters = append(proposal.Voters,
				ExportedVoter{names[voter.Participant], voter.Agrees, momentOrNull(voter.SilentUntil)})
		}
		e.Proposals = append(e.Proposals, proposal)
	}
	return e
}

// label returns that of an outcome, or nil for "no valid result".
func (v View) label(outcome *int64) *string {
	for _, o := range v.Outcomes {
		if outcome != nil && *outcome == o.ID {
			return &o.Label
		}
	}
	return nil
}

func moment(seconds int64) time.Time { return time.Unix(seconds, 0).UTC() }

func momentOrNull(seconds *int64) *time.Time {
	if seconds == nil {
		return nil
	}
	m := moment(*seconds)
	return &m
}

// whole turns hundredths into the number that people know. As it is the nearest one to a number with two
// decimals, it is also written like that.
func whole(hundredths int64) float64 { return float64(hundredths) / 100 }
