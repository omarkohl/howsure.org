-- What the user has chosen last, on any device. Null until then.
ALTER TABLE users ADD COLUMN language TEXT;
ALTER TABLE users ADD COLUMN preferred_stakes TEXT;
