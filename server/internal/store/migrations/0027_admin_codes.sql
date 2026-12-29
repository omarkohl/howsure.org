-- An admin of the site confirms a change with a code too ('admin'). Only a new table can have another CHECK.
CREATE TABLE new_confirmations (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'email', 'delete', 'admin')),
  email TEXT NOT NULL COLLATE NOCASE,
  user_id INTEGER REFERENCES users ON DELETE CASCADE,
  token_hash BLOB UNIQUE,                       -- of the link, only to log in
  code_hash BLOB NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  used_at INTEGER
) STRICT;
INSERT INTO new_confirmations (id, purpose, email, user_id, token_hash, code_hash, attempts, created_at, used_at)
  SELECT id, purpose, email, user_id, token_hash, code_hash, attempts, created_at, used_at
  FROM confirmations ORDER BY rowid;
DROP TABLE confirmations;
ALTER TABLE new_confirmations RENAME TO confirmations;
CREATE INDEX confirmations_email ON confirmations (email, created_at);
CREATE INDEX confirmations_user ON confirmations (user_id);
