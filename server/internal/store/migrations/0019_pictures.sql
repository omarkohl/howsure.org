-- What a user shows instead of their initials
CREATE TABLE pictures (
  user_id INTEGER NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
  id TEXT PRIMARY KEY,  -- random, and another one for each picture: browsers keep what they have for an id
  jpeg BLOB NOT NULL
) STRICT;
