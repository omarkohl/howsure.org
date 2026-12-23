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

func TestCalibration(t *testing.T) {
	type history struct {
		entries []Entry
		outcome int
	}
	const known = 200
	tests := map[string]struct {
		histories []history
		want      map[int]Group
	}{
		"two outcomes: only the more likely one": {
			histories: []history{{[]Entry{at(100, 7500)}, 0}, {[]Entry{at(100, 2000)}, 0}},
			want:      map[int]Group{7: {1, 1, 0.75, 1}, 8: {1, 1, 0.8, 0}},
		},
		"at 50% the first one": {
			histories: []history{{[]Entry{at(100, 5000)}, 0}, {[]Entry{at(100, 5000)}, 1}},
			want:      map[int]Group{5: {2, 2, 1, 1}},
		},
		"100% is in the last group": {
			histories: []history{{[]Entry{at(100, 10000)}, 0}, {[]Entry{at(100, 9000)}, 1}},
			want:      map[int]Group{9: {2, 2, 1.9, 1}},
		},
		"the edge of a group belongs to the upper one": {
			histories: []history{{[]Entry{at(100, 5999)}, 0}, {[]Entry{at(100, 6000)}, 0}},
			want:      map[int]Group{5: {1, 1, 0.5999, 1}, 6: {1, 1, 0.6, 1}},
		},
		"more outcomes: each one": {
			histories: []history{{[]Entry{{100, []int64{5000, 4500, 500}}}, 1}},
			want:      map[int]Group{5: {1, 1, 0.5, 0}, 4: {1, 1, 0.45, 1}, 0: {1, 1, 0.05, 0}},
		},
		"by the share of the time": {
			histories: []history{{[]Entry{at(100, 6000), at(125, 9500), at(300, 0)}, 0}},
			want:      map[int]Group{6: {1, 0.25, 0.15, 0.25}, 9: {1, 0.75, 0.7125, 0.75}},
		},
		"one claim counts once in a group": {
			histories: []history{{[]Entry{{100, []int64{1000, 1000, 1000, 1000, 1000, 5000}}, {150, []int64{1500, 1000, 1000, 1000, 500, 5000}}}, 5}},
			want: map[int]Group{
				0: {1, 0.5, 0.025, 0}, 1: {1, 4.5, 0.475, 0}, 5: {1, 1, 0.5, 1},
			},
		},
		"not with numbers that were never valid": {
			histories: []history{{[]Entry{at(100, 6000), at(100, 9500), at(300, 7000)}, 0}},
			want:      map[int]Group{9: {1, 1, 0.95, 1}},
		},
		"nothing valid": {
			histories: []history{{[]Entry{at(200, 6000)}, 0}, {nil, 0}},
		},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			var c Calibration
			for _, h := range tt.histories {
				c.Add(h.entries, h.outcome, known)
			}
			for i, got := range c {
				want := tt.want[i]
				if got.Claims != want.Claims || math.Abs(got.Weight-want.Weight) > 1e-12 || math.Abs(got.Said-want.Said) > 1e-12 ||
					math.Abs(got.Happened-want.Happened) > 1e-12 {
					t.Errorf("group %d: got %v, want %v", i, got, want)
				}
			}
		})
	}
}
