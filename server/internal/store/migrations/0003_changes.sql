-- Raised by every change. Whoever sends a change says which version they have seen.
ALTER TABLE claims ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

-- When the user made a change that had to wait for a connection, as the browser says. Null if it came at
-- once. What counts is the time at which the server got it.
ALTER TABLE entries ADD COLUMN made_at INTEGER;
ALTER TABLE claims ADD COLUMN resolved_made_at INTEGER;

-- The last change of text, details, date or outcomes
ALTER TABLE claims ADD COLUMN edited_at INTEGER;
ALTER TABLE claims ADD COLUMN edited_made_at INTEGER;

-- The keys of the changes that were made: a second request with one changes nothing
CREATE TABLE changes (
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  key TEXT NOT NULL,
  PRIMARY KEY (claim_id, key)
) STRICT, WITHOUT ROWID;
