package scoring

import "unicode/utf16"

// prng gives the same numbers as src/domain/prng.ts, with the same losses: a product there exceeds
// the 53 bits that a number in JavaScript keeps exactly.
type prng struct {
	state uint32
}

// newPRNG reads the seed like JavaScript, in UTF-16 code units.
func newPRNG(seed string) *prng {
	var state uint32
	for _, unit := range utf16.Encode([]rune(seed)) {
		state = state*31 + uint32(unit)
	}
	return &prng{state}
}

// next returns a number from 0 to 1.
func (p *prng) next() float64 {
	// The conversion of the product forces it to be rounded on its own. Without it, Go may calculate
	// both steps as one on some processors.
	product := float64(float64(p.state) * 1103515245)
	p.state = uint32(uint64(product + 12345))
	return float64(p.state%2147483647) / 2147483647
}
