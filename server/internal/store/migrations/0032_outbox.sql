-- Mails that are on their way. A row goes once its mail is sent, or is too old to be of use.
CREATE TABLE outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('code', 'notice', 'link')),
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  unsubscribe TEXT NOT NULL,
  confirmation_id TEXT REFERENCES confirmations ON DELETE CASCADE, -- of a code
  link_hash BLOB,                                                  -- of an invitation to an address
  user_id INTEGER REFERENCES users ON DELETE CASCADE,              -- who invites
  expires_at INTEGER NOT NULL,
  next_try_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0
) STRICT;
CREATE INDEX outbox_confirmation ON outbox (confirmation_id);
CREATE INDEX outbox_user ON outbox (user_id);
