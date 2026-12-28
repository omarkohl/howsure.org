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
	const usage = `"amount":750,"shortcuts":true,"startsWithTable":true,"dateFormat":"DD.MM.YYYY"`
	b.send("PATCH", "/api/me", "{"+usage+"}")
	if got := b.send("GET", "/api/me", "").body; !strings.Contains(got, usage) {
		t.Errorf("how the app is used: %s", got)
	}
	b.send("PATCH", "/api/me", `{"dateFormat":"MM.DD"}`).wantError(t, 400, "invalid_input")
	b.send("PATCH", "/api/me", `{"amount":0}`).wantError(t, 400, "invalid_input")
	b.send("PATCH", "/api/me", `{"stakes":"No unit!"}`).wantError(t, 400, "invalid_input")
}
