// Package scoring calculates Brier scores, payouts and settlements. For the same numbers, the results
// are those of src/domain/brier.ts: people compare what the server stores with what the calculator
// shows.
//
// All numbers are whole: probabilities in hundredths of a percent, amounts in hundredths of the unit
// (cents), Brier scores in 1/10^8. The calculator can hold finer ones, such as the 33.333...% that
// it fills in for three outcomes; those have to be rounded before they get here.
package scoring

import (
	"cmp"
	"math/big"
	"slices"
)

// percent100 is a probability of 100%. Its square is the unit of the Brier score.
const percent100 = 10_000

// Brier returns the score of one person's probabilities: 0 is perfect, 2 x 10^8 the worst. outcome is
// the position of the one that happened.
func Brier(probabilities []int64, outcome int) int64 {
	var sum int64
	for i, p := range probabilities {
		if i == outcome {
			p -= percent100
		}
		sum += p * p
	}
	return sum
}

// Bet is one person's part in a round.
type Bet struct {
	MaxBet int64
	Brier  int64
}

// Payouts returns what each person wins or, if negative, loses in a round of at least two people. The
// sum is zero. The claim decides who gets the rest of the rounding if several could.
func Payouts(claim string, bets []Bet) []int64 {
	stake := bets[0].MaxBet
	var total int64
	for _, bet := range bets {
		stake = min(stake, bet.MaxBet)
		total += bet.Brier
	}
	others := int64(len(bets) - 1)
	payouts := make([]int64, len(bets))
	for i, bet := range bets {
		// (average of the others - own) x stake / 2, as a single fraction: total contains the own score
		payouts[i] = divide(total-bet.Brier-others*bet.Brier, stake, 2*others*percent100*percent100)
	}
	settleRest(claim, payouts)
	return payouts
}

// divide returns a x b / divisor, with halves away from zero. a x b can exceed 64 bits.
func divide(a, b, divisor int64) int64 {
	product := new(big.Int).Mul(big.NewInt(a), big.NewInt(b))
	sign := int64(product.Sign())
	product.Abs(product).Lsh(product, 1).Add(product, big.NewInt(divisor))
	return sign * product.Quo(product, big.NewInt(2*divisor)).Int64()
}

// settleRest gives what the rounding left over to the largest payout, won or lost, where it matters
// the least.
func settleRest(claim string, payouts []int64) {
	var sum int64
	for _, p := range payouts {
		sum += p
	}
	if sum == 0 {
		return
	}
	random := newPRNG(claim)
	largest := 0
	for i, p := range payouts[1:] {
		// One random number for each tie on the way, also for those that a larger payout overtakes
		if have := abs(payouts[largest]); abs(p) > have || abs(p) == have && random.next() < 0.5 {
			largest = i + 1
		}
	}
	payouts[largest] -= sum
}

func abs(n int64) int64 {
	return max(n, -n)
}

// Settlement is one payment. From and To are positions in the list of payouts.
type Settlement struct {
	From, To int
	Amount   int64
}

// Settlements returns who pays whom, for payouts with the sum zero: always the largest open debt to
// the largest open claim. Equal ones keep their order in the list. The payouts can be those of one
// round or the sums of several.
func Settlements(payouts []int64) []Settlement {
	type open struct {
		person int
		amount int64
	}
	var debtors, creditors []open
	for i, p := range payouts {
		switch {
		case p < 0:
			debtors = append(debtors, open{i, -p})
		case p > 0:
			creditors = append(creditors, open{i, p})
		}
	}
	descending := func(a, b open) int { return cmp.Compare(b.amount, a.amount) }
	slices.SortStableFunc(debtors, descending)
	slices.SortStableFunc(creditors, descending)

	var settlements []Settlement
	for len(debtors) > 0 && len(creditors) > 0 {
		from, to := &debtors[0], &creditors[0]
		amount := min(from.amount, to.amount)
		settlements = append(settlements, Settlement{from.person, to.person, amount})
		from.amount -= amount
		to.amount -= amount
		if from.amount == 0 {
			debtors = debtors[1:]
		}
		if to.amount == 0 {
			creditors = creditors[1:]
		}
	}
	return settlements
}
