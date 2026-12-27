package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"time"
)

const (
	// ResultProposal is the kind of a proposal that says what happened.
	ResultProposal = "result"
	// CancelProposal is about one round, whose id is in the payload as "round".
	CancelProposal = "cancel"
	// ChangeProposal is about the text, with the new one in the payload.
	ChangeProposal = "change"
	// ShareProposal is about a group that sees the wager or not, whose id is in the payload as "group".
	ShareProposal = "share"
)

// Proposal is something that waits for the consent of the others.
type Proposal struct {
	ID         int64
	Kind       string
	ProposerID int64 // the participant; 0 if they are gone
	Payload    []byte
	Explicit   bool // silence is no consent
	CreatedAt  time.Time
	MadeAt     time.Time
	Votes      map[int64]bool // by participant: agrees or not
	// Reminded are the participants for whom there is a reminder, and since when it is done; zero: it waits.
	Reminded map[int64]time.Time
}

// AddProposal returns the id. There can be only one of a kind.
func (t *Tx) AddProposal(claim string, p Proposal) (id int64, err error) {
	err = t.one(`INSERT INTO proposals (claim_id, kind, proposer_id, payload, explicit, created_at, made_at)
		VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`,
		[]any{claim, p.Kind, p.ProposerID, string(p.Payload), p.Explicit, p.CreatedAt.Unix(), orNull(p.MadeAt)}, &id)
	return id, err
}

// DeleteProposal also deletes the votes and what waits to be sent.
func (t *Tx) DeleteProposal(id int64) error {
	return t.exec(`DELETE FROM proposals WHERE id = ?`, id)
}

func (t *Tx) Proposals(claim string) ([]Proposal, error) {
	list, err := many(t, `SELECT id, kind, ifnull(proposer_id, 0), payload, explicit, created_at, made_at
		FROM proposals WHERE claim_id = ? ORDER BY id`, []any{claim},
		func(rows *sql.Rows) (p Proposal, err error) {
			var created int64
			var made sql.NullInt64
			var payload string
			err = rows.Scan(&p.ID, &p.Kind, &p.ProposerID, &payload, &p.Explicit, &created, &made)
			p.Payload, p.CreatedAt, p.MadeAt = []byte(payload), time.Unix(created, 0), timeOrZero(made)
			return p, err
		})
	for i := range list {
		if err == nil {
			err = t.answersTo(&list[i])
		}
	}
	return list, err
}

func (t *Tx) answersTo(p *Proposal) error {
	p.Votes, p.Reminded = map[int64]bool{}, map[int64]time.Time{}
	_, votes := many(t, `SELECT participant_id, agree FROM votes WHERE proposal_id = ?`, []any{p.ID},
		func(rows *sql.Rows) (id int64, err error) {
			var agree bool
			err = rows.Scan(&id, &agree)
			p.Votes[id] = agree
			return id, err
		})
	_, reminders := many(t, `SELECT participant_id, done_at FROM proposal_mails WHERE proposal_id = ? AND is_reminder`,
		[]any{p.ID}, func(rows *sql.Rows) (id int64, err error) {
			var done sql.NullInt64
			err = rows.Scan(&id, &done)
			p.Reminded[id] = timeOrZero(done)
			return id, err
		})
	return errors.Join(votes, reminders)
}

// SetVote also replaces an earlier vote. A no to a result is noted for good.
func (t *Tx) SetVote(proposal, participant int64, agree bool) error {
	return errors.Join(
		t.exec(`INSERT INTO votes (proposal_id, participant_id, agree) VALUES (?1, ?2, ?3)
			ON CONFLICT DO UPDATE SET agree = ?3`, proposal, participant, agree),
		t.exec(`UPDATE participants SET has_disputed = 1
			WHERE id = ? AND NOT ? AND EXISTS (SELECT 1 FROM proposals WHERE id = ? AND kind = 'result')`, participant, agree, proposal))
}

// ForgetReminders is for a proposal that is disputed: when that has ended, everybody is reminded again.
func (t *Tx) ForgetReminders(proposal int64) error {
	return t.exec(`DELETE FROM proposal_mails WHERE proposal_id = ? AND is_reminder`, proposal)
}

// ForgetUserIn makes a deleted user of a participant, without a vote.
func (t *Tx) ForgetUserIn(participant int64) error {
	return errors.Join(
		t.exec(`DELETE FROM votes WHERE participant_id = ?`, participant),
		t.exec(`DELETE FROM proposal_mails WHERE participant_id = ?`, participant),
		t.exec(`DELETE FROM round_declines WHERE participant_id = ?`, participant),
		t.exec(`DELETE FROM round_mails WHERE participant_id = ?`, participant),
		t.exec(`UPDATE proposals SET proposer_id = NULL WHERE proposer_id = ?`, participant),
		t.exec(`UPDATE rounds SET proposer_id = NULL WHERE proposer_id = ?`, participant),
		t.exec(`UPDATE participants SET user_id = NULL, log_moved_to = NULL, left_at = NULL, has_disputed = 0,
			round_mail_at = NULL, result_mail_at = NULL WHERE id = ?`, participant))
}

// ClaimsWithProposals returns those in which something waits for consent.
func (t *Tx) ClaimsWithProposals() ([]string, error) {
	return many(t, `SELECT DISTINCT claim_id FROM proposals`, nil,
		func(rows *sql.Rows) (id string, err error) { return id, rows.Scan(&id) })
}

// AddProposalMail notes that a participant has to get a mail. A reminder makes a first one useless that still waits.
func (t *Tx) AddProposalMail(proposal, participant int64, isReminder bool) error {
	return errors.Join(
		t.exec(`DELETE FROM proposal_mails WHERE proposal_id = ? AND participant_id = ? AND done_at IS NULL`,
			proposal, participant),
		t.exec(`INSERT INTO proposal_mails (proposal_id, participant_id, is_reminder) VALUES (?, ?, ?)`,
			proposal, participant, isReminder))
}

// ProposalMail is a mail about a proposal that waits.
type ProposalMail struct {
	ID       int64
	Kind     string // of the proposal
	ClaimID  string
	SenderID int64  // 0 if the account is gone
	Sender   string // the username
	UserID   int64
	Email    string
	// IsReminder: the first one was not answered
	IsReminder bool
	// SilenceCounts: without an answer, the person agrees
	SilenceCounts bool
	// Wanted: the person has not voted, wants such mails and has not blocked the sender
	Wanted bool
	// LastAt is when the person got a mail about this claim before, or zero
	LastAt        time.Time
	ParticipantID int64
}

// NextProposalMail returns any one, but none of the given ones, or ErrNotFound. For the order, see
// NextInvitationMail.
func (t *Tx) NextProposalMail(without []int64) (m ProposalMail, err error) {
	not, err := json.Marshal(append([]int64{}, without...)) // not null
	if err != nil {
		return m, err
	}
	var last sql.NullInt64
	err = t.one(`SELECT proposal_mails.id, proposals.kind, proposals.claim_id, ifnull(sender.id, 0), ifnull(sender.username, ''), users.id, users.email,
			is_reminder, NOT explicit AND NOT (participants.has_disputed AND proposals.kind = 'result'),
			users.mail_result
				AND NOT EXISTS (SELECT 1 FROM votes WHERE proposal_id = proposals.id AND votes.participant_id = participants.id)
				AND NOT EXISTS (SELECT 1 FROM blocks WHERE user_id = users.id AND blocked_id = sender.id),
			participants.result_mail_at, participants.id
		FROM proposal_mails
		JOIN proposals ON proposals.id = proposal_id
		JOIN participants ON participants.id = participant_id
		JOIN users ON users.id = participants.user_id
		LEFT JOIN participants AS proposer ON proposer.id = proposer_id
		LEFT JOIN users AS sender ON sender.id = proposer.user_id
		WHERE done_at IS NULL AND proposal_mails.id NOT IN (SELECT value FROM json_each(?))
		ORDER BY random() LIMIT 1`, []any{string(not)},
		&m.ID, &m.Kind, &m.ClaimID, &m.SenderID, &m.Sender, &m.UserID, &m.Email, &m.IsReminder, &m.SilenceCounts, &m.Wanted,
		&last, &m.ParticipantID)
	m.LastAt = timeOrZero(last)
	return m, err
}

// SetResultMailAt takes zero if the mail was not sent after all.
func (t *Tx) SetResultMailAt(participant int64, at time.Time) error {
	return t.exec(`UPDATE participants SET result_mail_at = ? WHERE id = ?`, orNull(at), participant)
}

// SetProposalMailDone takes the time from which on the person knows of the proposal, or zero if the mail still waits.
func (t *Tx) SetProposalMailDone(id int64, at time.Time) error {
	return t.exec(`UPDATE proposal_mails SET done_at = ? WHERE id = ?`, orNull(at), id)
}

// TryProposalMailAgain lets a mail wait again of which nobody knows whether it has arrived, but only so many times.
func (t *Tx) TryProposalMailAgain(id int64, most int) error {
	return t.exec(`UPDATE proposal_mails SET tries = tries + 1, done_at = iif(tries + 1 < ?, NULL, done_at) WHERE id = ?`,
		most, id)
}
