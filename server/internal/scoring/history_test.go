package scoring

import (
	"math"
	"testing"
)

// at is an entry with the probability of the first of two outcomes.
func at(second, first int64) Entry {
	return Entry{From: second, Probabilities: []int64{first, percent100 - first}}
}

func TestTimeWeightedBrier(t *testing.T) {
	// The first outcome happened, so 100% scores 0, 50% scores 0.5 and 0% scores 2
	tests := map[string]struct {
		entries []Entry
		known   int64
		want    float64
		none    bool
	}{
		"one entry": {
			entries: []Entry{at(100, 5000)}, known: 200, want: 0.5},
		"each counts as long as it was valid": {
			entries: []Entry{at(100, 5000), at(400, 10000)}, known: 500, want: 0.375},
		"the clock starts with the first entry, not at 0": {
			entries: []Entry{at(1_000_000, 0), at(1_000_050, 10000)}, known: 1_000_100, want: 1},
		"an entry after the known date does not count": {
			entries: []Entry{at(100, 5000), at(400, 10000)}, known: 300, want: 0.5},
		"nor one at that very second": {
			entries: []Entry{at(100, 5000), at(300, 10000)}, known: 300, want: 0.5},
		"a second before it does": {
			entries: []Entry{at(100, 5000), at(299, 10000)}, known: 300, want: 0.5 * 199 / 200},
		"all after the known date": {
			entries: []Entry{at(300, 5000), at(400, 10000)}, known: 300, none: true},
		"no entries": {known: 300, none: true},
		"of several in one second, the last one counts": {
			entries: []Entry{at(100, 0), at(100, 5000), at(100, 10000)}, known: 200, want: 0},
		"also at the end": {
			entries: []Entry{at(100, 0), at(150, 5000), at(150, 10000)}, known: 200, want: 1},
		"without a deleted entry, the one before counts longer": {
			entries: []Entry{at(100, 5000), at(500, 10000)}, known: 500, want: 0.5},
		"three outcomes": {
			entries: []Entry{{100, []int64{5000, 3000, 2000}}}, known: 200, want: 0.25 + 0.09 + 0.04},
		"very long": {
			entries: []Entry{at(0, 0), at(1<<40, 10000)}, known: 1 << 41, want: 1},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			got, ok := TimeWeightedBrier(tt.entries, 0, tt.known)
			if ok == tt.none || math.Abs(got-tt.want) > 1e-12 {
				t.Errorf("got %v, %v, want %v", got, ok, tt.want)
			}
		})
	}
}
