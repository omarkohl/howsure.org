-- With such a link, a guest who has an account now takes over the places that somebody has made for them.
CREATE TABLE guest_links (
  token TEXT PRIMARY KEY,                                 -- not a hash: like the links of invitations and groups
  owner_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  guest_name TEXT NOT NULL,                               -- as typed; compared without case
  expires_at INTEGER NOT NULL,
  -- Who has used it. They get the same answer again, nobody else can use it
  user_id INTEGER REFERENCES users ON DELETE CASCADE
) STRICT, WITHOUT ROWID;
CREATE INDEX guest_links_owner ON guest_links (owner_id);
CREATE INDEX guest_links_user ON guest_links (user_id);
