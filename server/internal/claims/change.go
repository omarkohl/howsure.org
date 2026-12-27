package claims

import (
	"encoding/json"
	"slices"
	"time"

	"github.com/omarkohl/howsure.org/server/internal/store"
)

// NewText is what somebody proposes: everything that is part of the bet, not only what changes. It is stored like this
// too.
type NewText struct {
	Text    string `json:"text"`
	Details string `json:"details"`
	// Outcomes are the present ones, perhaps with other names.
	Outcomes []store.Outcome `json:"outcomes"`
}

// OldText was replaced by a change to which all have agreed.
type OldText struct {
	Text       string   `json:"text"`
	Details    string   `json:"details"`
	Labels     []string `json:"outcomes"`
	ReplacedAt int64    `json:"replacedAt"`
}

func (c claim) viewOfVersions(viewer int64) []OldText {
	list := []OldText{}
	for _, v := range c.seenVersions(viewer) {
		list = append(list, OldText{v.Text, v.Details, v.Labels, v.ReplacedAt.Unix()})
	}
	return list
}

func labelsOf(outcomes []store.Outcome) (labels []string) {
	for _, o := range outcomes {
		labels = append(labels, o.Label)
	}
	return labels
}

// accounts are all who can speak for themselves, also whoever only waits to join with a new round: they have a bet on
// the present text.
func (c claim) accounts() []store.Participant {
	return slices.DeleteFunc(slices.Clone(c.participants), func(p store.Participant) bool { return p.UserID == 0 })
}

// whyNoChange says why nobody can propose another text now, or nil.
func (c claim) whyNoChange(viewer int64) error {
	if !c.hasOthers() {
		return invalid("You can change the text without asking anybody.")
	}
	return c.whyNoQuestion(viewer)
}

// whyNoQuestion says what the others have to decide first, or nil. People agree to what happened with the text that they
// have read, and to what follows from all rounds together.
func (c claim) whyNoQuestion(viewer int64) error {
	switch {
	case c.isFrozen():
		return ErrProposed
	case c.proposal(store.CancelProposal) != nil && c.isNew(viewer):
		return ErrConflict // they see nothing of the earlier rounds
	case c.proposal(store.CancelProposal) != nil:
		return ErrCancelProposed
	case c.proposal(store.ChangeProposal) != nil:
		return ErrChangeProposed
	case c.proposal(store.ShareProposal) != nil:
		return ErrShareProposed
	}
	return nil
}

// proposeChange is also possible after the result: what people have won and lost stays as it is.
func (c *Claims) proposeChange(tx *store.Tx, viewer int64, found claim, n NewProposal) error {
	if n.Change == nil {
		return invalid("It is not known what you propose.")
	}
	if n.Version == nil {
		return invalid("It is not known what you have seen.")
	}
	if err := found.whyNoChange(viewer); err != nil {
		return err
	}
	before := found.terms()
	if !slices.EqualFunc(found.outcomes, n.Change.Outcomes, func(a, b store.Outcome) bool { return a.ID == b.ID }) {
		return invalid("The outcomes stay the same, only their names can change.")
	}
	after := found
	after.Text, after.Details, after.outcomes = n.Change.Text, n.Change.Details, n.Change.Outcomes
	if err := checkClaim(after.Claim); err != nil {
		return err
	}
	if err := checkLabels(labelsOf(after.outcomes)); err != nil {
		return err
	}
	if after.terms() == before {
		return invalid("This is the text already.")
	}
	return c.ask(tx, viewer, found, n, n.Change, false)
}

// changeText leaves the results of all rounds alone, although the text decides who gets the rest of a payout.
func (c *Claims) changeText(tx *store.Tx, found claim, p store.Proposal) error {
	change, err := changeOf(p)
	if err != nil {
		return err
	}
	now := c.now()
	if err := tx.AddVersion(found.ID, store.Version{
		Number: found.Version, Text: found.Text, Details: found.Details, Labels: labelsOf(found.outcomes), ReplacedAt: now,
	}); err != nil {
		return err
	}
	changed := found.Claim
	changed.Text, changed.Details = change.Text, change.Details
	changed.EditedAt, changed.EditedMadeAt = now, time.Time{}
	if err := tx.UpdateClaim(changed); err != nil {
		return err
	}
	for i, o := range change.Outcomes {
		if err := tx.UpdateOutcome(o.ID, i, o.Label); err != nil {
			return err
		}
	}
	return nil
}

func changeOf(p store.Proposal) (n NewText, err error) {
	return n, json.Unmarshal(p.Payload, &n)
}
