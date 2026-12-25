package scoring

import (
	"math"
	"slices"
)

// Advantages says for each score of a round by how much the others were worse on average, from -2 to 2. Their sum is 0, so
// an easy question helps nobody. It is nil if there are no others.
func Advantages(scores []int64) []float64 {
	if len(scores) < 2 {
		return nil
	}
	var sum int64
	for _, s := range scores {
		sum += s
	}
	list := make([]float64, len(scores))
	for i, s := range scores {
		others := float64(sum-s) / float64(len(scores)-1)
		list[i] = (others - float64(s)) / (percent100 * percent100)
	}
	return list
}

// Average is NaN for none.
func Average(values []float64) float64 {
	var sum float64
	for _, v := range values {
		sum += v
	}
	return sum / float64(len(values))
}

// AsShown rounds a score to hundredths. What looks the same must be the same: neither the digits that nobody sees
// nor the order of an addition may decide who is first.
func AsShown(score float64) float64 {
	return math.Round(math.Round(score*1e9)/1e7)/100 + 0 // no -0
}

// Ranks returns the place of each score. The same scores share one, and the places after it stay free: 1, 1, 3.
func Ranks(scores []float64, moreIsBetter bool) []int {
	sorted := slices.Sorted(slices.Values(scores))
	if moreIsBetter {
		slices.Reverse(sorted)
	}
	ranks := make([]int, len(scores))
	for i, s := range scores {
		ranks[i] = slices.Index(sorted, s) + 1
	}
	return ranks
}
