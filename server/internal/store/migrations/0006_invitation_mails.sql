ALTER TABLE users ADD COLUMN mail_invitation INTEGER NOT NULL DEFAULT 1;

-- 1 until the server has decided whether a mail goes out, also for a link or an unknown address
ALTER TABLE invitations ADD COLUMN mail_waits INTEGER NOT NULL DEFAULT 0;

-- Invitations and renewals of the last day, for the limit. Deleting a claim gives none back, nor does deleting
-- the account: the next one with the same address has the same hash. Its key is only in the memory of the server.
CREATE TABLE given_invitations (
  address_hash BLOB NOT NULL,                             -- of whoever has given it
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX given_invitations_address ON given_invitations (address_hash, created_at);

-- Mails that one user has caused to another. They count for the limits also after an account is deleted.
CREATE TABLE sent_mails (
  sender_hash BLOB,                                       -- like address_hash; only for a day
  user_id INTEGER REFERENCES users ON DELETE SET NULL,    -- who has got it
  token_hash BLOB NOT NULL UNIQUE,                        -- of the link that turns such mails off
  sent_at INTEGER NOT NULL
) STRICT;
CREATE INDEX sent_mails_sender ON sent_mails (sender_hash, sent_at);
CREATE INDEX sent_mails_user ON sent_mails (user_id, sent_at);

CREATE TABLE blocks (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  blocked_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, blocked_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX blocks_blocked ON blocks (blocked_id);
