package claims

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/scoring"
	"github.com/omarkohl/howsure.org/server/internal/store"
)

// Settlement is a payment from one participant to another.
type Settlement struct {
	ID         int64  `json:"id"`
	From       int64  `json:"from"`
	To         int64  `json:"to"`
	Amount     int64  `json:"amount"`
	ReceivedAt *int64 `json:"receivedAt"` // null: not yet
	MayMark    bool   `json:"mayMark"`    // as received, or not received after all
}

// Payment is one that is still open, and that the user makes or gets.
type Payment struct {
	ID     int64  `json:"id"` // of the settlement
	Claim  string `json:"claim"`
	Text   string `json:"text"`
	Stakes string `json:"stakes"`
	ToGet  bool   `json:"toGet"` // false: to pay
	// Kind and Person are those of the other one
	Kind string `json:"kind"`
	Person
	Amount  int64 `json:"amount"`
	MayMark bool  `json:"mayMark"`
}

// Party is one side of a payment.
type Party struct {
	Kind string `json:"kind"`
	Person
}

// PaymentOfOthers is an open one that only the user can mark as received, as the owner, and neither makes nor gets.
type PaymentOfOthers struct {
	ID     int64  `json:"id"` // of the settlement
	Claim  string `json:"claim"`
	Text   string `json:"text"`
	Stakes string `json:"stakes"`
	From   Party  `json:"from"`
	To     Party  `json:"to"`
	Amount int64  `json:"amount"`
}

// OpenPayments has two lists, so that nobody takes the payments of others for their own.
type OpenPayments struct {
	Payments  []Payment         `json:"payments"`
	ForOthers []PaymentOfOthers `json:"forOthers"`
}

// Unpaid counts the open payments of a user.
type Unpaid struct {
	ToGet     int `json:"toGet"`
	ToPay     int `json:"toPay"`
	ForOthers int `json:"forOthers"`
}

// mayMark: whoever gets the money knows best. The owner speaks for guests. Nobody speaks for a deleted account, so
// whoever pays can say that it is done.
func mayMark(viewer, owner int64, from, to store.Participant) bool {
	switch {
	case to.UserID != 0:
		return viewer == to.UserID
	case to.GuestName != "":
		return viewer == owner
	}
	return viewer == from.UserID || viewer == owner
}

// onlyOwnerMarks: nobody with an account gets it, or could say that they have paid it.
func onlyOwnerMarks(from, to store.Participant) bool {
	return to.UserID == 0 && (to.GuestName != "" || from.UserID == 0)
}

func (c claim) viewOfSettlements(viewer int64) []Settlement {
	list := []Settlement{}
	if !c.seesRounds(viewer) {
		return list
	}
	for _, s := range c.settlements {
		list = append(list, Settlement{
			ID: s.ID, From: s.FromID, To: s.ToID, Amount: s.Amount, ReceivedAt: secondsOf(s.ReceivedAt),
			MayMark: mayMark(viewer, c.OwnerID, c.participantWith(s.FromID), c.participantWith(s.ToID)),
		})
	}
	return list
}

// pay says who still has to pay whom, from what all have won and lost in all rounds together and from what is received
// already. So after a correction nothing is paid twice, and too much comes back.
func (c claim) pay(tx *store.Tx) error {
	balances := make([]int64, len(c.participants))
	add := func(participant, amount int64) {
		balances[slices.IndexFunc(c.participants, func(p store.Participant) bool { return p.ID == participant })] += amount
	}
	for _, r := range c.rounds {
		for _, b := range r.Bets {
			if b.Score != nil {
				add(b.ParticipantID, b.Score.Payout)
			}
		}
	}
	for _, s := range c.settlements {
		if !s.ReceivedAt.IsZero() {
			add(s.FromID, s.Amount)
			add(s.ToID, -s.Amount)
		}
	}
	var open []store.Settlement
	if c.Result != nil { // else nobody knows yet who has to pay
		for _, s := range scoring.Settlements(balances) {
			open = append(open, store.Settlement{FromID: c.participants[s.From].ID, ToID: c.participants[s.To].ID, Amount: s.Amount})
		}
	}
	return tx.ReplaceOpenSettlements(c.ID, open)
}

// SetReceived says that a payment has arrived, or that it has not after all.
func (c *Claims) SetReceived(ctx context.Context, viewer int64, id string, settlement int64, received bool) (View, error) {
	set := func(tx *store.Tx, found claim, _ Rights) error {
		i := slices.IndexFunc(found.settlements, func(s store.Settlement) bool { return s.ID == settlement })
		if i < 0 || found.isNew(viewer) {
			return ErrPaymentOver
		}
		s := found.settlements[i]
		if !mayMark(viewer, found.OwnerID, found.participantWith(s.FromID), found.participantWith(s.ToID)) {
			return ErrNotAllowed
		}
		if received == !s.ReceivedAt.IsZero() {
			return nil
		}
		at := time.Time{}
		if received {
			at = c.now()
		}
		if err := errors.Join(tx.RaiseVersion(id), tx.SetReceived(settlement, at)); err != nil || received {
			return err
		}
		after, err := read(tx, id)
		if err != nil || after.Result != nil && after.isSimple() {
			return err
		}
		return after.pay(tx)
	}
	// A second time is no change: it must not be a conflict for somebody with an open form
	noNewVersion := func(*store.Tx, claim) error { return nil }
	return c.updateWith(ctx, viewer, id, Stamp{}, set, noNewVersion)
}

// isSimple is false if two open payments could be one. That can be so if one was received before a correction and then
// is not after all. Otherwise the payments of the others stay as they are.
func (c claim) isSimple() bool {
	type pair struct{ from, to int64 }
	pays, gets, pairs := map[int64]bool{}, map[int64]bool{}, map[pair]bool{}
	for _, s := range c.settlements {
		if !s.ReceivedAt.IsZero() {
			continue
		}
		pays[s.FromID], gets[s.ToID] = true, true
		if gets[s.FromID] || pays[s.ToID] || pairs[pair{s.FromID, s.ToID}] {
			return false
		}
		pairs[pair{s.FromID, s.ToID}] = true
	}
	return true
}

// Payments returns the open ones that a user makes, gets or has to mark for others, those of the newest results first.
func (c *Claims) Payments(ctx context.Context, user int64) (list OpenPayments, err error) {
	err = c.store.Read(ctx, func(tx *store.Tx) error {
		list, err = paymentsOf(tx, user)
		return err
	})
	return list, err
}

func paymentsOf(tx *store.Tx, user int64) (OpenPayments, error) {
	list := OpenPayments{[]Payment{}, []PaymentOfOthers{}}
	open, err := tx.OpenPaymentsOf(user)
	for _, p := range open {
		if user != p.From.UserID && user != p.To.UserID {
			if user == p.OwnerID && onlyOwnerMarks(p.From, p.To) {
				list.ForOthers = append(list.ForOthers, PaymentOfOthers{
					ID: p.ID, Claim: p.ClaimID, Text: p.Text, Stakes: p.Stakes, Amount: p.Amount,
					From: Party{kindOf(p.From, user), personOf(p.From)}, To: Party{kindOf(p.To, user), personOf(p.To)},
				})
			}
			continue
		}
		toGet := p.To.UserID == user
		other := p.To
		if toGet {
			other = p.From
		}
		list.Payments = append(list.Payments, Payment{
			ID: p.ID, Claim: p.ClaimID, Text: p.Text, Stakes: p.Stakes, ToGet: toGet, Kind: kindOf(other, user),
			Person: personOf(other), Amount: p.Amount, MayMark: mayMark(user, p.OwnerID, p.From, p.To),
		})
	}
	return list, err
}

func unpaid(open OpenPayments) (count Unpaid) {
	count.ForOthers = len(open.ForOthers)
	for _, p := range open.Payments {
		if p.ToGet {
			count.ToGet++
		} else {
			count.ToPay++
		}
	}
	return count
}

// ErrPaymentOver is for one that a correction has replaced.
var ErrPaymentOver = errors.New("this payment does not exist any more")
