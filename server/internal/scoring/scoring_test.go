package scoring

import (
	"encoding/json"
	"os"
	"slices"
	"testing"
)

// cases come from the TypeScript code: see src/test/scoringCases.ts.
type cases struct {
	Wagers []struct {
		Name        string
		Claim       string
		MaxBets     []int64
		Predictions [][]int64
		Outcome     int
		Briers      []int64
		Payouts     []int64
		Settlements [][3]int64
	}
	Settlements []struct {
		Name        string
		Payouts     []int64
		Settlements [][3]int64
	}
	PRNG []struct {
		Name   string
		Seed   string
		Values []float64
	}
}

func readCases(t *testing.T) cases {
	t.Helper()
	data, err := os.ReadFile("../../../shared/scoring-cases.json")
	if err != nil {
		t.Fatal(err)
	}
	var c cases
	if err := json.Unmarshal(data, &c); err != nil {
		t.Fatal(err)
	}
	if len(c.Wagers) == 0 || len(c.Settlements) == 0 || len(c.PRNG) == 0 {
		t.Fatal("no cases")
	}
	return c
}

func checkSettlements(t *testing.T, payouts []int64, want [][3]int64) {
	t.Helper()
	got := [][3]int64{}
	for _, s := range Settlements(payouts) {
		got = append(got, [3]int64{int64(s.From), int64(s.To), s.Amount})
	}
	if !slices.Equal(got, want) {
		t.Errorf("settlements %v, want %v", got, want)
	}
}

func TestWagersAsInTypeScript(t *testing.T) {
	for _, tt := range readCases(t).Wagers {
		t.Run(tt.Name, func(t *testing.T) {
			bets := make([]Bet, len(tt.MaxBets))
			for i, maxBet := range tt.MaxBets {
				bets[i] = Bet{MaxBet: maxBet, Brier: Brier(tt.Predictions[i], tt.Outcome)}
				if bets[i].Brier != tt.Briers[i] {
					t.Errorf("Brier score of %d: %d, want %d", i, bets[i].Brier, tt.Briers[i])
				}
			}
			payouts := Payouts(tt.Claim, bets)
			if !slices.Equal(payouts, tt.Payouts) {
				t.Errorf("payouts %v, want %v", payouts, tt.Payouts)
			}
			checkSettlements(t, payouts, tt.Settlements)
		})
	}
}

func TestSettlementsAsInTypeScript(t *testing.T) {
	for _, tt := range readCases(t).Settlements {
		t.Run(tt.Name, func(t *testing.T) {
			before := slices.Clone(tt.Payouts)
			checkSettlements(t, tt.Payouts, tt.Settlements)
			if !slices.Equal(tt.Payouts, before) {
				t.Errorf("the payouts became %v", tt.Payouts)
			}
		})
	}
}

func TestPRNGAsInTypeScript(t *testing.T) {
	for _, tt := range readCases(t).PRNG {
		t.Run(tt.Name, func(t *testing.T) {
			random := newPRNG(tt.Seed)
			for i, want := range tt.Values {
				if got := random.next(); got != want {
					t.Errorf("number %d: %v, want %v", i, got, want)
				}
			}
		})
	}
}
