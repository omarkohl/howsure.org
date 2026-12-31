package api

import (
	"errors"
	"strings"
	"testing"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

func (s *site) wantPreview(t *testing.T, c claims.View, title, text string) {
	t.Helper()
	gotTitle, gotText, err := claims.New(s.store, s.time).Preview(t.Context(), c.Link.Token)
	if err != nil || gotTitle != title || gotText != text {
		t.Errorf("got %q and %q (%v), want %q and %q", gotTitle, gotText, err, title, text)
	}
}

func TestThePreviewOfAPublicPrediction(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.create(strings.NewReplacer("It rains tomorrow", `It rains\n tomorrow`, "3000]", `3000],"note":"My knee"`).Replace(rain))
	c = omar.propose(c, askWithNotes).claim(t)
	s.wantPreview(t, c, "It rains tomorrow", "Prediction · Person 1: Yes 70% · Open") // never the username, nor a note
	omar.displayName("Omar K.")
	omar.say(c, 8123).claim(t)
	s.wantPreview(t, c, "It rains tomorrow", "Prediction · Omar K.: Yes 81.23% · Open")
	omar.setResult(c, 1)
	s.wantPreview(t, c, "It rains tomorrow", "Prediction · Omar K.: Yes 81.23% · Result: No")
	omar.send("PATCH", "/api/me", `{"language":"de"}`)
	s.wantPreview(t, c, "It rains tomorrow", "Vorhersage · Omar K.: Yes 81,23\u00a0% · Ergebnis: No")

	omar.send("DELETE", linkPath(c), "").claim(t)
	if _, _, err := claims.New(s.store, s.time).Preview(t.Context(), c.Link.Token); !errors.Is(err, claims.ErrPublicLinkOver) {
		t.Errorf("after the end: %v", err)
	}
}

func TestThePreviewOfAPublicWager(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.offer(omar.create(rain), bet)
	omar.say(c, 1111).claim(t) // only for Omar
	c = omar.propose(c, askLink).claim(t)
	s.wantPreview(t, c, "It rains tomorrow", "Wager · Person 1: Yes 80% · Baani: Yes 40% · Open")
}

func TestThePreviewIsShort(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	labels := []string{}
	for i := range 5 {
		labels = append(labels, `"`+strings.Repeat("ä", 60)+string(rune('a'+i))+`"`)
	}
	c := omar.create(`{"text":"` + strings.Repeat("ö", 250) + `","outcomes":[` + strings.Join(labels, ",") +
		`],"probabilities":[2000,2000,2000,2000,2000]}`)
	c = omar.propose(c, askLink).claim(t)
	title, text, err := claims.New(s.store, s.time).Preview(t.Context(), c.Link.Token)
	if err != nil || len([]rune(title)) != 200 || len([]rune(text)) != 300 || !strings.HasSuffix(text, "…") {
		t.Errorf("%q, %q, %v", title, text, err)
	}
}
