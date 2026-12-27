package api

import (
	"fmt"
	"strings"
	"testing"
	"time"
)

// calculated is a wager of the calculator in which the user is the second of three.
const calculated = `{"text":" Who wins? ","details":"On Sunday","outcomes":["Ann","Bo"],"stakes":"eur","participants":[` +
	`{"name":"Baani","probabilities":[1000,9000],"maxBet":1000},` +
	`{"name":null,"probabilities":[9000,1000],"maxBet":2000},` +
	`{"name":"Chau","probabilities":[1000,9000],"maxBet":1500}]}`

func withResult(outcome int, knownOn string) string {
	return fmt.Sprintf(`%s,"result":{"outcome":%d,"knownOn":%q}}`, strings.TrimSuffix(calculated, "}"), outcome, knownOn)
}

func TestSaveAWagerOfTheCalculator(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.send("POST", "/api/wagers", calculated).claim(t)
	if c.Text != " Who wins? " || c.Details != "On Sunday" || *c.Stakes != "eur" || c.Result != nil {
		t.Errorf("claim %+v", c)
	}
	var people []string
	for i, p := range c.Participants {
		e, r := c.Entries[i], c.Rounds[0].Participants[i]
		if e.Participant != p.ID || r.Participant != p.ID || *e.Round != 1 {
			t.Errorf("entry %+v and bet %+v of %+v", e, r, p)
		}
		people = append(people, fmt.Sprint(p.Kind, " ", *p.Name, " ", e.Probabilities, " ", r.MaxBet))
	}
	want := "guest Baani [1000 9000] 1000, you omar [9000 1000] 2000, guest Chau [1000 9000] 1500"
	if got := strings.Join(people, ", "); got != want || len(c.Entries) != 3 {
		t.Errorf("got %s and %d entries, want %s", got, len(c.Entries), want)
	}
	if list := b.list("wagers", "open"); len(list) != 1 || list[0].Probabilities[0] != 9000 {
		t.Errorf("wagers %+v", list)
	}

	// Nobody can see these characters, and they would make two people of one
	invisible := strings.Replace(calculated, `"Baani"`, `" Baa\u200bni \t A. "`, 1)
	if got := *b.send("POST", "/api/wagers", invisible).claim(t).Participants[0].Name; got != "Baani A." {
		t.Errorf("name of the guest %q", got)
	}

	// Numbers that were saved in time count for the own score
	s.wait(time.Hour)
	c = b.setResult(c, 0)
	if got := money(c); got != "Baani 1.62 -400, omar 0.02 800, Chau 1.62 -400; Baani omar 400, Chau omar 400" || c.Score == nil {
		t.Errorf("%s, score %v", got, c.Score)
	}
}

// The user is at the table when two guests bet with each other.
func TestSaveAWagerOfOthers(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	alone := `{"text":"Who wins?","outcomes":["Ann","Bo"],"stakes":"eur","participants":[{"name":"Tom","probabilities":[1000,9000],"maxBet":1000}]}`
	b.send("POST", "/api/wagers", alone).wantInvalid(t, "A wager is a bet with 2 to 8 people.")
	c := b.send("POST", "/api/wagers", strings.Replace(alone, `}]}`, `},{"name":"Baani","probabilities":[9000,1000],"maxBet":500}]}`, 1)).claim(t)
	if !c.TakesPart || !c.May.SetResult || !c.May.Delete || len(c.Entries) != 2 || len(c.Rounds[0].Participants) != 2 || c.AtRisk != 0 {
		t.Errorf("claim %+v", c)
	}
	if list := b.list("wagers", "open"); len(list) != 1 || list[0].HasBet || len(list[0].Probabilities) != 0 || len(list[0].Others) != 2 {
		t.Errorf("wagers %+v", list)
	}
	s.wait(time.Hour)
	c = b.setResult(c, 0)
	if got := money(c); got != "Tom 1.62 -400, Baani 0.02 400; Tom Baani 400" || c.Score != nil {
		t.Errorf("%s, score %v", got, c.Score)
	}
	if list := b.list("wagers", "finished"); len(list) != 1 || list[0].Payout != nil || list[0].Score != nil {
		t.Errorf("finished wagers %+v", list)
	}
}

func TestSaveAWagerThatIsDecided(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	c := b.send("POST", "/api/wagers", withResult(1, "2027-01-15")).claim(t)
	if c.Result == nil || *c.Result.Outcome != c.Outcomes[1].ID || c.Result.KnownOn != "2027-01-15" {
		t.Errorf("result %+v", c.Result)
	}
	if got := money(c); got != "Baani 0.02 400, omar 1.62 -800, Chau 0.02 400; omar Baani 400, omar Chau 400" {
		t.Error(got)
	}
	if c.Score != nil {
		t.Errorf("a score of %v for numbers that came with the result", *c.Score)
	}
	if list := b.list("wagers", "finished"); len(list) != 1 || list[0].Score != nil {
		t.Errorf("finished wagers %+v", list)
	}
}

func TestWagersOfTheCalculatorThatAreRefused(t *testing.T) {
	s := newSite(t)
	b := s.user("omar")
	replaced := func(old, new string) string {
		body := strings.Replace(calculated, old, new, 1)
		if body == calculated {
			t.Fatalf("%q is not in the wager", old)
		}
		return body
	}
	for body, message := range map[string]string{
		replaced(`" Who wins? "`, `" "`): "The claim is empty.",
		replaced(`"Bo"`, `"Ann"`):        "Two outcomes have the same name.",
		replaced(`eur`, `<b>`):           "unit of the wager",
		replaced(`null`, `"Omar"`):       "A guest cannot have the name Omar",
		replaced(`"Chau"`, `null`):       "Only one of the people is you.",
		replaced(`"Chau"`, `"baani"`):    "Somebody else has the name baani",
		replaced(`1500`, `0`):            "Chau: The amount must be",
		replaced(`2000`, `0`):            "You: The amount must be",
		replaced(`[1000,9000]`, `[1,2]`): "Baani: The numbers must add up to 100%.",
		withResult(2, "2027-01-15"):      "This outcome does not belong to the claim.",
		withResult(-1, "2027-01-15"):     "This outcome does not belong to the claim.",
		withResult(0, "2027-01-17"):      "The day of the result is in the future.",
		withResult(0, "yesterday"):       "The day of the result is not a date.",
	} {
		b.send("POST", "/api/wagers", body).wantInvalid(t, message)
	}
	if list := b.list("wagers", "open"); len(list) != 0 {
		t.Errorf("saved all the same: %+v", list)
	}
}
