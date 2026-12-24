-- Shown instead of the username. Several people can have the same one.
ALTER TABLE users ADD COLUMN display_name TEXT;
