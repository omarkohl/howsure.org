-- When the user has seen the notification in the app. Null: it is new.
ALTER TABLE notifications ADD COLUMN read_at INTEGER;

-- Whoever updates has had the mails about what is there already.
UPDATE notifications SET read_at = created_at;
