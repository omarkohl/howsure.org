package scoring

import (
	"math"
	"slices"
	"testing"
)

func near(a, b []float64) bool {
	return slices.EqualFunc(a, b, func(x, y float64) bool { return math.Abs(x-y) < 1e-12 })
}

// Worked out by hand. For yes and no, somebody who gives what happens the probability p scores 2 x (1-p)².
func TestAdvantages(t *testing.T) {
	score := func(percent int64) int64 { return Brier([]int64{percent * 100, 10_000 - percent*100}, 0) }
	tests := map[string]struct {
		said []int64
		want []float64
	}{
		// 80% scores 2 x 0.2² = 0.08, 60% scores 2 x 0.4² = 0.32
		"two": {[]int64{80, 60}, []float64{0.32 - 0.08, 0.08 - 0.32}},
		// 30% scores 2 x 0.7² = 0.98. The others of the first have (0.32 + 0.98) / 2 = 0.65 on average, those of the second
		// (0.08 + 0.98) / 2 = 0.53, those of the third (0.08 + 0.32) / 2 = 0.20. The sum of 0.57, 0.21 and -0.78 is 0
		"three": {[]int64{80, 60, 30}, []float64{0.65 - 0.08, 0.53 - 0.32, 0.20 - 0.98}},
		// Who is sure and right gains what the other one loses: 2 - 0
		"the most":     {[]int64{100, 0}, []float64{2, -2}},
		"no winner":    {[]int64{70, 70, 70}, []float64{0, 0, 0}},
		"nobody":       {nil, nil},
		"only oneself": {[]int64{80}, nil},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			var scores []int64
			for _, p := range tt.said {
				scores = append(scores, score(p))
			}
			if got := Advantages(scores); !near(got, tt.want) {
				t.Errorf("got %v, want %v", got, tt.want)
			}
		})
	}
}

func TestAsShown(t *testing.T) {
	for score, want := range map[float64]float64{
		0.234: 0.23, 0.236: 0.24, -0.236: -0.24, 0.1 + 0.2: 0.3, 2: 2,
		// The same sum in another order: 0.575 and 0.5749999999999999
		0.575: 0.58, 0.5749999999999999: 0.58,
	} {
		if got := AsShown(score); got != want {
			t.Errorf("%v is shown as %v, want %v", score, got, want)
		}
	}
	if got := AsShown(-0.001); math.Signbit(got) {
		t.Error("minus zero")
	}
}

func TestRanks(t *testing.T) {
	scores := []float64{0.1, 0.3, 0.1, -0.2, 0.3, 0}
	if got := Ranks(scores, true); !slices.Equal(got, []int{3, 1, 3, 6, 1, 5}) {
		t.Errorf("more is better: %v", got)
	}
	if got := Ranks(scores, false); !slices.Equal(got, []int{3, 5, 3, 1, 5, 2}) {
		t.Errorf("less is better: %v", got)
	}
	if got := Ranks(nil, true); len(got) != 0 {
		t.Errorf("nobody: %v", got)
	}
}
