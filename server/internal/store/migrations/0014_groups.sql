CREATE TABLE groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  invite_token TEXT UNIQUE,                               -- not a hash: admins see the link again. Null: there is none
  invite_expires_at INTEGER,
  CHECK ((invite_token IS NULL) = (invite_expires_at IS NULL))
) STRICT;

CREATE TABLE group_members (
  -- The order of joining, also within a second. Never used again: an old page must not remove somebody else
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  is_admin INTEGER NOT NULL DEFAULT 0,
  joined_at INTEGER NOT NULL,
  UNIQUE (group_id, user_id)
) STRICT;
CREATE INDEX group_members_user ON group_members (user_id);
