-- What a user is told about. A row is written in the transaction of what has happened. It is the notification in the
-- app, and the outbox of the mail. It goes with what it is about.
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,  -- who is told
  -- One of the four: what it is about
  proposal_id INTEGER REFERENCES proposals ON DELETE CASCADE,
  invitation_id INTEGER REFERENCES invitations ON DELETE CASCADE,
  group_invitation_id INTEGER REFERENCES group_invitations ON DELETE CASCADE,
  claim_id TEXT REFERENCES claims ON DELETE CASCADE,            -- the day has come on which a result is expected
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE, -- with a proposal: the user in its claim
  expected_on TEXT,                                             -- with a claim: that day
  is_reminder INTEGER NOT NULL DEFAULT 0,                       -- of a proposal that was not answered
  created_at INTEGER NOT NULL,
  mail_done_at INTEGER,                                         -- sent, or not wanted by the person; null: the mail waits
  mail_tries INTEGER NOT NULL DEFAULT 0,                        -- after which nobody knows whether a reminder has arrived
  CHECK ((proposal_id IS NOT NULL) + (invitation_id IS NOT NULL) + (group_invitation_id IS NOT NULL)
    + (claim_id IS NOT NULL) = 1),
  UNIQUE (proposal_id, participant_id, is_reminder),
  UNIQUE (claim_id, user_id, expected_on)
) STRICT;
CREATE INDEX notifications_user ON notifications (user_id);
CREATE INDEX notifications_participant ON notifications (participant_id);
CREATE INDEX notifications_invitation ON notifications (invitation_id);
CREATE INDEX notifications_group_invitation ON notifications (group_invitation_id);

INSERT INTO notifications (id, user_id, proposal_id, participant_id, is_reminder, created_at, mail_done_at, mail_tries)
  SELECT m.id, p.user_id, m.proposal_id, m.participant_id, m.is_reminder, proposals.created_at, m.done_at, m.tries
  FROM proposal_mails AS m
  JOIN proposals ON proposals.id = m.proposal_id
  JOIN participants AS p ON p.id = m.participant_id
  WHERE p.user_id IS NOT NULL;
INSERT INTO notifications (user_id, invitation_id, created_at, mail_done_at)
  SELECT user_id, id, created_at, iif(mail_waits, NULL, created_at)
  FROM invitations WHERE user_id IS NOT NULL AND participant_id IS NULL;
INSERT INTO notifications (user_id, group_invitation_id, created_at, mail_done_at)
  SELECT user_id, id, created_at, iif(mail_waits, NULL, created_at) FROM group_invitations WHERE user_id IS NOT NULL;
DROP TABLE proposal_mails;
ALTER TABLE invitations DROP COLUMN mail_waits;
ALTER TABLE group_invitations DROP COLUMN mail_waits;
