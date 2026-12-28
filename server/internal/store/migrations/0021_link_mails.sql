-- Mails with a link that a user has sent to an address, maybe of a stranger. They count for the limits, and the token
-- in the mail lets the owner of the address refuse all others.
CREATE TABLE link_mails (
  sender_hash BLOB,                                       -- as in sent_mails; only for a day
  address_hash BLOB NOT NULL,                             -- with no key: it must be the same after a restart
  token_hash BLOB NOT NULL UNIQUE,
  sent_at INTEGER NOT NULL
) STRICT;
CREATE INDEX link_mails_sender ON link_mails (sender_hash, sent_at);
CREATE INDEX link_mails_address ON link_mails (address_hash, sent_at);

-- Addresses that want no mails from people. A hash does not say which these are, but whoever has the database can try one.
CREATE TABLE refused_addresses (
  address_hash BLOB PRIMARY KEY
) STRICT, WITHOUT ROWID;
