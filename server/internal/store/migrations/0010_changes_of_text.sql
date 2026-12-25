-- The texts that a change has replaced to which all have agreed
CREATE TABLE claim_versions (
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  version INTEGER NOT NULL,                     -- that of the claim until then
  text TEXT NOT NULL,
  details TEXT NOT NULL,
  labels TEXT NOT NULL,                         -- JSON, in the order of the outcomes
  replaced_at INTEGER NOT NULL,
  PRIMARY KEY (claim_id, version)
) STRICT, WITHOUT ROWID;
