package mail

import (
	"fmt"
	"time"
)

// Language is what a mail is written in: English also if it is not known.
type Language string

const (
	German     Language = "de"
	Spanish    Language = "es"
	French     Language = "fr"
	Portuguese Language = "pt" // as in Portugal, also for who reads pt-BR
)

// Known says whether the app has the language.
func (l Language) Known() bool {
	return l == "en" || l == German || l == Spanish || l == French || l == Portuguese
}

// Of returns the text in this language.
func (l Language) Of(english, german, spanish, french, portuguese string) string {
	switch l {
	case German:
		return german
	case Spanish:
		return spanish
	case French:
		return french
	case Portuguese:
		return portuguese
	}
	return english
}

var germanMonths = [...]string{"Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September",
	"Oktober", "November", "Dezember"}
var spanishMonths = [...]string{"enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre",
	"octubre", "noviembre", "diciembre"}
var frenchMonths = [...]string{"janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre",
	"octobre", "novembre", "décembre"}

var portugueseMonths = [...]string{"janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro",
	"outubro", "novembro", "dezembro"}

// Day writes a date, such as "2 January 2026".
func (l Language) Day(t time.Time) string {
	day, month, year := t.Day(), t.Month()-1, t.Year()
	french := fmt.Sprint(day)
	if day == 1 {
		french = "1er"
	}
	return l.Of(
		t.Format("2 January 2006"),
		fmt.Sprintf("%d. %s %d", day, germanMonths[month], year),
		fmt.Sprintf("%d de %s de %d", day, spanishMonths[month], year),
		fmt.Sprintf("%s %s %d", french, frenchMonths[month], year),
		fmt.Sprintf("%d de %s de %d", day, portugueseMonths[month], year),
	)
}
