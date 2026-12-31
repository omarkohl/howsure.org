package api

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/push"
)

// The keys are those of the example of RFC 8291
func device(endpoint string) string {
	return fmt.Sprintf(`{"endpoint":%q,"auth":"BTBZMqHH6r4Tts7J_aSIgg",
		"p256dh":"BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4"}`, endpoint)
}

const phone = "https://push.example/phone"

func (b *browser) turnOnPush(endpoint string) {
	b.t.Helper()
	b.send("PUT", "/api/push/subscription", device(endpoint)).want(b.t, 204, "")
}

func (b *browser) pushIsOn(endpoint string) bool {
	b.t.Helper()
	var state struct {
		PublicKey string
		IsOn      bool
	}
	res := b.send("POST", "/api/push/state", fmt.Sprintf(`{"endpoint":%q}`, endpoint))
	if err := json.Unmarshal([]byte(res.body), &state); err != nil || res.status != 200 || len(state.PublicKey) != 87 {
		b.t.Fatalf("%d %s", res.status, res.body)
	}
	return state.IsOn
}

// pushes does what the server does all the time, and returns what has gone out since the last call.
func (s *site) pushes() string {
	s.t.Helper()
	if err := s.push.SendDue(s.t.Context()); err != nil {
		s.t.Fatal(err)
	}
	all := strings.Join(s.pushed, "\n")
	s.pushed = nil
	return all
}

func TestADeviceGetsWhatItsUserIsToldAbout(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	if devi.pushIsOn(phone) {
		t.Error("on before anybody has turned it on")
	}
	devi.turnOnPush(phone)
	devi.turnOnPush(phone) // twice is once
	if !devi.pushIsOn(phone) || omar.pushIsOn(phone) {
		t.Error("not on for the one who has turned it on")
	}
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	want := phone + `: {"title":"HowSure","body":"@omar invites you to a wager","url":"` + s.url + `/notifications"}`
	if got := s.pushes(); got != want {
		t.Errorf("sent %s", got)
	}
	if got := s.pushes(); got != "" {
		t.Errorf("sent again: %s", got)
	}
}

func TestNothingIsPushedThatIsAnsweredOrOld(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	omar.newGroup("Early")
	omar.offer(omar.create(rain), roundWith("", byName("devi")))
	s.pushes() // nobody has turned it on: it is not sent later
	devi.turnOnPush(phone)
	if got := s.pushes(); got != "" {
		t.Errorf("sent what was there before: %s", got)
	}
	omar.inviteTo(omar.newGroup("Seen"), "devi")
	devi.send("POST", "/api/notifications/read", `{"upTo":1000}`).want(t, 204, "")
	if got := s.pushes(); got != "" {
		t.Errorf("sent what was seen: %s", got)
	}
	omar.inviteTo(omar.newGroup("Late"), "devi")
	s.wait(25 * time.Hour)
	if got := s.pushes(); got != "" {
		t.Errorf("sent after a day: %s", got)
	}
}

func TestPushEndsWithTheSession(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	devi.turnOnPush(phone)
	devi.send("POST", "/api/logout", "{}").want(t, 204, "")
	omar.inviteTo(omar.newGroup("Climbers"), "devi")
	if got := s.pushes(); got != "" {
		t.Errorf("sent after logout: %s", got)
	}
}

func TestTurningPushOffAndAGoneDevice(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	devi.turnOnPush(phone)
	devi.turnOnPush(phone + "2")
	omar.send("DELETE", "/api/push/subscription", `{"endpoint":"`+phone+`"}`).want(t, 204, "")
	if !devi.pushIsOn(phone) {
		t.Error("turned off by another user")
	}
	devi.send("DELETE", "/api/push/subscription", `{"endpoint":"`+phone+`"}`).want(t, 204, "")
	if devi.pushIsOn(phone) {
		t.Error("still on")
	}
	s.pushError = push.ErrGone
	omar.inviteTo(omar.newGroup("Climbers"), "devi")
	s.pushes()
	if devi.pushIsOn(phone + "2") {
		t.Error("a gone device stays")
	}
}

func TestOnlyARealSubscriptionIsTaken(t *testing.T) {
	s := newSite(t)
	devi := s.user("devi")
	for _, body := range []string{
		device("http://push.example/a"), device("https:///a"), device("https://user@push.example/a"),
		device("https://push.example/" + strings.Repeat("a", 1000)),
		`{"endpoint":"https://push.example/a","p256dh":"AAAA","auth":"BTBZMqHH6r4Tts7J_aSIgg"}`,
		strings.Replace(device(phone), "BTBZMqHH6r4Tts7J_aSIgg", "AAAA", 1),
	} {
		devi.send("PUT", "/api/push/subscription", body).wantError(t, 400, "invalid_input")
	}
}
