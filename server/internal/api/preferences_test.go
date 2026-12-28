package api

import (
	"strings"
	"testing"
)

func TestTheProfileKeepsLanguageAndStakes(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	if res := b.send("PATCH", "/api/me", `{"language":"de","stakes":"chf"}`); res.status != 200 ||
		!strings.Contains(res.body, `"language":"de","stakes":"chf"`) {
		t.Fatal(res.status, res.body)
	}
	if got := b.send("GET", "/api/me", "").body; !strings.Contains(got, `"language":"de","stakes":"chf"`) {
		t.Error(got)
	}
	b.send("PATCH", "/api/me", `{"language":"xx"}`).wantError(t, 400, "invalid_input")
	b.send("PATCH", "/api/me", `{"stakes":"No unit!"}`).wantError(t, 400, "invalid_input")
}
