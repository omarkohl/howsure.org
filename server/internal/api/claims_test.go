package api

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/claims"
)

// user returns a browser of a new user with a username.
func (s *site) user(name string) *browser {
	s.t.Helper()
	return s.userWith(name+"@example.org", name)
}

func (s *site) userWith(address, name string) *browser {
	s.t.Helper()
	b := s.browser()
	b.logIn(address)
	if res := b.send("PATCH", "/api/me", fmt.Sprintf(`{"username":%q}`, name)); res.status != 200 {
		s.t.Fatalf("username %s: %d %s", name, res.status, res.body)
	}
	return b
}

// If the answer is lost, the browser asks a second time.
func TestAClaimIsNotSavedTwice(t *testing.T) {
	s := newSite(t)
	b, other := s.user("omar"), s.user("devi")
	keyed := func(body, key string) string {
		return strings.TrimSuffix(body, "}") + fmt.Sprintf(`,"key":%q}`, key)
	}
	for path, body := range map[string]string{"/api/claims": rain, "/api/wagers": calculated} {
		a, z := "a"+path, "z"+path
		first := b.send("POST", path, keyed(body, a))
		c := first.claim(t)
		b.send("POST", path, keyed(body, a)).want(t, 200, first.body)
		// The user has changed something in the meantime, but the first one counts
		changed := strings.Replace(body, `"text":"`, `"text":"Not `, 1)
		b.send("POST", path, keyed(changed, a)).want(t, 200, first.body)

		for _, another := range []claims.View{
			b.send("POST", path, keyed(body, z)).claim(t),
			b.send("POST", path, body).claim(t),
			b.send("POST", path, body).claim(t),
			other.send("POST", path, keyed(body, a)).claim(t),
		} {
			if another.ID == c.ID {
				t.Errorf("%s: the same claim", path)
			}
			if len(another.ID) != 26 {
				t.Errorf("%s: id %s", path, another.ID)
			}
		}
		b.send("DELETE", "/api/claims/"+c.ID, "")
		b.send("POST", path, keyed(body, a)).claim(t)
	}
	if predictions, wagers := b.list("predictions", "open"), b.list("wagers", "open"); len(predictions) != 4 || len(wagers) != 4 {
		t.Errorf("%d predictions, %d wagers", len(predictions), len(wagers))
	}
}

// Whoever has an account must not learn from its key how many there are.
func TestTheKeyOfAnAccountIsRandom(t *testing.T) {
	s := newSite(t)
	keys := map[string]bool{}
	for i := range 20 {
		key := s.user(fmt.Sprintf("user%d", i)).key()
		if len(key) != 26 || strings.Trim(key, "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567") != "" || keys[key] {
			t.Errorf("key %q", key)
		}
		keys[key] = true
	}
}

// key is what the pages of this browser send as X-Account.
func (b *browser) key() string {
	b.t.Helper()
	var m me
	res := b.send("GET", "/api/me", "")
	if err := json.Unmarshal([]byte(res.body), &m); err != nil || m.Key == "" {
		b.t.Fatalf("no key: %d %s", res.status, res.body)
	}
	return m.Key
}

func (r response) claim(t *testing.T) claims.View {
	t.Helper()
	var c claims.View
	if err := json.Unmarshal([]byte(r.body), &c); err != nil || r.status != 200 {
		t.Fatalf("no claim: %d %s", r.status, r.body)
	}
	return c
}

// list returns the open or the finished ones of a list, as the browser filters them.
func (b *browser) list(kind, state string) []claims.Summary {
	b.t.Helper()
	var list claimList
	res := b.send("GET", "/api/claims?kind="+kind, "")
	if err := json.Unmarshal([]byte(res.body), &list); err != nil || res.status != 200 {
		b.t.Fatalf("no list: %d %s", res.status, res.body)
	}
	return slices.DeleteFunc(list.Claims, func(c claims.Summary) bool {
		return (c.Result != nil) != (state == "finished")
	})
}

const rain = `{"text":"It rains tomorrow","outcomes":["Yes","No"],"probabilities":[7000,3000]}`

func (b *browser) create(body string) claims.View {
	b.t.Helper()
	return b.send("POST", "/api/claims", body).claim(b.t)
}

func (r response) wantInvalid(t *testing.T, message string) {
	t.Helper()
	r.wantError(t, 400, "invalid_input")
	if !strings.Contains(r.body, message) {
		t.Errorf("%s does not say %q", r.body, message)
	}
}

func TestCreateAndReadAClaim(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	created := b.send("POST", "/api/claims", `{
		"text": " It rains\ttomorrow 🌧️ ",
		"details": "In Berlin",
		"expectedOn": "2027-02-28",
		"outcomes": ["Yes", "No", "A little"],
		"probabilities": [3334, 3333, 3333],
		"note": "Clouds"
	}`)
	c := created.claim(t)
	outcomes := fmt.Sprintf(`[{"id":%d,"label":"Yes"},{"id":%d,"label":"No"},{"id":%d,"label":"A little"}]`,
		c.Outcomes[0].ID, c.Outcomes[1].ID, c.Outcomes[2].ID)
	person, entry := c.Participants[0].ID, c.Entries[0].ID
	want := fmt.Sprintf(`{"id":%q,"version":1,"text":" It rains\ttomorrow 🌧️ ","details":"In Berlin",`+
		`"expectedOn":"2027-02-28","createdAt":1800000000,"editedAt":null,"editedMadeAt":null,"stakes":null,"outcomes":%s,`+
		`"participants":[{"id":%d,"kind":"you","name":"omar","username":"omar","leftAt":null}],`+
		`"entries":[{"id":%d,"participant":%d,"round":null,"createdAt":1800000000,"madeAt":null,"probabilities":[3334,3333,3333],`+
		`"note":"Clouds","mayDelete":false}],"rounds":[],"waiting":null,"result":null,"score":null,"settlements":[],"atRisk":0,"proposals":[],"versions":[],"logMovedTo":null,"copyOf":null,"askAgain":null,`+
		`"may":{"addEntry":true,"copy":false,"addRound":true,"addGuests":true,"edit":true,"changeText":true,"proposeChange":false,"changeOutcomes":true,"setResult":true,"proposeResult":false,"delete":true,`+
		`"answer":false,"leaveRound":false,"leave":false,"manageRound":false,"startRound":false,"shareLog":true,"shareLogAnywhere":true,"proposeShare":false,"proposeLink":true},"takesPart":true,"groups":[],"logGroups":[],"logs":[],"deletedEntries":[],"link":null}`,
		c.ID, outcomes, person, entry, person)
	created.want(t, 200, want)
	b.send("GET", "/api/claims/"+c.ID, "").want(t, 200, want)
	b.send("GET", "/api/claims?kind=predictions", "").want(t, 200, fmt.Sprintf(
		`{"claims":[{"id":%q,"text":" It rains\ttomorrow 🌧️ ","expectedOn":"2027-02-28","outcomes":%s,`+
			`"others":[],"usernames":[],"invited":[],"probabilities":[3334,3333,3333],"updatedAt":1800000000,"result":null,"stakes":null,`+
			`"payout":null,"score":null,"waiting":false,"hasBet":false,"shared":false,"left":false,"seenBy":null,"proposals":[],"bets":[]}]}`, c.ID, outcomes))
	if len(c.ID) != 26 {
		t.Errorf("id %q", c.ID)
	}
}

func TestClaimsNeedAnAccountWithAName(t *testing.T) {
	s := newSite(t)
	stranger, nameless := s.browser(), s.browser()
	nameless.logIn("bo@example.org")
	for _, request := range [][3]string{
		{"GET", "/api/claims?kind=predictions", ""},
		{"POST", "/api/claims", rain},
		{"GET", "/api/claims/x", ""},
		{"PATCH", "/api/claims/x", `{}`},
		{"DELETE", "/api/claims/x", ""},
		{"POST", "/api/claims/x/entries", `{"probabilities":[5000,5000]}`},
		{"DELETE", "/api/claims/x/entries/1", ""},
		{"POST", "/api/claims/x/rounds", bet},
		{"PUT", "/api/claims/x/result", `{"outcome":null,"knownOn":"2027-01-15"}`},
		{"DELETE", "/api/claims/x/result", ""},
		{"POST", "/api/wagers", calculated},
		{"GET", "/api/me/stats", ""},
	} {
		stranger.send(request[0], request[1], request[2]).wantError(t, 401, "not_logged_in")
		nameless.send(request[0], request[1], request[2]).wantError(t, 409, "username_missing")
	}
}

// All tabs of a browser share the session. A page that still belongs to the account from before must not
// act for the one that is logged in now.
func TestAPageOfAnotherAccountIsRefused(t *testing.T) {
	s := newSite(t)
	other, b := s.user("omar").key(), s.user("baani")
	c := b.create(rain)
	for _, request := range [][3]string{
		{"PATCH", "/api/me", `{"username":"baani"}`},
		{"POST", "/api/me/email", `{"email":"new@example.org"}`},
		{"POST", "/api/me/email/new", `{"email":"new@example.org","confirmation":"ID","code":"123456"}`},
		{"POST", "/api/me/email/confirm", `{"confirmation":"ID","code":"123456"}`},
		{"POST", "/api/me/deletion", ""},
		{"POST", "/api/me/deletion/confirm", `{"confirmation":"ID","code":"123456"}`},
		{"GET", "/api/me/stats", ""},
		{"GET", "/api/claims?kind=predictions", ""},
		{"POST", "/api/claims", rain},
		{"POST", "/api/wagers", calculated},
		{"GET", "/api/claims/" + c.ID, ""},
		{"PATCH", "/api/claims/" + c.ID, `{"text":"Mine"}`},
		{"DELETE", "/api/claims/" + c.ID, ""},
		{"POST", "/api/claims/" + c.ID + "/entries", `{"probabilities":[5000,5000]}`},
		{"POST", "/api/claims/" + c.ID + "/rounds", bet},
		{"PUT", "/api/claims/" + c.ID + "/result", `{"outcome":null,"knownOn":"2027-01-15"}`},
		{"DELETE", "/api/claims/" + c.ID + "/result", ""},
		{"POST", "/api/logout", `{}`},
		{"POST", "/api/logout", `{"all":true}`},
	} {
		b.send(request[0], request[1], request[2], "X-Account", other).wantError(t, 409, "other_account")
	}
	if list := b.list("predictions", "open"); len(list) != 1 || list[0].Text != c.Text || list[0].Result != nil {
		t.Errorf("claims %+v", list)
	}
	if list := b.list("wagers", "open"); len(list) != 0 {
		t.Errorf("wagers %+v", list)
	}
	// This is how the page finds out
	if key := b.key(); key == other {
		t.Errorf("both have the key %s", key)
	}

	b.send("GET", "/api/claims/"+c.ID, "", "X-Account", b.key()).claim(t)
	if res := b.send("POST", "/api/logout", `{}`, "X-Account", b.key()); res.status != 204 {
		t.Errorf("logout: %d %s", res.status, res.body)
	}
	// Without a session, there is nothing to protect
	if res := b.send("POST", "/api/logout", `{}`, "X-Account", other); res.status != 204 {
		t.Errorf("logout without a session: %d %s", res.status, res.body)
	}
}

func TestAPageOfAnotherNewAccountIsRefused(t *testing.T) {
	s := newSite(t)
	ann, bo := s.browser(), s.browser()
	ann.logIn("ann@example.org")
	bo.logIn("bo@example.org")
	bo.send("PATCH", "/api/me", `{"username":"ann"}`, "X-Account", ann.key()).wantError(t, 409, "other_account")
	key := bo.key()
	bo.send("PATCH", "/api/me", `{"username":"bo-1"}`, "X-Account", key).
		want(t, 200, fmt.Sprintf(`{"key":%q,"username":"bo-1","displayName":null,"email":"bo@example.org","remindResult":true,"mailInvitation":true,"mailResult":true,"language":null,"stakes":null,"amount":null,"shortcuts":false,"startsWithTable":false,"dateFormat":"auto","admin":false}`, key))
}

// Somebody else's claim must look like one that does not exist, whatever one tries.
func TestOtherPeopleSeeNothing(t *testing.T) {
	s := newSite(t)
	omar, baani := s.user("omar"), s.user("baani")
	c := omar.create(rain)
	omar.send("POST", "/api/claims/"+c.ID+"/entries", `{"probabilities":[6000,4000]}`)
	before := omar.send("GET", "/api/claims/"+c.ID, "")
	mine := baani.create(rain)

	for _, request := range [][3]string{
		{"GET", "/api/claims/%s", ""},
		{"PATCH", "/api/claims/%s", `{"text":"Mine"}`},
		{"PATCH", "/api/claims/%s", `{"text":""}`},
		{"DELETE", "/api/claims/%s", ""},
		{"POST", "/api/claims/%s/entries", `{"probabilities":[5000,5000]}`},
		{"POST", "/api/claims/%s/entries", `{"probabilities":[1]}`},
		{"DELETE", "/api/claims/%s/entries/" + fmt.Sprint(c.Entries[0].ID), ""},
		{"POST", "/api/claims/%s/rounds", bet},
		{"POST", "/api/claims/%s/rounds", `{}`},
		{"PUT", "/api/claims/%s/result", `{"outcome":null,"knownOn":"2027-01-15"}`},
		{"PUT", "/api/claims/%s/result", `{"outcome":null,"knownOn":"never"}`},
		{"DELETE", "/api/claims/%s/result", ""},
	} {
		existing := baani.send(request[0], fmt.Sprintf(request[1], c.ID), request[2])
		existing.wantError(t, 404, "not_found")
		baani.send(request[0], fmt.Sprintf(request[1], "UNKNOWN"), request[2]).want(t, 404, existing.body)
	}
	// Through the own claim to the other one's entry and outcomes
	baani.send("DELETE", fmt.Sprintf("/api/claims/%s/entries/%d", mine.ID, c.Entries[0].ID), "").
		wantError(t, 404, "not_found")
	baani.send("PATCH", "/api/claims/"+mine.ID, fmt.Sprintf(`{"outcomes":[{"id":%d,"label":"Mine"},{"id":%d,"label":"No"}]}`,
		c.Outcomes[0].ID, mine.Outcomes[1].ID)).wantInvalid(t, "Outcomes that stay")
	baani.send("PUT", "/api/claims/"+mine.ID+"/result", fmt.Sprintf(`{"outcome":%d,"knownOn":"2027-01-15"}`,
		c.Outcomes[0].ID)).wantInvalid(t, "does not belong to the claim")

	omar.send("GET", "/api/claims/"+c.ID, "").want(t, 200, before.body)
	if list := baani.list("predictions", "open"); len(list) != 1 || list[0].ID != mine.ID {
		t.Errorf("list of baani: %+v", list)
	}
}

func TestInvalidClaims(t *testing.T) {
	b := newSite(t).user("omar")
	labels := func(n int) string {
		var l []string
		for i := range n {
			l = append(l, fmt.Sprintf("%q", fmt.Sprint("Outcome ", i)))
		}
		return strings.Join(l, ",")
	}
	valid := map[string]string{
		"text":          `"It rains"`,
		"outcomes":      `["Yes","No"]`,
		"probabilities": `[7000,3000]`,
	}
	for _, tt := range []struct{ field, value, message string }{
		{"text", `""`, "The claim is empty."},
		{"text", `" \n\t "`, "The claim is empty."},
		{"text", `"` + strings.Repeat("🌧", 501) + `"`, "longer than 500"},
		{"details", `"` + strings.Repeat("ä", 5001) + `"`, "longer than 5000"},
		{"note", `"` + strings.Repeat("ä", 2001) + `"`, "longer than 2000"},
		{"expectedOn", `"31.12.2026"`, "not a date"},
		{"expectedOn", `"2026-02-30"`, "not a date"},
		{"expectedOn", `"2026-12-31T00:00:00Z"`, "not a date"},
		{"outcomes", `[]`, "2 to 8 outcomes"},
		{"outcomes", `["Yes"]`, "2 to 8 outcomes"},
		{"outcomes", `[` + labels(9) + `]`, "2 to 8 outcomes"},
		{"outcomes", `["Yes"," "]`, "has no name"},
		{"outcomes", `["Yes","Yes"]`, "same name"},
		{"outcomes", `["Yes","` + strings.Repeat("ä", 101) + `"]`, "longer than 100"},
		{"probabilities", `[]`, "Each outcome needs a number"},
		{"probabilities", `[10000]`, "Each outcome needs a number"},
		{"probabilities", `[5000,3000,2000]`, "Each outcome needs a number"},
		{"probabilities", `[7000,2999]`, "add up to 100%"},
		{"probabilities", `[7000,3001]`, "add up to 100%"},
		{"probabilities", `[10001,-1]`, "between 0% and 100%"},
		{"probabilities", `[9223372036854775807,9223372036854775807]`, "between 0% and 100%"},
	} {
		body := map[string]json.RawMessage{}
		for field, value := range valid {
			body[field] = json.RawMessage(value)
		}
		body[tt.field] = json.RawMessage(tt.value)
		text, err := json.Marshal(body)
		if err != nil {
			t.Fatal(err)
		}
		b.send("POST", "/api/claims", string(text)).wantInvalid(t, tt.message)
	}
	b.send("POST", "/api/claims", `{"text":"x","outcomes":["Yes","No"],"probabilities":[70.5,29.5]}`).
		wantError(t, 400, "invalid_request")
	if list := b.list("predictions", "open"); len(list) != 0 {
		t.Errorf("stored: %+v", list)
	}
}

// The longest texts, in the characters that need the most bytes, come back as they were.
func TestLargestClaim(t *testing.T) {
	b := newSite(t).user("omar")
	var labels []string
	for i := range 8 {
		labels = append(labels, strings.Repeat("🌧", 99)+fmt.Sprint(i))
	}
	draft := claims.Draft{
		Text:     strings.Repeat("🌧", 500),
		Details:  strings.Repeat("🌧", 5000),
		Outcomes: labels,
		Numbers: claims.Numbers{
			Probabilities: []int64{10000, 0, 0, 0, 0, 0, 0, 0},
			Note:          strings.Repeat("🌧", 2000),
		},
	}
	body, err := json.Marshal(draft)
	if err != nil {
		t.Fatal(err)
	}
	c := b.create(string(body))
	if c.Text != draft.Text || c.Details != draft.Details || c.Entries[0].Note != draft.Note ||
		c.Outcomes[7].Label != labels[7] {
		t.Error("the texts are different")
	}
}

func TestEntries(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(rain)
	path := "/api/claims/" + c.ID + "/entries"
	first := fmt.Sprintf("%s/%d", path, c.Entries[0].ID)

	b.send("DELETE", first, "").wantError(t, 409, "last_entry")
	b.send("POST", path, `{"probabilities":[7000,3001]}`).wantInvalid(t, "add up to 100%")
	b.send("POST", path, `{"probabilities":[7000,2000,1000]}`).wantInvalid(t, "Each outcome needs a number")

	// Two within a second keep their order
	s.wait(time.Hour)
	b.send("POST", path, `{"probabilities":[6000,4000],"note":"Sun"}`)
	c = b.send("POST", path, `{"probabilities":[5000,5000]}`).claim(t)
	var numbers []int64
	for _, e := range c.Entries {
		numbers = append(numbers, e.Probabilities[0])
		if !e.MayDelete {
			t.Errorf("entry %+v cannot be deleted", e)
		}
	}
	if !slices.Equal(numbers, []int64{7000, 6000, 5000}) || c.Entries[1].Note != "Sun" ||
		c.Entries[2].CreatedAt != 1_800_003_600 {
		t.Errorf("entries %+v", c.Entries)
	}
	if c.May.ChangeOutcomes {
		t.Error("the outcomes may still change")
	}
	if list := b.list("predictions", "open"); list[0].Probabilities[0] != 5000 || list[0].UpdatedAt != 1_800_003_600 {
		t.Errorf("list %+v", list)
	}

	last := c.Entries[2].ID
	b.send("DELETE", first, "").claim(t)
	c = b.send("DELETE", fmt.Sprintf("%s/%d", path, last), "").claim(t)
	if len(c.Entries) != 1 || c.Entries[0].Probabilities[0] != 6000 || c.Entries[0].MayDelete || !c.May.ChangeOutcomes {
		t.Errorf("left: %+v, %+v", c.Entries, c.May)
	}
	// An old page must not delete a new entry
	c = b.send("POST", path, `{"probabilities":[1000,9000]}`).claim(t)
	if c.Entries[1].ID == last {
		t.Error("the id of a deleted entry is used again")
	}
	for _, unknown := range []string{fmt.Sprint(last), "0", "x", "99999999999999999999"} {
		b.send("DELETE", path+"/"+unknown, "").wantError(t, 404, "not_found")
	}
}

func TestParallelDeletesLeaveOneEntry(t *testing.T) {
	b := newSite(t).user("omar")
	c := b.create(rain)
	path := "/api/claims/" + c.ID + "/entries"
	c = b.send("POST", path, `{"probabilities":[6000,4000]}`).claim(t)
	next := make(chan int64, len(c.Entries))
	for _, e := range c.Entries {
		next <- e.ID
	}
	parallel(len(c.Entries), func() { b.send("DELETE", fmt.Sprintf("%s/%d", path, <-next), "") })
	if c = b.send("GET", "/api/claims/"+c.ID, "").claim(t); len(c.Entries) != 1 {
		t.Errorf("%d entries left", len(c.Entries))
	}
}

func TestEditAClaim(t *testing.T) {
	b := newSite(t).user("omar")
	c := b.create(`{"text":"It rains","details":"Here","expectedOn":"2027-01-01","outcomes":["Yes","No"],"probabilities":[7000,3000]}`)
	path := "/api/claims/" + c.ID
	edit := func(body string) claims.View {
		t.Helper()
		return b.send("PATCH", path, body).claim(t)
	}

	c = edit(`{"text":"It snows"}`)
	if c.Text != "It snows" || c.Details != "Here" || *c.ExpectedOn != "2027-01-01" {
		t.Errorf("text: %+v", c)
	}
	c = edit(`{"details":"","expectedOn":"2027-02-01"}`)
	if c.Text != "It snows" || c.Details != "" || *c.ExpectedOn != "2027-02-01" {
		t.Errorf("details and date: %+v", c)
	}
	if c = edit(`{"expectedOn":null}`); c.ExpectedOn != nil {
		t.Errorf("no date: %+v", c)
	}
	entry := c.Entries[0]
	c = edit(fmt.Sprintf(`{"outcomes":[{"id":%d,"label":"No"},{"id":%d,"label":"Yes"}]}`, c.Outcomes[0].ID, c.Outcomes[1].ID))
	if c.Outcomes[0].Label != "No" || c.Outcomes[1].Label != "Yes" || c.Entries[0].ID != entry.ID ||
		!slices.Equal(c.Entries[0].Probabilities, []int64{7000, 3000}) {
		t.Errorf("labels: %+v", c)
	}

	b.send("PATCH", path, `{"text":" "}`).wantInvalid(t, "The claim is empty.")
	b.send("PATCH", path, `{"expectedOn":"tomorrow"}`).wantInvalid(t, "not a date")
	b.send("PATCH", path, `{"expectedOn":5}`).wantError(t, 400, "invalid_request")
	b.send("PATCH", path, `{"entry":{"probabilities":[5000,5000]}}`).wantInvalid(t, "new entry")
	b.send("PATCH", path, `{"createdAt":1}`).wantError(t, 400, "invalid_request")
}

func TestChangeTheOutcomes(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.create(`{"text":"Weather","outcomes":["Sun","Rain","Snow"],"probabilities":[5000,3000,2000],"note":"Old"}`)
	path := "/api/claims/" + c.ID
	sun, rain, snow := c.Outcomes[0].ID, c.Outcomes[1].ID, c.Outcomes[2].ID
	first := c.Entries[0].ID
	s.wait(time.Hour)

	// One goes, one is renamed, two are new
	set := fmt.Sprintf(`[{"id":%d,"label":"Sun"},{"id":%d,"label":"Snowfall"},{"label":"Fog"},{"label":"Rain"}]`, sun, snow)
	b.send("PATCH", path, `{"outcomes":`+set+`}`).wantInvalid(t, "need new numbers")
	b.send("PATCH", path, `{"text":"Lost","outcomes":`+set+`,"entry":{"probabilities":[5000,5000]}}`).
		wantInvalid(t, "Each outcome needs a number")
	c = b.send("PATCH", path, `{"outcomes":`+set+`,"entry":{"probabilities":[1000,2000,3000,4000],"note":"New"}}`).claim(t)
	var got []string
	for _, o := range c.Outcomes {
		got = append(got, o.Label)
	}
	if !slices.Equal(got, []string{"Sun", "Snowfall", "Fog", "Rain"}) || c.Outcomes[0].ID != sun || c.Outcomes[1].ID != snow {
		t.Errorf("outcomes %+v", c.Outcomes)
	}
	if c.Text != "Weather" {
		t.Error("a refused change was stored in part")
	}
	e := c.Entries[0]
	if len(c.Entries) != 1 || e.ID == first || e.CreatedAt != 1_800_003_600 || e.Note != "New" ||
		!slices.Equal(e.Probabilities, []int64{1000, 2000, 3000, 4000}) {
		t.Errorf("entries %+v", c.Entries)
	}

	for name, outcomes := range map[string]string{
		"other order":    fmt.Sprintf(`[{"id":%d,"label":"a"},{"id":%d,"label":"b"}]`, snow, sun),
		"twice":          fmt.Sprintf(`[{"id":%d,"label":"a"},{"id":%d,"label":"b"}]`, sun, sun),
		"new one first":  fmt.Sprintf(`[{"label":"a"},{"id":%d,"label":"b"}]`, sun),
		"gone already":   fmt.Sprintf(`[{"id":%d,"label":"a"},{"id":%d,"label":"b"}]`, sun, rain+1000),
		"a negative id":  fmt.Sprintf(`[{"id":%d,"label":"a"},{"id":-1,"label":"b"}]`, sun),
		"too few":        fmt.Sprintf(`[{"id":%d,"label":"a"}]`, sun),
		"none":           `[]`,
		"the same names": fmt.Sprintf(`[{"id":%d,"label":"a"},{"id":%d,"label":"a"}]`, sun, snow),
	} {
		t.Run(name, func(t *testing.T) {
			b.send("PATCH", path, `{"outcomes":`+outcomes+`,"entry":{"probabilities":[5000,5000]}}`).
				wantError(t, 400, "invalid_input")
		})
	}

	b.send("POST", path+"/entries", `{"probabilities":[1000,2000,3000,4000]}`)
	b.send("PATCH", path, fmt.Sprintf(`{"outcomes":[{"id":%d,"label":"a"},{"id":%d,"label":"b"}],"entry":{"probabilities":[5000,5000]}}`, sun, snow)).
		wantError(t, 409, "outcomes_fixed")
	var same []string
	for _, o := range c.Outcomes {
		same = append(same, fmt.Sprintf(`{"id":%d,"label":"%s!"}`, o.ID, o.Label))
	}
	c = b.send("PATCH", path, `{"outcomes":[`+strings.Join(same, ",")+`]}`).claim(t)
	if c.Outcomes[3].Label != "Rain!" || len(c.Entries) != 2 {
		t.Errorf("renamed: %+v", c)
	}
}

func TestDeleteAClaim(t *testing.T) {
	b := newSite(t).user("omar")
	c := b.create(rain)
	if res := b.send("DELETE", "/api/claims/"+c.ID, ""); res.status != 204 {
		t.Errorf("%d %s", res.status, res.body)
	}
	b.send("GET", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")
	b.send("DELETE", "/api/claims/"+c.ID, "").wantError(t, 404, "not_found")
	b.send("GET", "/api/claims?kind=predictions", "").want(t, 200, `{"claims":[]}`)
}

func TestLists(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	var ids []string
	for range 3 {
		ids = append(ids, b.create(rain).ID)
		s.wait(time.Minute)
	}
	b.send("POST", "/api/claims/"+ids[0]+"/entries", `{"probabilities":[6000,4000]}`)
	var got []string
	for _, c := range b.list("predictions", "open") {
		got = append(got, c.ID)
	}
	slices.Reverse(ids)
	if !slices.Equal(got, ids) {
		t.Errorf("got %v, want the newest first: %v", got, ids)
	}
	for _, other := range [][2]string{{"predictions", "finished"}, {"wagers", "open"}, {"wagers", "finished"}} {
		if list := b.list(other[0], other[1]); len(list) != 0 {
			t.Errorf("%v: %+v", other, list)
		}
	}
	for _, query := range []string{"", "?kind=all"} {
		b.send("GET", "/api/claims"+query, "").wantError(t, 400, "invalid_request")
	}
}
