CREATE TABLE shares (
  id INTEGER PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE, -- whose log; null: the wager
  created_at INTEGER NOT NULL
) STRICT;
CREATE UNIQUE INDEX shares_once ON shares (group_id, claim_id, ifnull(participant_id, 0));
CREATE INDEX shares_claim ON shares (claim_id);
CREATE INDEX shares_participant ON shares (participant_id);

-- What a group sees of an entry that was deleted from a shared log. Not a mark in "entries": whoever reads those must not
-- have to remember that some are gone
CREATE TABLE deleted_entries (
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  created_at INTEGER NOT NULL,                            -- both of the entry
  made_at INTEGER,
  deleted_at INTEGER NOT NULL
) STRICT;
CREATE INDEX deleted_entries_participant ON deleted_entries (participant_id);

-- What a group sees of a log that was withdrawn
CREATE TABLE withdrawals (
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  shared_at INTEGER NOT NULL,
  withdrawn_at INTEGER NOT NULL
) STRICT;
CREATE INDEX withdrawals_group ON withdrawals (group_id);
CREATE INDEX withdrawals_user ON withdrawals (user_id);
