CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,                     -- random; what the browser knows the account by
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username TEXT UNIQUE COLLATE NOCASE,          -- null until chosen after the first login
  remind_result INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  token_hash BLOB PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  last_seen_at INTEGER NOT NULL
) STRICT;

-- One mail with a code: to log in, to change the address, to delete the account
CREATE TABLE confirmations (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'email', 'delete')),
  email TEXT NOT NULL COLLATE NOCASE,
  user_id INTEGER REFERENCES users ON DELETE CASCADE,
  token_hash BLOB UNIQUE,                       -- of the link, only to log in
  code_hash BLOB NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  used_at INTEGER
) STRICT;

CREATE TABLE claims (
  id TEXT PRIMARY KEY,
  owner_id INTEGER REFERENCES users ON DELETE SET NULL,
  text TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  stakes TEXT,                                  -- id of the stakes catalog; null without a round
  expected_on TEXT,                             -- YYYY-MM-DD
  reminded_at INTEGER,
  created_at INTEGER NOT NULL,
  result TEXT CHECK (result IN ('outcome', 'invalid')),
  result_outcome_id INTEGER REFERENCES outcomes,
  known_on TEXT,                                -- the day the user picked, YYYY-MM-DD
  known_at INTEGER,
  resolved_at INTEGER,
  CHECK ((result IS 'outcome') = (result_outcome_id IS NOT NULL)),
  CHECK ((result IS NULL) = (known_at IS NULL) AND (result IS NULL) = (known_on IS NULL)
    AND (result IS NULL) = (resolved_at IS NULL))
) STRICT;

CREATE TABLE outcomes (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  UNIQUE (claim_id, position)
) STRICT;

-- user_id: has an account. guest_name: a guest. Neither: a deleted user.
CREATE TABLE participants (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  user_id INTEGER REFERENCES users ON DELETE SET NULL,
  guest_name TEXT,
  UNIQUE (claim_id, user_id),
  CHECK (user_id IS NULL OR guest_name IS NULL)
) STRICT;

CREATE TABLE rounds (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  number INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  revealed_at INTEGER,
  cancelled_at INTEGER,
  UNIQUE (claim_id, number)
) STRICT;

CREATE TABLE round_participants (
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  max_bet INTEGER NOT NULL CHECK (max_bet >= 0),
  brier INTEGER,                                -- both set when the result is stored
  payout INTEGER,
  PRIMARY KEY (round_id, participant_id)
) STRICT, WITHOUT ROWID;

-- The log. Entries with a round are the numbers of that round.
CREATE TABLE entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: an old page must not delete a new entry
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  round_id INTEGER REFERENCES rounds ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  UNIQUE (round_id, participant_id)
) STRICT;

CREATE TABLE entry_values (
  entry_id INTEGER NOT NULL REFERENCES entries ON DELETE CASCADE,
  outcome_id INTEGER NOT NULL REFERENCES outcomes ON DELETE CASCADE,
  probability INTEGER NOT NULL CHECK (probability BETWEEN 0 AND 10000),
  PRIMARY KEY (entry_id, outcome_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE settlements (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  from_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  to_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  received_at INTEGER                           -- release 2
) STRICT;

CREATE INDEX claims_owner ON claims (owner_id);
CREATE INDEX participants_user ON participants (user_id);
CREATE INDEX entries_participant ON entries (participant_id, created_at);
CREATE INDEX confirmations_email ON confirmations (email, created_at);
CREATE INDEX settlements_claim ON settlements (claim_id);
-- Only for the foreign keys: without them, deleting a row reads the whole table that refers to it
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX confirmations_user ON confirmations (user_id);
CREATE INDEX claims_result_outcome ON claims (result_outcome_id);
CREATE INDEX round_participants_participant ON round_participants (participant_id);
CREATE INDEX entry_values_outcome ON entry_values (outcome_id);
CREATE INDEX settlements_from ON settlements (from_participant_id);
CREATE INDEX settlements_to ON settlements (to_participant_id);
