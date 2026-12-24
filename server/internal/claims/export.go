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
	Result       *ExportedResult      `json:"result"`
	Score        *float64             `json:"score"`
	Settlements  []ExportedSettlement `json:"settlements"`
}

type ExportedPerson struct {
	Kind string  `json:"kind"`
	Name *string `json:"name"`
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
	Participants []ExportedBet `json:"participants"`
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
	From   *string `json:"from"`
	To     *string `json:"to"`
	Amount float64 `json:"amount"`
}

// Export returns all claims in which a user takes part, with everything in them that the user may see.
func (c *Claims) Export(ctx context.Context, user int64) ([]Exported, error) {
	all := []Exported{}
	err := c.store.Read(ctx, func(tx *store.Tx) error {
		ids, err := tx.ClaimIDsOf(user)
		if err != nil {
			return err
		}
		for _, id := range ids {
			found, may, err := load(tx, user, id)
			if err != nil {
				return err
			}
			all = append(all, exportOf(found.view(user, may)))
		}
		return nil
	})
	return all, err
}

// exportOf starts from what the user sees, so that nothing else can get into the file.
func exportOf(v View) Exported {
	e := Exported{
		ID: v.ID, Text: v.Text, Details: v.Details, CreatedAt: moment(v.CreatedAt), ExpectedOn: v.ExpectedOn,
		EditedAt: momentOrNull(v.EditedAt), EditedMadeAt: momentOrNull(v.EditedMadeAt),
		Stakes: v.Stakes, Score: v.Score, Rounds: []ExportedRound{}, Settlements: []ExportedSettlement{},
	}
	for _, o := range v.Outcomes {
		e.Outcomes = append(e.Outcomes, o.Label)
	}
	names := map[int64]*string{}
	for _, p := range v.Participants {
		names[p.ID] = p.Name
		e.Participants = append(e.Participants, ExportedPerson{p.Kind, p.Name})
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
	for _, r := range v.Rounds {
		round := ExportedRound{Number: r.Number, CreatedAt: moment(r.CreatedAt)}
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
	if v.Result != nil {
		e.Result = &ExportedResult{KnownOn: v.Result.KnownOn, KnownAt: moment(v.Result.KnownAt),
			SetAt: moment(v.Result.SetAt), MadeAt: momentOrNull(v.Result.MadeAt)}
		for _, o := range v.Outcomes {
			if v.Result.Outcome != nil && *v.Result.Outcome == o.ID {
				e.Result.Outcome = &o.Label
			}
		}
	}
	for _, s := range v.Settlements {
		e.Settlements = append(e.Settlements, ExportedSettlement{names[s.From], names[s.To], whole(s.Amount)})
	}
	return e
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
