package claims

import (
	"fmt"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Lengths in Unicode code points, as in openapi.yaml.
const (
	maxText     = 500
	maxDetails  = 5000
	maxNote     = 2000
	maxLabel    = 100
	minOutcomes = 2
	maxOutcomes = 8

	certain = 10000 // 100% in hundredths
)

// InvalidError says in plain English what is wrong with the input.
type InvalidError struct{ Message string }

func (e InvalidError) Error() string { return e.Message }

func invalid(format string, args ...any) error {
	return InvalidError{fmt.Sprintf(format, args...)}
}

// checkClaim leaves the text as it is, also spaces around it: it is the seed that decides who gets
// the rest of a payout, so browser and server must have the same one.
func checkClaim(c store.Claim) error {
	switch {
	case strings.TrimSpace(c.Text) == "":
		return invalid("The claim is empty.")
	case utf8.RuneCountInString(c.Text) > maxText:
		return invalid("The claim is longer than %d characters.", maxText)
	case utf8.RuneCountInString(c.Details) > maxDetails:
		return invalid("The details are longer than %d characters.", maxDetails)
	}
	if c.ExpectedOn != "" {
		if _, err := time.Parse(time.DateOnly, c.ExpectedOn); err != nil {
			return invalid("The expected date is not a date.")
		}
	}
	return nil
}

func checkLabels(labels []string) error {
	if len(labels) < minOutcomes || len(labels) > maxOutcomes {
		return invalid("A claim has %d to %d outcomes.", minOutcomes, maxOutcomes)
	}
	seen := map[string]bool{}
	for _, label := range labels {
		switch {
		case strings.TrimSpace(label) == "":
			return invalid("An outcome has no name.")
		case utf8.RuneCountInString(label) > maxLabel:
			return invalid("The name of an outcome is longer than %d characters.", maxLabel)
		case seen[label]:
			return invalid("Two outcomes have the same name.")
		}
		seen[label] = true
	}
	return nil
}

func checkNumbers(n Numbers, outcomes int) error {
	if len(n.Probabilities) != outcomes {
		return invalid("Each outcome needs a number.")
	}
	var sum int64
	for _, p := range n.Probabilities {
		if p < 0 || p > certain {
			return invalid("Each number must be between 0%% and 100%%.")
		}
		sum += p
	}
	if sum != certain {
		return invalid("The numbers must add up to 100%%.")
	}
	if utf8.RuneCountInString(n.Note) > maxNote {
		return invalid("The note is longer than %d characters.", maxNote)
	}
	return nil
}
