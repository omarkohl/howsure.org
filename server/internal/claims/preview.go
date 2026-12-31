package claims

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strconv"
	"strings"

	"github.com/omarkohl/howsure.org/server/internal/mail"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Preview is what a chat shows of a public link: its title and its text. It is made from what the page shows to everybody,
// in the language of the owner, as nobody knows who reads it.
func (c *Claims) Preview(ctx context.Context, token string) (title, text string, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		found, err := withPublicLink(tx, token)
		if err != nil {
			return err
		}
		owner, err := tx.User(found.OwnerID)
		if err != nil && !errors.Is(err, store.ErrNotFound) { // a deleted account
			return err
		}
		title, text = found.public().preview(mail.Language(owner.Language))
		return nil
	})
	return title, text, err
}

// Longer texts are cut off in a chat too.
const (
	longestTitle   = 200
	longestPreview = 300
)

func (v PublicView) preview(l mail.Language) (title, text string) {
	parts := []string{l.Of("Prediction", "Vorhersage", "Predicción", "Prédiction",
		"Previsão")}
	if v.Stakes != nil || v.Waiting {
		parts[0] = l.Of("Wager", "Wette", "Apuesta", "Pari",
			"Aposta")
	}
	for _, p := range v.People {
		// The last one: they are in the order in which they were made
		last := -1
		for i, e := range v.Entries {
			if e.Person == p.ID {
				last = i
			}
		}
		if last < 0 {
			continue
		}
		name := l.Of("Person", "Person", "Persona", "Personne",
			"Pessoa") + " " + strconv.FormatInt(p.ID, 10)
		if p.Name != nil {
			name = *p.Name
		}
		parts = append(parts, name+": "+v.numbers(v.Entries[last].Probabilities, l))
	}
	isCancelled := slices.ContainsFunc(v.Rounds, func(r PublicRound) bool { return r.CancelledAt != nil })
	switch {
	case v.Waiting:
		parts = append(parts, l.Of("It waits for answers", "Sie wartet auf Antworten", "Espera respuestas", "En attente de réponses",
			"Espera por respostas"))
	case v.Result != nil:
		result := l.Of("no valid result", "kein gültiges Ergebnis", "sin resultado válido", "pas de résultat valable",
			"sem resultado válido")
		if v.Result.Outcome != nil {
			result = v.Outcomes[*v.Result.Outcome-1].Label
		}
		parts = append(parts, l.Of("Result", "Ergebnis", "Resultado", "Résultat",
			"Resultado")+": "+result)
	case isCancelled:
		parts = append(parts, l.Of("Cancelled", "Abgebrochen", "Cancelada", "Annulé",
			"Cancelada"))
	default:
		parts = append(parts, l.Of("Open", "Offen", "Sin resolver", "En cours",
			"Em aberto"))
	}
	return inOneLine(v.Text, longestTitle), inOneLine(strings.Join(parts, " · "), longestPreview)
}

// numbers: with two outcomes, the first one says it all.
func (v PublicView) numbers(probabilities []int64, l mail.Language) string {
	list := []string{}
	for i, p := range probabilities {
		if i == 1 && len(probabilities) == 2 {
			break
		}
		number := strconv.FormatFloat(float64(p)/100, 'f', -1, 64)
		local := strings.Replace(number, ".", ",", 1) + "\u00a0%"
		list = append(list, fmt.Sprintf("%s %s", v.Outcomes[i].Label, l.Of(number+"%", local, local, local,
			strings.Replace(number, ".", ",", 1)+"%")))
	}
	return strings.Join(list, ", ")
}

func inOneLine(text string, longest int) string {
	runes := []rune(strings.Join(strings.FieldsFunc(text, func(r rune) bool { return strings.ContainsRune(" \t\r\n", r) }), " "))
	if len(runes) > longest {
		return string(runes[:longest-1]) + "…"
	}
	return string(runes)
}
