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
