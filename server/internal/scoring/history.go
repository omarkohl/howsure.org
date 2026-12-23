package scoring

// Entry is what a person thought from one second on, until their next entry.
type Entry struct {
	From          int64
	Probabilities []int64
}

// shares returns the part of the time until the result was known in which each entry was valid. The
// entries are in the order of time. ok is false if none was valid.
func shares(entries []Entry, known int64) (parts []float64, ok bool) {
	if len(entries) == 0 || entries[0].From >= known {
		return nil, false
	}
	total := float64(known - entries[0].From)
	for i, e := range entries {
		until := known
		if i+1 < len(entries) {
			until = min(known, entries[i+1].From)
		}
		parts = append(parts, float64(max(0, until-e.From))/total)
	}
	return parts, true
}

// TimeWeightedBrier returns the average Brier score (0 to 2), in which each entry counts for as long as
// it was valid. ok is false if there was no entry before the result was known.
func TimeWeightedBrier(entries []Entry, outcome int, known int64) (score float64, ok bool) {
	parts, ok := shares(entries, known)
	for i, part := range parts {
		score += part * float64(Brier(entries[i].Probabilities, outcome)) / (percent100 * percent100)
	}
	return score, ok
}

// BlindGuess returns the score of somebody who gives all outcomes the same probability.
func BlindGuess(outcomes int) float64 { return 1 - 1/float64(outcomes) }

// Group collects the probabilities within ten percentage points. Said / Weight is what the person said
// on average, Happened / Weight how often it was true.
type Group struct {
	Claims                 int // different ones, as many outcomes of one claim still say little
	Weight, Said, Happened float64
}

// Calibration has a group for 0-10%, 10-20% and so on.
type Calibration [10]Group

// Add counts the entries for one claim, together with a weight of 1 for each outcome that counts.
func (c *Calibration) Add(entries []Entry, outcome int, known int64) {
	parts, _ := shares(entries, known)
	var used [len(c)]bool
	for i, part := range parts {
		if part == 0 {
			continue
		}
		for o, p := range entries[i].Probabilities {
			if !counts(entries[i].Probabilities, o) {
				continue
			}
			g := min(p/1000, 9)
			group := &c[g]
			if !used[g] {
				used[g] = true
				group.Claims++
			}
			group.Weight += part
			group.Said += part * float64(p) / percent100
			if o == outcome {
				group.Happened += part
			}
		}
	}
}

// counts leaves out the less likely one of two outcomes, as it is only the mirror image.
func counts(probabilities []int64, outcome int) bool {
	if len(probabilities) != 2 {
		return true
	}
	return (outcome == 0) == (probabilities[0] >= probabilities[1])
}
