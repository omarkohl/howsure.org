-- One mail that the day of an expected result has come. A row without a claim still counts for the
-- limits, and its link still works.
CREATE TABLE reminders (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  claim_id TEXT REFERENCES claims ON DELETE SET NULL,
  expected_on TEXT NOT NULL,                    -- YYYY-MM-DD
  token_hash BLOB NOT NULL UNIQUE,              -- of the link that turns reminders off
  sent_at INTEGER NOT NULL,
  UNIQUE (claim_id, user_id, expected_on)
) STRICT;

CREATE INDEX reminders_user ON reminders (user_id, sent_at);

ALTER TABLE claims DROP COLUMN reminded_at;
