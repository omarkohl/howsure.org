-- Who manages the round while it waits. Null: the account is deleted, or the round started before this column was there.
ALTER TABLE rounds ADD COLUMN proposer_id INTEGER REFERENCES participants ON DELETE SET NULL;
UPDATE rounds SET proposer_id = (
  SELECT participants.id FROM participants JOIN claims ON claims.id = participants.claim_id
  WHERE claims.id = rounds.claim_id AND user_id = owner_id
) WHERE revealed_at IS NULL;
CREATE INDEX rounds_proposer ON rounds (proposer_id);

-- Since when the time of a waiting round and of its links stands still, as a result is proposed
ALTER TABLE rounds ADD COLUMN frozen_at INTEGER;
-- Before that it does not start: after a freeze, everybody has some time to change the numbers.
ALTER TABLE rounds ADD COLUMN held_until INTEGER;

-- When a mail about a new round of this claim went out last. One a day, as with results.
ALTER TABLE participants ADD COLUMN round_mail_at INTEGER;

-- Participants of earlier rounds who do not take part in this one
CREATE TABLE round_declines (
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  PRIMARY KEY (round_id, participant_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX round_declines_participant ON round_declines (participant_id);

-- Whom the server tells about a new round: the participants of earlier ones
CREATE TABLE round_mails (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  waits INTEGER NOT NULL DEFAULT 1,             -- until the server has decided whether a mail goes out
  UNIQUE (round_id, participant_id)
) STRICT;
CREATE INDEX round_mails_participant ON round_mails (participant_id);
