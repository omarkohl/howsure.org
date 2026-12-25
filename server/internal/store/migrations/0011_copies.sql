-- The claim in which the log of a participant goes on, after they have made a copy. Their private entries are there
-- then, and those here do not count for their score any more
ALTER TABLE participants ADD COLUMN log_moved_to TEXT REFERENCES claims ON DELETE SET NULL;
CREATE INDEX participants_log_moved_to ON participants (log_moved_to) WHERE log_moved_to IS NOT NULL;

-- For an entry that is here only because the log goes on in a copy, or has come back from one: the claim in which the
-- user has entered it (null if that is this one), and the id that it had there, which keeps the order within a second.
-- No foreign key: that claim can be deleted while its entries go on
ALTER TABLE entries ADD COLUMN entered_in TEXT;
ALTER TABLE entries ADD COLUMN entered_as INTEGER;
