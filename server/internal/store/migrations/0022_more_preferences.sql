-- How the user likes to use the app, on all devices
ALTER TABLE users ADD COLUMN preferred_amount INTEGER;                     -- at stake in the last wager, in hundredths
ALTER TABLE users ADD COLUMN uses_shortcuts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN starts_with_table INTEGER NOT NULL DEFAULT 0;
