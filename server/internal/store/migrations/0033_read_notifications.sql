-- What a user has read, listed for 30 days. A copy, as a row of notifications goes with what it is about.
CREATE TABLE read_notifications (
  id INTEGER PRIMARY KEY,                                       -- of the notification
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  kind TEXT NOT NULL,
  is_reminder INTEGER NOT NULL,
  sender_id INTEGER REFERENCES users ON DELETE SET NULL,
  claim_id TEXT REFERENCES claims ON DELETE CASCADE,
  group_name TEXT,
  invitation_id INTEGER,                                        -- can be gone
  group_invitation_id INTEGER,                                  -- can be gone
  created_at INTEGER NOT NULL,
  read_at INTEGER NOT NULL
) STRICT;
CREATE INDEX read_notifications_user ON read_notifications (user_id);
CREATE INDEX read_notifications_sender ON read_notifications (sender_id);
CREATE INDEX read_notifications_claim ON read_notifications (claim_id);
CREATE INDEX read_notifications_read ON read_notifications (read_at);

-- Until now the app marked all as read when it listed them. Nobody has chosen that, so they are unread again.
UPDATE notifications SET read_at = NULL;
