-- What needs the consent of the others. It is deleted when it is accepted or withdrawn.
CREATE TABLE proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: a late vote must not count for another one
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('result', 'cancel', 'change', 'share')),
  proposer_id INTEGER REFERENCES participants ON DELETE SET NULL,
  payload TEXT NOT NULL,                        -- JSON, depends on the kind
  explicit INTEGER NOT NULL,                    -- 1: silence is no consent
  created_at INTEGER NOT NULL,
  made_at INTEGER
) STRICT;
-- An index of its own, as a later kind may need more than one
CREATE UNIQUE INDEX proposals_claim ON proposals (claim_id, kind);
CREATE INDEX proposals_proposer ON proposals (proposer_id);

CREATE TABLE votes (
  proposal_id INTEGER NOT NULL REFERENCES proposals ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  agree INTEGER NOT NULL,
  PRIMARY KEY (proposal_id, participant_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX votes_participant ON votes (participant_id);

-- Whom the server tells about a proposal, once at first and once as a reminder
CREATE TABLE proposal_mails (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proposal_id INTEGER NOT NULL REFERENCES proposals ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  is_reminder INTEGER NOT NULL,
  done_at INTEGER,                              -- sent, or not wanted by the person; null: the mail waits
  tries INTEGER NOT NULL DEFAULT 0,             -- after which nobody knows whether a reminder has arrived
  UNIQUE (proposal_id, participant_id, is_reminder)
) STRICT;
CREATE INDEX proposal_mails_participant ON proposal_mails (participant_id);

-- 1: has voted no on a result of this claim once. Their silence about any later one is no consent.
ALTER TABLE participants ADD COLUMN has_disputed INTEGER NOT NULL DEFAULT 0;

-- 0: started after the result was known, so nobody wins or loses anything in it
ALTER TABLE rounds ADD COLUMN counts INTEGER NOT NULL DEFAULT 1;

-- When a mail about a result of this claim went out last. One a day: who proposes and withdraws, or votes no and yes,
-- must not use up all mails that a person can get, as then no other wager could remind them.
ALTER TABLE participants ADD COLUMN result_mail_at INTEGER;

ALTER TABLE users ADD COLUMN mail_result INTEGER NOT NULL DEFAULT 1;

-- Which mails the link in it turns off
ALTER TABLE sent_mails ADD COLUMN kind TEXT NOT NULL DEFAULT 'invitation' CHECK (kind IN ('invitation', 'result'));
