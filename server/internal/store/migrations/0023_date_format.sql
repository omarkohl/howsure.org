-- How the user likes to read and write days, on all devices. "auto": as the language and the browser do
ALTER TABLE users ADD COLUMN date_format TEXT NOT NULL DEFAULT 'auto';
