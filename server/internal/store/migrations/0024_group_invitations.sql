-- An invitation to a group for one account, on its start page. The link of the group is something else.
CREATE TABLE group_invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,                   -- never used again: an old page must not answer a new one
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,     -- who is invited
  inviter_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  declined_at INTEGER,
  mail_waits INTEGER NOT NULL DEFAULT 1,                  -- until the server has decided whether a mail goes out
  UNIQUE (group_id, user_id)
) STRICT;
CREATE INDEX group_invitations_user ON group_invitations (user_id);
CREATE INDEX group_invitations_inviter ON group_invitations (inviter_id);
