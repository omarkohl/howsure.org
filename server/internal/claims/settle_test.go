package claims

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"slices"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

type claimCase struct {
	Name   string
	Claim  string
	People int
	Rounds []struct {
		StartedAt int64
		Bets      []struct {
			Person      int
			MaxBet      int64
			Predictions []int64
		}
	}
	Results []struct {
		Outcome   *int
		KnownAt   int64
		AllRounds bool
		Received  []int
	}
	Settlements [][][3]int64
}

// What people see before they agree to a result comes from the browser. The cases do too: see
// src/test/scoringCases.ts.
func TestSeveralRoundsAsInTypeScript(t *testing.T) {
	data, err := os.ReadFile("../../../shared/scoring-cases.json")
	if err != nil {
		t.Fatal(err)
	}
	var cases struct{ Claims []claimCase }
	if err := json.Unmarshal(data, &cases); err != nil {
		t.Fatal(err)
	}
	if len(cases.Claims) == 0 {
		t.Fatal("no cases")
	}
	s, err := store.Open(t.Context(), filepath.Join(t.TempDir(), "howsure.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = s.Close() })
	c := New(s, func() time.Time { return time.Unix(2000, 0) })
	for i, tt := range cases.Claims {
		t.Run(tt.Name, func(t *testing.T) {
			if err := s.Write(t.Context(), func(tx *store.Tx) error { return c.settleAll(t, tx, fmt.Sprint(i), tt) }); err != nil {
				t.Fatal(err)
			}
		})
	}
}

func (c *Claims) settleAll(t *testing.T, tx *store.Tx, id string, tt claimCase) error {
	owner, err := tx.EnsureUser("omar@example.org", c.now())
	if err != nil {
		return err
	}
	outcomes, err := addClaim(tx, store.Claim{ID: id, OwnerID: owner.ID, Text: tt.Claim, CreatedAt: c.now()}, []string{"Yes", "No"})
	if err != nil {
		return err
	}
	people := make([]int64, tt.People)
	for i := range people {
		if people[i], err = tx.AddGuest(id, fmt.Sprint(i)); err != nil {
			return err
		}
	}
	for i, r := range tt.Rounds {
		started := time.Unix(r.StartedAt, 0)
		round, err := tx.AddRound(id, int64(i+1), 0, started, started)
		if err != nil {
			return err
		}
		for _, b := range r.Bets {
			bet := Bet{Numbers{Probabilities: b.Predictions}, b.MaxBet}
			if err := c.addBet(tx, round, people[b.Person], bet, Waited{}, outcomes); err != nil {
				return err
			}
		}
	}
	for i, r := range tt.Results {
		found, err := read(tx, id)
		if err != nil {
			return err
		}
		result := store.Result{KnownOn: "1970-01-01", KnownAt: time.Unix(r.KnownAt, 0), SetAt: c.now()}
		if r.Outcome != nil {
			result.OutcomeID = outcomes[*r.Outcome].ID
		}
		if err := c.setResult(tx, found, result, r.AllRounds); err != nil {
			return err
		}
		settlements, err := tx.Settlements(id)
		if err != nil {
			return err
		}
		settlements = slices.DeleteFunc(settlements, func(s store.Settlement) bool { return !s.ReceivedAt.IsZero() })
		got := [][3]int64{}
		for _, s := range settlements {
			got = append(got, [3]int64{int64(slices.Index(people, s.FromID)), int64(slices.Index(people, s.ToID)), s.Amount})
		}
		if !slices.Equal(got, tt.Settlements[i]) {
			t.Errorf("settlements after result %d: %v, want %v", i+1, got, tt.Settlements[i])
			continue
		}
		for _, position := range r.Received {
			if err := tx.SetReceived(settlements[position].ID, c.now()); err != nil {
				return err
			}
		}
	}
	return nil
}
