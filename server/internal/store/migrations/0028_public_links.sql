-- With such a link, anybody can read a claim. It ends when somebody else with an account comes to take part.
CREATE TABLE public_links (
  claim_id TEXT PRIMARY KEY REFERENCES claims ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,                   -- not a hash: all who take part see the link again
  notes INTEGER NOT NULL,                       -- 1: the notes can be read too
  created_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

-- A public link needs the consent of all too ('link'). Only a new table can have another CHECK.
CREATE TABLE new_proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: a late vote must not count for another one
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('result', 'cancel', 'change', 'share', 'link')),
  proposer_id INTEGER REFERENCES participants ON DELETE SET NULL,
  payload TEXT NOT NULL,                        -- JSON, depends on the kind
  explicit INTEGER NOT NULL,                    -- 1: silence is no consent
  created_at INTEGER NOT NULL,
  made_at INTEGER
) STRICT;
INSERT INTO new_proposals (id, claim_id, kind, proposer_id, payload, explicit, created_at, made_at)
  SELECT id, claim_id, kind, proposer_id, payload, explicit, created_at, made_at FROM proposals;
-- Also the ids of those that are over stay used
DELETE FROM sqlite_sequence WHERE name = 'new_proposals';
INSERT INTO sqlite_sequence (name, seq) SELECT 'new_proposals', seq FROM sqlite_sequence WHERE name = 'proposals';
DROP TABLE proposals;
ALTER TABLE new_proposals RENAME TO proposals;
CREATE UNIQUE INDEX proposals_claim ON proposals (claim_id, kind); -- one of each kind at a time
CREATE INDEX proposals_proposer ON proposals (proposer_id);
