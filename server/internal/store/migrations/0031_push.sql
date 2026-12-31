-- Browsers to which the server sends, one per device. It goes with the session that has turned it on.
CREATE TABLE push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  session_hash BLOB NOT NULL REFERENCES sessions ON DELETE CASCADE,
  p256dh BLOB NOT NULL,
  auth BLOB NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX push_subscriptions_user ON push_subscriptions (user_id);
CREATE INDEX push_subscriptions_session ON push_subscriptions (session_hash);

-- With which the server signs what it sends. Browsers subscribe to its public part, so it must not change.
CREATE TABLE push_key (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  private BLOB NOT NULL
) STRICT;

-- When the notification was taken care of for the devices. Null: it waits.
ALTER TABLE notifications ADD COLUMN push_done_at INTEGER;
ALTER TABLE notifications ADD COLUMN push_sent INTEGER NOT NULL DEFAULT 0; -- it went to a device
CREATE INDEX notifications_push ON notifications (id) WHERE push_done_at IS NULL;

UPDATE notifications SET push_done_at = created_at;
