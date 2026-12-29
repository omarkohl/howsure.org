-- What the owner of a wager has to know, until they close it: the invitation itself is deleted with the round.
CREATE TABLE notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE, -- who has to know it
  claim_id TEXT REFERENCES claims ON DELETE CASCADE,           -- NULL: all with the guest
  kind TEXT NOT NULL,                                          -- 'declined', 'expired' or 'not_mine'
  name TEXT NOT NULL,                                          -- of whom, as in invitations.label or of the guest
  by_username INTEGER NOT NULL,                                -- as in invitations
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX notices_user ON notices (user_id);
CREATE INDEX notices_claim ON notices (claim_id);

-- The label is what somebody has typed as a username, not only a name that looks like one
ALTER TABLE invitations ADD COLUMN by_username INTEGER NOT NULL DEFAULT 0;
UPDATE invitations SET by_username = 1
  WHERE EXISTS (SELECT 1 FROM users WHERE users.id = invitations.user_id AND username = label);
-- The owner knows that it has expired
ALTER TABLE invitations ADD COLUMN is_told INTEGER NOT NULL DEFAULT 0;
