-- With AUTOINCREMENT, no id is used again: whoever marks a payment that a correction has replaced must not mark another one.
CREATE TABLE new_settlements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  from_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  to_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  received_at INTEGER                           -- null: not yet. Such rows are replaced when the result changes
) STRICT;
INSERT INTO new_settlements SELECT id, claim_id, from_participant_id, to_participant_id, amount, received_at FROM settlements;
DROP TABLE settlements;
ALTER TABLE new_settlements RENAME TO settlements;
CREATE INDEX settlements_claim ON settlements (claim_id);
CREATE INDEX settlements_from ON settlements (from_participant_id);
CREATE INDEX settlements_to ON settlements (to_participant_id);
