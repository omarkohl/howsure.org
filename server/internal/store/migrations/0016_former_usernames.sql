-- Also has the usernames that somebody has changed, as friends know people by the old one too.
ALTER TABLE deleted_usernames RENAME TO former_usernames;
