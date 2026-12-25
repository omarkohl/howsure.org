package claims

import (
	"github.com/omarkohl/howsure.org/server/internal/scoring"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Score is what somebody has reached with one claim.
type Score struct {
	User    int64
	KnownOn string
	Value   float64
}

// WagerScores are the advantages in the wagers that a group has seen before the result was known, each the average of the
// rounds. One against guests only gives none.
func WagerScores(tx *store.Tx, group string) (list []Score, err error) {
	bets, err := tx.ResolvedBetsIn(group)
	for len(bets) > 0 {
		n := 1
		for n < len(bets) && bets[n].ClaimID == bets[0].ClaimID {
			n++
		}
		list = append(list, scoresOfWager(bets[:n])...)
		bets = bets[n:]
	}
	return list, err
}

// scoresOfWager is for the bets of one claim.
func scoresOfWager(bets []store.ResolvedBet) (list []Score) {
	knownOn := bets[0].KnownOn
	var users []int64 // in the order of the first bet
	rounds := map[int64][]float64{}
	for len(bets) > 0 {
		var scores []int64
		for _, b := range bets {
			if b.RoundID == bets[0].RoundID {
				scores = append(scores, b.Brier)
			}
		}
		for i, advantage := range scoring.Advantages(scores) {
			user := bets[i].UserID
			if user == 0 {
				continue // deleted: only for the average of the others
			}
			if rounds[user] == nil {
				users = append(users, user)
			}
			rounds[user] = append(rounds[user], advantage)
		}
		bets = bets[len(scores):]
	}
	for _, user := range users {
		list = append(list, Score{user, knownOn, scoring.Average(rounds[user])})
	}
	return list
}

// PredictionScores are the personal ones of the logs that a group has seen before the result was known.
func PredictionScores(tx *store.Tx, group string) (list []Score, err error) {
	entries, err := tx.ResolvedEntriesIn(group)
	for _, h := range historiesFrom(entries) {
		if score, ok := h.score(); ok {
			list = append(list, Score{h.user, h.knownOn, score})
		}
	}
	return list, err
}
