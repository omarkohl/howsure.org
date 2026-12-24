-- A round without revealed_at waits for people. One at a time.
CREATE UNIQUE INDEX rounds_waiting ON rounds (claim_id) WHERE revealed_at IS NULL;

-- A place in a waiting round for one new person
CREATE TABLE invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: an old page must not withdraw a new one
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  label TEXT NOT NULL,                          -- what the inviter sees; never an email address
  token TEXT NOT NULL UNIQUE,                   -- not only a hash: the inviter can copy the link again
  inviter_id INTEGER REFERENCES users ON DELETE SET NULL,  -- who has made or renewed it last
  user_id INTEGER REFERENCES users ON DELETE SET NULL,  -- if the name or address has an account
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  declined_at INTEGER,
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE  -- set on joining
) STRICT;

CREATE INDEX invitations_round ON invitations (round_id);
CREATE INDEX invitations_inviter ON invitations (inviter_id);
CREATE INDEX invitations_user ON invitations (user_id);
CREATE INDEX invitations_participant ON invitations (participant_id);

-- Counts the changes that only this person sees, such as private numbers. For them, the version of the
-- claim is the sum of both.
ALTER TABLE participants ADD COLUMN version INTEGER NOT NULL DEFAULT 0;
