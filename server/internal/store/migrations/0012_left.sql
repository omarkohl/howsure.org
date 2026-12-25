-- When somebody has left a wager: they are not asked to join new rounds, but still have a say in the old ones
ALTER TABLE participants ADD COLUMN left_at INTEGER;
