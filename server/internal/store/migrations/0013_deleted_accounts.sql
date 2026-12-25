-- Friends know people by their usernames, so nobody gets that of a deleted account. Without a time and in the order of
-- the hashes, a row does not say whose it was. A name is short, so whoever has the database can find out by trying
-- whether an account with that name was deleted, but not read the names.
CREATE TABLE deleted_usernames (
  name_hash BLOB PRIMARY KEY
) STRICT, WITHOUT ROWID;

-- Mails that deleted accounts have got. They count for the limits, for a day.
CREATE TABLE forgotten_mails (
  address_hash BLOB,                                      -- as in given_invitations; null: not a mail with a code
  sent_at INTEGER NOT NULL
) STRICT;
CREATE INDEX forgotten_mails_address ON forgotten_mails (address_hash, sent_at);
