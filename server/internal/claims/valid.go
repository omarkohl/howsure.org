package claims

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/omarkohl/howsure.org/server/internal/names"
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

	minPeople = 2
	maxPeople = 8
	maxMaxBet = 99_999_999_99 // up to here the calculator of the browser agrees to the cent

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

// Units have the ids of src/domain/stakes.ts. The server does not know the list: it calculates the same
// for all of them.
var stakesID = regexp.MustCompile(`^[a-z-]{1,20}$`)

// checkRound also cleans the names of the guests. username is the user's own.
func checkRound(r NewRound, outcomes int, username string) error {
	if !stakesID.MatchString(r.Stakes) {
		return invalid("The unit of the wager is not known.")
	}
	people := len(r.Guests) + len(r.Invitations)
	if !r.onlyRecorded {
		people++
	}
	if people < minPeople || people > maxPeople {
		return invalid("A wager is a bet with %d to %d people.", minPeople, maxPeople)
	}
	seen := map[string]bool{}
	for i, g := range r.Guests {
		name, err := checkGuestName(g.Name, username, seen)
		if err != nil {
			return err
		}
		r.Guests[i].Name = name
	}
	if !r.onlyRecorded {
		if err := checkBet("You", r.Own, outcomes); err != nil {
			return err
		}
	}
	for _, g := range r.Guests {
		if err := checkBet(g.Name, g.Bet, outcomes); err != nil {
			return err
		}
	}
	return nil
}

// checkGuestName returns the clean name of a new guest, and adds it to those that are taken, in lower case. username
// is the user's own.
func checkGuestName(typed, username string, taken map[string]bool) (string, error) {
	clean := names.Clean(typed)
	name := strings.ToLower(clean)
	switch {
	case name == "":
		return "", invalid("Each guest needs a name.")
	case utf8.RuneCountInString(clean) > names.MaxLength:
		return "", invalid("The name of a guest is longer than %d characters.", names.MaxLength)
	case name == "you" || name == strings.ToLower(username):
		return "", invalid("A guest cannot have the name %s, as that is you.", clean)
	case taken[name]:
		return "", invalid("Somebody else has the name %s. Nobody could tell who has to pay.", clean)
	}
	taken[name] = true
	return clean, nil
}

// checkBet says whose numbers are wrong.
func checkBet(name string, b Bet, outcomes int) error {
	err := checkNumbers(b.Numbers, outcomes)
	if err == nil && (b.MaxBet < 1 || b.MaxBet > maxMaxBet) {
		err = invalid("The amount must be between 0.01 and 99,999,999.99.")
	}
	if wrong := (InvalidError{}); errors.As(err, &wrong) {
		return invalid("%s: %s", name, wrong.Message)
	}
	return err
}
