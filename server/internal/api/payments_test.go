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

func (b *browser) received(c claims.View, payment int) response {
	b.t.Helper()
	return b.send("PUT", fmt.Sprintf("/api/claims/%s/settlements/%d/received", c.ID, c.Settlements[payment].ID), "")
}

func (b *browser) notReceived(c claims.View, payment int) response {
	b.t.Helper()
	return b.send("DELETE", fmt.Sprintf("/api/claims/%s/settlements/%d/received", c.ID, c.Settlements[payment].ID), "")
}

func (b *browser) payments() []claims.Payment {
	b.t.Helper()
	return b.openPayments().Payments
}

func (b *browser) openPayments() (list claims.OpenPayments) {
	b.t.Helper()
	res := b.send("GET", "/api/payments", "")
	if err := json.Unmarshal([]byte(res.body), &list); err != nil || res.status != 200 {
		b.t.Fatalf("%d %s", res.status, res.body)
	}
	return list
}

// paid is such as "devi omar 320 received, omar chau 5".
func paid(c claims.View) string {
	names := map[int64]string{}
	for _, p := range c.Participants {
		names[p.ID] = "?"
		if p.Name != nil {
			names[p.ID] = *p.Name
		}
	}
	var list []string
	for _, s := range c.Settlements {
		text := fmt.Sprintf("%s %s %d", names[s.From], names[s.To], s.Amount)
		if s.ReceivedAt != nil {
			text += " received"
		}
		list = append(list, text)
	}
	return strings.Join(list, ", ")
}

func wantPaid(t *testing.T, c claims.View, want string) {
	t.Helper()
	if got := paid(c); got != want {
		t.Errorf("payments %q, want %q", got, want)
	}
}

// decided is a wager in which omar has won against the others.
func (s *site) decided(omar *browser, others ...*browser) claims.View {
	s.t.Helper()
	c := s.wagerOf(omar, others...)
	return s.agree(c, 0, omar, others...)
}

// agree is for a first result or another one.
func (s *site) agree(c claims.View, outcome int, omar *browser, others ...*browser) claims.View {
	s.t.Helper()
	c = omar.propose(c, s.happened(c, outcome)).claim(s.t)
	for _, b := range others {
		b.vote(c, c.Proposals[0].ID, true).claim(s.t)
	}
	return omar.get(c)
}

func TestTheReceiverMarksAPayment(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	c := s.decided(omar, devi)
	if len(c.Settlements) != 1 || !c.Settlements[0].MayMark || devi.get(c).Settlements[0].MayMark {
		t.Fatalf("settlements %+v", c.Settlements)
	}
	amount := c.Settlements[0].Amount
	open := fmt.Sprintf("devi omar %d", amount)
	wantPaid(t, c, open)

	devi.received(c, 0).wantError(t, 403, "not_allowed")
	devi.notReceived(c, 0).wantError(t, 403, "not_allowed")
	eve.received(c, 0).wantError(t, 404, "not_found")
	wantPaid(t, omar.get(c), open)

	s.wait(time.Hour)
	now := omar.received(c, 0).claim(t)
	wantPaid(t, now, open+" received")
	if *now.Settlements[0].ReceivedAt != s.time().Unix() || now.Version == c.Version {
		t.Errorf("received %+v", now.Settlements[0])
	}
	s.wait(time.Hour)
	again := omar.received(c, 0).claim(t) // the answer was lost
	if *again.Settlements[0].ReceivedAt != *now.Settlements[0].ReceivedAt {
		t.Error("received at another time")
	}
	if again.Version != now.Version {
		t.Errorf("version %d without a change, before %d", again.Version, now.Version)
	}
	wantPaid(t, devi.get(c), open+" received")
	if export := devi.send("GET", "/api/me/export", "").body; !strings.Contains(export, `"receivedAt":"2027-`) {
		t.Errorf("export %s", export)
	}

	undone := omar.notReceived(c, 0).claim(t)
	wantPaid(t, undone, open)
	if undone.Version == now.Version {
		t.Error("the same version after a change")
	}
	again = omar.notReceived(c, 0).claim(t)
	wantPaid(t, again, open)
	if again.Version != undone.Version {
		t.Errorf("version %d without a change, before %d", again.Version, undone.Version)
	}
	c.Settlements[0].ID += 100
	omar.received(c, 0).wantError(t, 410, "payment_over")
}

func TestTheOwnerMarksForGuests(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	// Baani wins against both
	c := omar.offer(omar.create(rain), `{"stakes":"eur","own":{"probabilities":[0,10000],"maxBet":500},`+
		`"guests":[{"name":"Baani","probabilities":[10000,0],"maxBet":500}],"invitations":[`+byLink("Devi")+`]}`)
	devi.join(token(c, 0), `"probabilities":[0,10000],"maxBet":500`).claim(t)
	c = s.agree(c, 0, omar, devi)
	wantPaid(t, c, "omar Baani 250, devi Baani 250")
	devi.received(c, 1).wantError(t, 403, "not_allowed")
	omar.received(c, 0).claim(t)
	wantPaid(t, omar.received(c, 1).claim(t), "omar Baani 250 received, devi Baani 250 received")
}

func TestACorrectionCountsWhatIsReceived(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.decided(omar, devi)
	won := c.Settlements[0].Amount
	stale := omar.received(c, 0).claim(t)

	c = s.agree(c, 1, omar, devi)
	lost := *c.Rounds[0].Participants[0].Payout
	if lost >= 0 {
		t.Fatalf("omar has not lost: %d", lost)
	}
	first := fmt.Sprintf("devi omar %d received", won)
	wantPaid(t, c, fmt.Sprintf("%s, omar devi %d", first, won-lost))
	if devi.list("wagers", "finished")[0].Payout == nil || *devi.list("wagers", "finished")[0].Payout != -lost {
		t.Error("the payout is something else than what is still to pay")
	}

	// All comes back
	c = s.agree(c, -1, omar, devi)
	wantPaid(t, c, fmt.Sprintf("%s, omar devi %d", first, won))
	devi.received(c, 1).claim(t)
	c = s.agree(c, 0, omar, devi)
	wantPaid(t, c, fmt.Sprintf("%s, omar devi %d received, devi omar %d", first, won, won))

	// Not received after all: one payment instead of one in each direction
	c = s.agree(c, 1, omar, devi)
	omar.notReceived(stale, 0).claim(t)
	c = devi.notReceived(c, 1).claim(t)
	wantPaid(t, c, fmt.Sprintf("omar devi %d", -lost))
	omar.received(stale, 0).wantError(t, 410, "payment_over")
}

func TestAPaymentThatIsNotReceivedAfterAllChangesNoOther(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.decided(omar, devi, chau)
	before := c.Settlements
	omar.received(c, 0).claim(t)
	c = omar.notReceived(c, 0).claim(t)
	if fmt.Sprint(before) != fmt.Sprint(c.Settlements) {
		t.Errorf("settlements %+v, before %+v", c.Settlements, before)
	}
}

func TestCancellingARoundThatIsPaid(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.decided(omar, devi)
	won := c.Settlements[0].Amount
	c = omar.received(c, 0).claim(t)
	omar.cancel(c, 1).claim(t)
	c = omar.get(c)
	c = devi.vote(c, c.Proposals[0].ID, true).claim(t)
	wantPaid(t, c, fmt.Sprintf("devi omar %d received, omar devi %d", won, won))
}

func TestWithoutAResultOnlyWhatIsReceivedStays(t *testing.T) {
	s := newSite(t)
	omar := s.user("omar")
	c := omar.setResult(omar.offer(omar.create(rain), bet), 0)
	wantPaid(t, c, "Baani omar 320")
	c = omar.received(c, 0).claim(t)
	cleared := omar.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
	wantPaid(t, cleared, "Baani omar 320 received")
	if len(omar.payments()) != 0 {
		t.Error("an open payment without a result")
	}
	wantPaid(t, omar.setResult(c, 0), "Baani omar 320 received")
	omar.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
	wantPaid(t, omar.notReceived(c, 0).claim(t), "")
	wantPaid(t, omar.setResult(c, 1), "omar Baani 480")
}

func TestSomebodyNewSeesNoEarlierPayments(t *testing.T) {
	s := newSite(t)
	omar, eve := s.user("omar"), s.user("eve")
	c := omar.setResult(omar.offer(omar.create(rain), bet), 0)
	omar.received(c, 0).claim(t)
	c = omar.send("DELETE", "/api/claims/"+c.ID+"/result", "").claim(t)
	c = omar.nextRound(c, secondBet, "", byLink("Eve"), byLink("Bo")).claim(t)
	joined := eve.join(token(c, 0), devisBet).claim(t)
	if joined.Waiting != nil {
		wantPaid(t, joined, "")
	} else {
		t.Error("the round has started: this test checks nothing")
	}
}

func TestOpenPayments(t *testing.T) {
	s := newSite(t)
	omar, devi, eve := s.user("omar"), s.user("devi"), s.user("eve")
	omar.send("GET", "/api/payments", "").want(t, 200, `{"payments":[],"forOthers":[]}`)
	c := s.decided(omar, devi)
	amount := c.Settlements[0].Amount
	s.wait(time.Hour)
	guests := omar.setResult(omar.offer(omar.create(rain), bet), 1)
	omar.send("GET", "/api/payments", "").want(t, 200, fmt.Sprintf(
		`{"payments":[{"id":%d,"claim":%q,"text":"It rains tomorrow","stakes":"eur","toGet":false,"kind":"guest","name":"Baani","username":null,"amount":480,"mayMark":true},`+
			`{"id":%d,"claim":%q,"text":"It rains tomorrow","stakes":"eur","toGet":true,"kind":"account","name":"devi","username":"devi","amount":%d,"mayMark":true}],"forOthers":[]}`,
		guests.Settlements[0].ID, guests.ID, c.Settlements[0].ID, c.ID, amount))
	if list := devi.payments(); len(list) != 1 || list[0].ToGet || list[0].MayMark || *list[0].Name != "omar" {
		t.Errorf("payments of devi %+v", list)
	}
	if len(eve.payments()) != 0 {
		t.Error("eve sees payments")
	}
	if got := omar.tasks().Payments; got != (claims.Unpaid{ToGet: 1, ToPay: 1}) {
		t.Errorf("tasks %+v", got)
	}
	omar.received(c, 0).claim(t)
	if len(devi.payments()) != 0 || len(omar.payments()) != 1 {
		t.Error("a received payment is open")
	}
}

// between is such as "devi Baani 320". A deleted account is "?".
func between(list []claims.PaymentOfOthers) string {
	nameOf := func(p claims.Party) string {
		if p.Name == nil {
			return "?"
		}
		return *p.Name
	}
	var texts []string
	for _, p := range list {
		texts = append(texts, fmt.Sprintf("%s %s %d", nameOf(p.From), nameOf(p.To), p.Amount))
	}
	return strings.Join(texts, ", ")
}

func TestTheOwnerSeesPaymentsToGuests(t *testing.T) {
	s := newSite(t)
	omar, devi, chau, eve := s.user("omar"), s.user("devi"), s.user("chau"), s.user("eve")
	// Baani wins against all
	c := omar.offer(omar.create(rain), `{"stakes":"eur","own":{"probabilities":[0,10000],"maxBet":600},`+
		`"guests":[{"name":"Baani","probabilities":[10000,0],"maxBet":600}],"invitations":[`+byLink("Devi")+`,`+byLink("Chau")+`]}`)
	devi.join(token(c, 0), `"probabilities":[0,10000],"maxBet":600`).claim(t)
	chau.join(token(c, 1), `"probabilities":[0,10000],"maxBet":600`).claim(t)
	c = s.agree(omar.get(c), 0, omar, devi, chau)
	wantPaid(t, c, "omar Baani 200, devi Baani 200, chau Baani 200")

	all := omar.openPayments()
	if len(all.Payments) != 1 || all.Payments[0].ToGet || all.Payments[0].Kind != "guest" {
		t.Errorf("payments of omar %+v", all.Payments)
	}
	if got, want := between(all.ForOthers), "devi Baani 200, chau Baani 200"; got != want {
		t.Errorf("payments of others %q, want %q", got, want)
	}
	if p := all.ForOthers[0]; p.ID != c.Settlements[1].ID || p.Claim != c.ID || p.Text != c.Text || p.Stakes != "eur" ||
		p.From.Kind != "account" || p.To.Kind != "guest" || p.To.Username != nil {
		t.Errorf("payment of others %+v", p)
	}
	if got := omar.tasks().Payments; got != (claims.Unpaid{ToPay: 1, ForOthers: 2}) {
		t.Errorf("tasks %+v", got)
	}
	for _, b := range []*browser{devi, chau} {
		own := b.openPayments()
		if len(own.Payments) != 1 || own.Payments[0].ToGet || own.Payments[0].MayMark || len(own.ForOthers) != 0 {
			t.Errorf("payments of a payer %+v", own)
		}
		if got := b.tasks().Payments; got != (claims.Unpaid{ToPay: 1}) {
			t.Errorf("tasks of a payer %+v", got)
		}
	}
	eve.send("GET", "/api/payments", "").want(t, 200, `{"payments":[],"forOthers":[]}`)

	omar.received(c, 1).claim(t)
	if got, want := between(omar.openPayments().ForOthers), "chau Baani 200"; got != want {
		t.Errorf("payments of others %q, want %q", got, want)
	}
	if len(devi.payments()) != 0 {
		t.Error("still open for devi")
	}
}

func TestTheOwnerSeesPaymentsToADeletedAccountOnlyIfNobodyElseMayMark(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	// Devi wins against all, Baani and Chau lose
	c := omar.offer(omar.create(rain), `{"stakes":"eur","own":{"probabilities":[5000,5000],"maxBet":600},`+
		`"guests":[{"name":"Baani","probabilities":[0,10000],"maxBet":600}],"invitations":[`+byLink("Devi")+`,`+byLink("Chau")+`]}`)
	devi.join(token(c, 0), `"probabilities":[10000,0],"maxBet":600`).claim(t)
	chau.join(token(c, 1), `"probabilities":[0,10000],"maxBet":600`).claim(t)
	c = s.agree(omar.get(c), 0, omar, devi, chau)
	wantPaid(t, c, "Baani devi 350, chau devi 100, chau omar 250")
	if list := omar.openPayments().ForOthers; len(list) != 0 {
		t.Errorf("omar may not mark %+v", list)
	}
	devi.deleteAccount("devi")
	if got, want := between(omar.openPayments().ForOthers), "Baani ? 350"; got != want {
		t.Errorf("payments of others %q, want %q", got, want)
	}
	if list := chau.payments(); len(list) != 2 || !slices.ContainsFunc(list, func(p claims.Payment) bool {
		return p.Kind == "deleted" && p.MayMark
	}) {
		t.Errorf("payments of chau %+v", list)
	}
	c = omar.get(c)
	if !c.Settlements[0].MayMark {
		t.Error("omar may not mark what Baani has paid")
	}
	chau.received(c, 0).wantError(t, 403, "not_allowed")
	wantPaid(t, omar.received(c, 0).claim(t), "Baani ? 350 received, chau ? 100, chau omar 250")
}

func TestPaymentsToADeletedAccount(t *testing.T) {
	s := newSite(t)
	omar, devi := s.user("omar"), s.user("devi")
	c := s.decided(omar, devi)
	omar.deleteAccount("omar")
	list := devi.payments()
	if len(list) != 1 || list[0].Kind != "deleted" || list[0].Name != nil || !list[0].MayMark {
		t.Fatalf("payments %+v", list)
	}
	devi.received(c, 0).claim(t) // nobody else could
	if len(devi.payments()) != 0 {
		t.Error("still open")
	}
}

func TestTheOwnerMarksPaymentsToADeletedAccount(t *testing.T) {
	s := newSite(t)
	omar, devi, chau := s.user("omar"), s.user("devi"), s.user("chau")
	c := s.decided(omar, devi, chau)
	c = s.agree(c, 1, omar, devi, chau) // now omar pays both of them
	devi.deleteAccount("devi")
	c = omar.get(c)
	i := slices.IndexFunc(c.Settlements, func(s claims.Settlement) bool { return s.MayMark })
	if i < 0 {
		t.Fatalf("settlements %+v", c.Settlements)
	}
	chau.received(c, i).wantError(t, 403, "not_allowed")
	if got := omar.received(c, i).claim(t).Settlements[i]; got.ReceivedAt == nil {
		t.Errorf("settlement %+v", got)
	}
}
