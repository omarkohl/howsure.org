package mail

import (
	"fmt"
	"time"
)

// Language is what a mail is written in: German for "de", and English for everything else, also if it is not known.
type Language string

const German Language = "de"

// Known says whether the app has the language.
func (l Language) Known() bool { return l == "en" || l == German }

// Of returns the text in this language.
func (l Language) Of(english, german string) string {
	if l == German {
		return german
	}
	return english
}

var germanMonths = [...]string{"Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September",
	"Oktober", "November", "Dezember"}

// Day writes a date, such as "2 January 2026".
func (l Language) Day(t time.Time) string {
	return l.Of(t.Format("2 January 2006"), fmt.Sprintf("%d. %s %d", t.Day(), germanMonths[t.Month()-1], t.Year()))
}
