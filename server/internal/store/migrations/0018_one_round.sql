-- A wager has one round only. Whoever wants to bet again copies it. This fails if there are wagers with more, from an
-- earlier state of the development: then delete the database.
CREATE UNIQUE INDEX rounds_claim ON rounds (claim_id);
DROP INDEX rounds_waiting;

DROP TABLE round_declines;
DROP TABLE round_mails;
DROP INDEX rounds_proposer;
ALTER TABLE rounds DROP COLUMN proposer_id;
ALTER TABLE rounds DROP COLUMN frozen_at;
ALTER TABLE rounds DROP COLUMN held_until;
ALTER TABLE participants DROP COLUMN round_mail_at;
