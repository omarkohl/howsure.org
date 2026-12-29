-- An invitation to a group can also be a link for one person, of whom only a name is known. SQLite cannot make a column
-- optional, so the table is made again.
CREATE TABLE new_group_invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,                   -- never used again: an old page must not answer a new one
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER REFERENCES users ON DELETE CASCADE,     -- who is invited; for a link, who has joined with it
  name TEXT,                                              -- for a link: how the inviter calls the person
  token TEXT UNIQUE,                                      -- for a link
  inviter_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  declined_at INTEGER,
  mail_waits INTEGER NOT NULL DEFAULT 1,                  -- until the server has decided whether a mail goes out
  UNIQUE (group_id, user_id),
  CHECK (user_id IS NOT NULL OR token IS NOT NULL)
) STRICT;
INSERT INTO new_group_invitations (id, group_id, user_id, inviter_id, created_at, expires_at, declined_at, mail_waits)
  SELECT id, group_id, user_id, inviter_id, created_at, expires_at, declined_at, mail_waits FROM group_invitations;
DROP TABLE group_invitations;
ALTER TABLE new_group_invitations RENAME TO group_invitations;
CREATE INDEX group_invitations_user ON group_invitations (user_id);
CREATE INDEX group_invitations_inviter ON group_invitations (inviter_id);
