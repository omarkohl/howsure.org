# HowSure Accounts: Specification

How [ACCOUNTS-REQUIREMENTS.md](ACCOUNTS-REQUIREMENTS.md) works. The requirements win on intent;
this document fixes the values they left open. The first part is release 1 (accounts, personal
predictions, wagers with guests) and what all releases share. [Release 2](#release-2-shared-wagers)
adds wagers between people with an account, and [release 3](#release-3-groups-and-rankings) groups, sharing and rankings.
All three are built.

## Layout

- `server/`: Go module. `main.go`, `config.go` (config, start), `internal/store` (SQLite,
  migrations), `internal/web` (the built app), `internal/auth`, `internal/claims` (rules for claims;
  `rightsOf` alone decides who sees one and may do what, `maySee` whose numbers), `internal/groups` (rules for groups), `internal/api`, `internal/scoring`,
  `internal/names` (what a name may be), `internal/mail`, `internal/reminders` (when each mail goes out). `jobs.go` runs
  what is done every hour, `commands.go` has the commands `health`, `test-mail`, `change-address` and
  `version`.
- `server/openapi.yaml` describes the API; the TypeScript types are generated from it.
- `shared/scoring-cases.json`: test cases that both Vitest and `go test` run.
- `src/account/`: the screens and API client of the account area.

### Two builds of the app

`VITE_ACCOUNTS=true` turns the account features on; only the Docker image sets it. Without it, the
app shows no login, never calls `/api/` and keeps its present privacy text. So
anybody can still run a static site; howsure.org was one on GitHub Pages until 1.1.

Dependencies of the server: `modernc.org/sqlite` only (no C compiler; tried with WAL and
foreign keys). Routing, cross-origin protection (`http.CrossOriginProtection`) and SMTP come
from the standard library.

### Configuration

| Variable                   | Meaning                                            | Default      |
| -------------------------- | -------------------------------------------------- | ------------ |
| `HOWSURE_ADDR`             | Listen address                                     | `:8080`      |
| `HOWSURE_APP_DIR`          | Folder of the built app; without one, only `/api/` | `/app`       |
| `HOWSURE_BASE_URL`         | Public origin, used in mails and in the app's page | required     |
| `HOWSURE_DB`               | Database file                                      | `/data/db`   |
| `HOWSURE_SMTP_HOST`        | Mail server                                        | -            |
| `HOWSURE_SMTP_PORT`        | Its port                                           | 587, 465, 25 |
| `HOWSURE_SMTP_SECURITY`    | `starttls`, `tls` or `none`                        | `starttls`   |
| `HOWSURE_SMTP_USER`        | Login name, not with `none`                        | none         |
| `HOWSURE_SMTP_PASSWORD`    | Required with a user                               | none         |
| `HOWSURE_MAIL_DIR`         | Writes mails to files instead; to try things out   | -            |
| `HOWSURE_MAIL_FROM`        | Sender                                             | required     |
| `HOWSURE_PROXY_HEADER`     | Header with the client address, set by the proxy   | none: ignore |
| `HOWSURE_GOATCOUNTER_SITE` | Name of the site at GoatCounter, to count visits   | none         |

The log warns if the server has a public address without HTTPS or without `HOWSURE_PROXY_HEADER`.

The server refuses to start without exactly one of the two mail targets, `HOWSURE_SMTP_HOST` and
`HOWSURE_MAIL_DIR`. If a server does not offer STARTTLS, no mail is sent: only `none` allows that, for a relay on the
same machine or in its network. It never encrypts, as such relays often have a certificate that nobody knows. It
allows no login, which others could read. The port depends on the security: 587, 465 or 25. Up to 1.0 there was one
`HOWSURE_SMTP_URL` instead; the server refuses to start with it and names the new settings.

### Serving the app

- Addresses without a file extension get `index.html`, as deep links need it (`/wager` gets `wager.html` and `/public` gets `public.html`, the same app with another preview for links); missing files get 404.
- `index.html`, the manifest and the service worker are sent with `no-cache`, the hashed assets as
  immutable. If not, installed apps would miss updates.
- A Content-Security-Policy allows the app itself, Google Fonts and, if the server counts visits, the
  analytics: the server finds their address in `index.html` at the start, and allows the hash of each inline script.
- The build does not know the domain. The server writes it into the meta tags of `index.html` at the start.
- `Referrer-Policy: no-referrer`, as the analytics report the referrer, and an address can hold the
  id of a claim.
- HTTPS and compression are up to the reverse proxy.

## Data model

Times are Unix seconds (UTC). Probabilities and money are whole hundredths. Brier scores are
whole 1/10^8, which is exact.

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,                     -- random; what the browser knows the account by
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username TEXT UNIQUE COLLATE NOCASE,          -- null until chosen after the first login
  display_name TEXT,                            -- shown instead of the username; not unique
  remind_result INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  token_hash BLOB PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  last_seen_at INTEGER NOT NULL
) STRICT;

-- One mail with a code: to log in, to change the address, to delete the account
CREATE TABLE confirmations (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'email', 'delete')),
  email TEXT NOT NULL COLLATE NOCASE,
  user_id INTEGER REFERENCES users ON DELETE CASCADE,
  token_hash BLOB UNIQUE,                       -- of the link, only to log in
  code_hash BLOB NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  used_at INTEGER
) STRICT;

CREATE TABLE claims (
  id TEXT PRIMARY KEY,
  owner_id INTEGER REFERENCES users ON DELETE SET NULL,
  text TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  stakes TEXT,                                  -- id of the stakes catalog; null without a round
  expected_on TEXT,                             -- YYYY-MM-DD
  created_at INTEGER NOT NULL,
  result TEXT CHECK (result IN ('outcome', 'invalid')),
  result_outcome_id INTEGER REFERENCES outcomes,
  known_on TEXT,                                -- the day the user picked, YYYY-MM-DD
  known_at INTEGER,
  resolved_at INTEGER,
  CHECK ((result IS 'outcome') = (result_outcome_id IS NOT NULL)),
  CHECK ((result IS NULL) = (known_at IS NULL) AND (result IS NULL) = (known_on IS NULL)
    AND (result IS NULL) = (resolved_at IS NULL))
) STRICT;

-- One mail that the day of an expected result has come. A row without a claim still counts for the
-- limits, and its link still works. A row with a token_hash of 16 bytes, not 32, stands for no mail: none is
-- wanted for this claim and day.
CREATE TABLE reminders (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  claim_id TEXT REFERENCES claims ON DELETE SET NULL,
  expected_on TEXT NOT NULL,                    -- YYYY-MM-DD
  token_hash BLOB NOT NULL UNIQUE,              -- of the link that turns reminders off
  sent_at INTEGER NOT NULL,
  UNIQUE (claim_id, user_id, expected_on)
) STRICT;
CREATE INDEX reminders_user ON reminders (user_id, sent_at);

CREATE TABLE outcomes (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  UNIQUE (claim_id, position)
) STRICT;

-- user_id: has an account. guest_name: a guest. Neither: a deleted user.
CREATE TABLE participants (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  user_id INTEGER REFERENCES users ON DELETE SET NULL,
  guest_name TEXT,
  UNIQUE (claim_id, user_id),
  CHECK (user_id IS NULL OR guest_name IS NULL)
) STRICT;

CREATE TABLE rounds (
  id INTEGER PRIMARY KEY,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  number INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  revealed_at INTEGER,
  cancelled_at INTEGER,
  UNIQUE (claim_id, number)
) STRICT;

CREATE TABLE round_participants (
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  max_bet INTEGER NOT NULL CHECK (max_bet >= 0),
  brier INTEGER,                                -- both set when the result is stored
  payout INTEGER,
  PRIMARY KEY (round_id, participant_id)
) STRICT, WITHOUT ROWID;

-- The log. Entries with a round are the numbers of that round.
CREATE TABLE entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: an old page must not delete a new entry
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  round_id INTEGER REFERENCES rounds ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  UNIQUE (round_id, participant_id)
) STRICT;

CREATE TABLE entry_values (
  entry_id INTEGER NOT NULL REFERENCES entries ON DELETE CASCADE,
  outcome_id INTEGER NOT NULL REFERENCES outcomes ON DELETE CASCADE,
  probability INTEGER NOT NULL CHECK (probability BETWEEN 0 AND 10000),
  PRIMARY KEY (entry_id, outcome_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE settlements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- 0009: never used again: an old page must not mark another payment
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  from_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  to_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  received_at INTEGER                           -- null: not yet. Such rows are replaced when the result changes
) STRICT;

CREATE INDEX claims_owner ON claims (owner_id);
CREATE INDEX participants_user ON participants (user_id);
-- 0003: Raised by every change. Whoever sends a change says which version they have seen.
ALTER TABLE claims ADD COLUMN version INTEGER NOT NULL DEFAULT 1;
-- When the user made a change that had to wait for a connection, as the browser says. Null: it came at once
ALTER TABLE entries ADD COLUMN made_at INTEGER;
ALTER TABLE claims ADD COLUMN resolved_made_at INTEGER;
ALTER TABLE claims ADD COLUMN edited_at INTEGER;  -- the last change of text, details, date or outcomes
ALTER TABLE claims ADD COLUMN edited_made_at INTEGER;
-- The keys of the changes that were made: a second request with one changes nothing
CREATE TABLE changes (
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  key TEXT NOT NULL,
  PRIMARY KEY (claim_id, key)
) STRICT, WITHOUT ROWID;

CREATE INDEX entries_participant ON entries (participant_id, created_at);
CREATE INDEX confirmations_email ON confirmations (email, created_at);
CREATE INDEX settlements_claim ON settlements (claim_id);
-- Only for the foreign keys: without them, deleting a row reads the whole table that refers to it
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX confirmations_user ON confirmations (user_id);
CREATE INDEX claims_result_outcome ON claims (result_outcome_id);
CREATE INDEX round_participants_participant ON round_participants (participant_id);
CREATE INDEX entry_values_outcome ON entry_values (outcome_id);
CREATE INDEX settlements_from ON settlements (from_participant_id);
CREATE INDEX settlements_to ON settlements (to_participant_id);
```

- These are the tables of release 1. [Release 2](#tables) adds columns and tables.
- The server checks what SQL cannot: numbers add up to 10000, outcomes belong to the claim, a
  round has 2-8 participants, the owner is one of them.
- Claim ids come from `rand.Text()` (128 random bits), so nobody can guess one.
- Migrations are numbered SQL files in the program, applied at the start; `PRAGMA user_version`
  holds the last one. Each is one transaction, without foreign keys, and the references are checked
  before the commit: with foreign keys, replacing a table (needed to change a `CHECK`) would delete
  all rows that refer to it.

## Login

1. `POST /api/login` with an address always answers with a confirmation id.
2. The mail holds a 6-digit code and the link `/login#<token>`. The token is in the fragment, so
   it reaches neither server logs nor analytics.
3. The code works only together with the confirmation id, thus only in the browser that asked
   for it, and at most 5 times. The link works in any browser, after a click on "Log in as
   anna@example.org".
4. The first successful login creates the account, then asks for the username: 3-20 characters
   of `a-z`, `0-9`, `-` and `_`. It can be changed on the account page, 3 times a day; nobody can take
   the [old one](#former-usernames) again. Everything refers to the account, never to the name.
5. The display name is optional: 1-50 characters, cleaned like the names of guests. The app shows it instead
   of the username. Several people can have the same one.

- Codes, tokens and sessions are stored only as hashes. Confirmations are deleted after a day.
- The mail is sent before the answer, so the user hears of it if that fails. The server does not look
  for an account at this point: neither the answer nor its duration can tell whether there is one. If the mail
  server has got the whole mail, but does not say what it did with it, the mail counts as sent: its code works.
- 5 wrong codes end the code, not the link: nobody can guess the link, and others could spoil it.
- The link cannot be bound to a browser, so somebody could send you a link into their own account and
  wait for what you write there. That is why the page shows whose login it is before the click
  (`POST /login/lookup`, which does not use up the link), and who is logged in at present.
- Addresses are stored in lower case and must be plain ASCII. They do not appear in logs.
- The session cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` with the name prefix `__Host-`
  unless the base URL is `http:`. A visit extends it by 90 days, noted at most once per hour.
- Limits: 3 mails per hour and 12 per day and address, 20 per hour and 50 per day and client address (in memory only,
  client addresses are not stored; for IPv6 the /64 network), 500 per day in total to protect the
  mail account. From a list in `HOWSURE_PROXY_HEADER`, the last address counts, as the proxy adds it.
- The browser remembers the username and the key of the account in `localStorage`. It decides which navigation to show
  before the server answers, and offline. If the session has ended, a banner on every page asks to
  log in again; the navigation stays as it is.
- The page takes the token out of the address bar at once. The confirmation id stays in
  `localStorage` for 15 minutes, as a phone may drop the app from memory while the user reads the
  mail. Each start of the app deletes one that is older.
- Asking for another mail does not end the code of the last one.

## Account

- The page is in the user menu at the top (on a phone in the menu with all pages), with "Log out" below it.
  "Log out" there works at once, unless something is only on this device: then the account page opens, which
  shows what would be lost.
- A new address needs two codes, one after the other: from the present address, then from the new one, which
  gets no mail before. The first code works for 15 minutes until the address has changed, as the second mail
  can fail. The old address gets a notice after the change, without the new address, and all mails that were
  sent to it before stop working. Only the device that is used for it stays logged in.
- If somebody has lost the mailbox, a [site admin](#site-admins) or the operator can change the address.
- The answer to a new address does not tell whether it has an account already. In that case the mail has no
  code and says so. If the account comes while the mail is on its way, the code is refused.
- Deleting is confirmed with a code that is sent to the address. It deletes the user, the claims they own
  with everything in them, the sessions, and all confirmations with the address, or with one that the
  account had before. SQLite overwrites what is deleted (`secure_delete`), and the server empties the
  write-ahead log after a deletion, unless somebody is reading at that moment. The browser forgets
  everything that the app has stored, also the settings of the tools.
- These mails have only a code, no link: the code is entered where the user is logged in. It works only
  for the user who asked for it. Limits and attempts are those of the login, counted together.
- After a deletion the address is free again, but not the [username](#former-usernames).
- The mails that the account has got still count for the limits, as a hash of the address and a time
  (`forgotten_mails`), for a day. Otherwise somebody could get more of them with each deletion.
- The export is one JSON file: the account, its sessions and mails, and all claims in which the user
  takes part, as the user sees them. It is for a person to read: names instead of ids, percent, whole units
  of the stakes. A test fails if a new column is neither exported nor left out for a reason.
- The page also opens without a username, so that somebody can delete an account they never used.

### Site admins

- Whoever logs in with an address in `HOWSURE_ADMINS` is one. That is checked with each request, so there is nothing
  about it in the database, and `GET /me` tells the app (`admin`).
- `/admin` shows totals only: accounts, how many of them were here within 30 days on a device that is still logged in,
  the accepted invitations to wagers, the accounts that take part in two wagers or more,
  and the accounts, wagers and predictions made in each of the last 12 months (UTC). A claim with a round is a wager. What
  was deleted is not counted; there are no daily totals.
- A site admin gives an account another address: by its username, as there is no list of users, and with a code that
  goes to their own address (purpose `admin`). The code does nothing else, and none of another purpose does this. It ends
  all sessions of the account and tells the old address. The new one gets no mail, as the user logs in with it as usual.
- They make a member of a group its admin, without a code: they get to see nothing by that.
- `howsure change-address <username> <new address>` does the same as the page without a code, beside the running
  server. It is the way back if the only admin has lost the mailbox: the new address in `HOWSURE_ADMINS` alone would lead
  to a new account.

### Former usernames

**Nobody can take a username that somebody has changed, or whose account was deleted**, not even the same person. Friends know
people by it: a new owner could deceive them, and would get the invitations of whoever still types the name or has it in an
open form. For them, such a name is like any other that nobody has: an invitation is only a link with that label, and to block
it is an error (404).

- The server keeps only a hash (`former_usernames`), without a time or a tie to anything, in the same transaction as the change
  or the deletion. It has no secret key, so whoever has the database can try out names, and learns that somebody has had one,
  but not who or when.
- The page says it before a change. To save the present name again, or only the display name, keeps nothing.
- An account can change its username 3 times a day (`too_many_names`), so that nobody uses up many names. The server counts in
  memory. The first choice does not count.

## Reminders and start page

- A mail goes out when the day of an expected result has begun everywhere: at noon UTC, as the server does
  not know the time zone of the user. There is one for each claim and day, so another day reminds again. None
  if the day has begun already when the claim is written down, the day is changed or the result is removed.
- The server looks for them every hour and at its start. A mail is noted as sent before it is sent: after
  a crash there is none rather than two, nor is it repeated if the mail server has got all of it, but gives
  no answer. If something else fails, the next run tries again; three failures end a run. After 3 days nothing
  is sent any more, so a long stop causes no flood. If the mail server does not know the mailbox (5xx for the
  recipient, unless the status code is about something else), the mail counts as sent. When the server stops, a
  mail that is being sent gets 5 more seconds, and otherwise goes out after the next start.
- At most 10 a day for one person. All kinds of mails share the 500 mails of a day, but reminders and invitations stop at 300.
- The mail does not say what the claim is, as phones show mails while they are locked. It has a link to
  the claim, and one that turns reminders off without a login, for 90 days (`/reminders#<token>`, after a
  click there: programs that check mails open links). A change of the address ends the links in older mails.
- The start page is a table with the friends of the user, see [Layouts](#layouts). "New prediction"
  opens the form without other people.
- The table of claims has one short form for yes or no at the top (`QuickEntry.tsx`): claim, number, people, day. Without people it
  is a prediction, with them a wager with one amount for all. The field for people searches everybody whom the user knows, and
  adds a new name as a guest. Enter saves, and the next one can follow at once. "More fields" goes on in "New" with the same
  draft. What does not fit the short form any more is kept on the device and listed as not saved. The form can be closed;
  `localStorage` remembers it. With guests only and no group, claim and bet are one request (`POST /wagers`), so it can wait for a connection.
- `GET /tasks` has the claims whose day has come and those that come next together, and the page decides with the clock of
  the user; so a copy that is read offline on the next day is right too. It loads again when somebody comes back to it.
- Every hour the server also deletes confirmations after a day, sessions 90 days after the last visit and
  reminders after 90 days, and empties the write-ahead log of the database: it would still hold what
  was deleted.
- The clock of a server can be wrong for a while. The limits do not count mails from the future, and the
  clean-up deletes them if they are more than a day ahead. A session that was last seen in the future counts as
  seen now. The clean-up looks at the clock twice, now and an hour before, so that one wrong time logs nobody
  out.

## Predictions and wagers

- A new claim comes with a random key, made once for the form. A second request with the same key gets
  the claim of the first one, as the answer may have been lost. If the form says something else by then,
  the page says so. The id of the claim is a hash of the user and the key. For something that comes from
  the calculator or from "How sure are you?", the tab keeps the key until an answer is there, also if the
  user goes back and changes it.
- Limits: claim 500 characters, details 5000, note 2000, label 100, guest name 50, 2-8 outcomes, max bet
  from 0.01 to 99,999,999.99. Lengths count Unicode code points (`[...text].length`,
  `utf8.RuneCountInString`), like `maxLength` in `openapi.yaml`. Labels are different from each other.
- The server stores the claim as it is, also with spaces around it: the text decides who gets the rest
  of a payout. The browser removes the spaces before it sends.
- The owner can edit text, details, date and labels as long as nobody else with an account takes part
  (then see [Proposals](#proposals)). The set of outcomes is fixed once the claim has a second entry, a round or a result.
  Before that, adding or removing an outcome needs new numbers: they replace the only entry and count
  from then on, as an entry is never changed.
- There are no new entries while the claim has a result, as they would not count.
- A round with guests only is revealed at once. Each guest enters an own amount in the ["New" form](#screens); where one
  person types everything, one amount is asked for all and stored as everyone's max bet. The lowest one counts. Two guests
  cannot have the same name, or nobody could tell who has to pay; nor can one be called "You" or like
  the user. The server joins spaces in names and removes invisible characters.
- The preview and the open wager say how much the rounding of the payouts can add to the amount: half a
  cent for each of the other people, so nothing for two people and up to 3 cents for eight.
- If a wager was started or a result set in the meantime, or an earlier try was saved and its answer was
  lost, the form shows the claim as it is now and says that nothing was saved, or that the numbers can
  differ from the ones just typed.
- The list of wagers shows the own number in the wager, the names of the others and the own payout. Both lists
  show the own score of what is finished, and can be sorted by it.
- With guests only, a round counts also if the result was known before it: the payouts are for the people
  in it to agree on. For the own score, numbers from after that moment do not count, as always.
- The payouts are calculated with the text as it is when the result is set. Editing the text later does not
  change them.
- The main action of a wager with guests only is "Resolve". The owner
  can still add private log entries. The result is set with one click and can
  be cleared again; both rewrite scores, payouts and settlements in one transaction.
- "Make it a wager" adds the round to an existing prediction. The owner's numbers in the round
  start with the last log entry.
- Deleting a claim deletes everything in it. Only possible while nobody else with an account takes part.

### Date of the result

`known_at` is the present moment if the user picks today, else the end of the chosen day in
the user's time zone. So a prediction made and resolved on the same day still counts. The browser
sends the day (`known_on`) and, for a past day, its end as `known_at`; the server accepts a
`known_at` that is not in the future and at most 14 hours away from the end of that day in UTC.
Dates are shown, and years counted, by `known_on`, so everybody sees the same day.
If the server got the result a minute or more after `known_at`, the page also says on which day it was entered (`setAt`).
An earlier day leaves out numbers from after it, and wagers that a group saw only later do not count in its rankings.

### Personal Brier score

For one claim, with the user's entries _e_1 ... e_n_ in order of time and _T_ = `known_at`:

- Entry _i_ is valid from when the user made it (`made_at`, or `created_at` if it came at once) until
  the next entry, the last one until _T_. Entries made at or after _T_ are ignored.
- Score = sum(seconds valid x Brier score) / sum(seconds valid). Without a valid entry, or with
  an invalid result, the claim has no score.
- The personal score is the plain average over all claims with a score. With fewer than 10, the page says that
  this is still mostly luck.

It is computed when read, as a deleted entry changes it.

### Statistics page

It is the other view of the table: "Table" and "Statistics" (`ViewSwitch.tsx`) are two addresses with the same heading, search and
filters, and the search goes along. So one sees which wagers and predictions count: the table also has those
without a valid result, which get no score.

"Statistics of" chooses the user or anybody whose numbers in finished wagers they can see (`of:bob` in the search). For others
only these numbers count (`bets` of the lists): the server does not tell their predictions, nor when they changed their mind.
Where somebody has no results, for example in a group, the page offers those who have some.

It starts with one sentence: how sure the user is on average, and how often they are right. Then "You and your friends"
counts for each person whose numbers of the wager had the better Brier score (`duels`, from the server). The rest is for digging deeper.

The server sends the finished claims with all numbers of the user; the page calculates (`stats.ts`). So the
filters (kind, and when the result was known) work at once and without a connection, and a new number needs
no change of the server. Both filters are in the hash. The page shows:

- the average score, and the lead over a blind guess: 1 - score / score of the guess;
- how often the favorite happened: the most likely outcome of the last valid numbers, if there is one, next to
  the probability that the user gave it;
- whether updates helped: the Brier score of the first against that of the last valid numbers;
- a chart of all scores with the average of the last 10, the best and the worst claims;
- the calibration chart, what the wagers brought for each kind of stakes, and all results as a table.

### Calibration chart

- Ten groups of 10 percentage points. Each entry adds its share of the valid time to the group
  of its probability, once as "said" and, if the outcome happened, once as "happened".
- With two outcomes only the more likely one counts (the first at 50%), as the other is its
  mirror image. With more outcomes, each one counts.
- A group is shown from 3 different claims on, as one claim can have many outcomes in it.

### Payouts

As in `src/domain/brier.ts`. The Go version (`internal/scoring`) uses whole numbers and divides once:
`cents = (sum of the others' Brier - (n-1) x own) x stake / (2 x (n-1) x 10^8)`, half a cent away
from zero, `big.Int` in between. The rest of the rounding goes to the largest payout, won or lost;
equal ones are chosen with the seeded PRNG. Settlements: always the largest open debt to the largest
open claim; equal ones keep the order of the participants.

For probabilities in whole hundredths of a percent and max bets in whole cents, both versions agreed in
600,000 random wagers of 2-8 people and 2-8 outcomes. It depends on:

- the seed uses UTF-16 code units (`utf16.Encode`), not bytes or code points;
- the PRNG calculates in `float64`, with explicit conversions so that Go does not fuse the
  multiplication and addition on ARM;
- a max bet of at most 99,999,999.99: beyond that, the 20 digits of decimal.js can be too few.

The calculator can hold finer probabilities: it fills in 33.333...% for each of three outcomes. Saving
such a wager rounds each participant's numbers down to hundredths and gives the missing hundredths to
the largest remainders, of equal ones to the earlier outcome, so that the sum is 10000. Max bets are
rounded down. The user sees the rounded numbers before saving, and by how much a payout changes at most.

`make scoring-cases` writes `shared/scoring-cases.json` from the TypeScript code; the wagers in it are
in `src/test/scoringCases.ts`. Its claims with late bets and corrections tie what the browser
shows before somebody agrees to a result to what the server then stores. The tests of both versions fail if they do not match the file.

## API

JSON over `/api/`, session cookie, errors as `{"error": {"code", "message"}}`. Someone else's
claim answers 404, like one that does not exist. For shared wagers see [below](#api-1).

| Request                                   | Does                                                |
| ----------------------------------------- | --------------------------------------------------- |
| `GET /health`                             | For the container check                             |
| `POST /login`                             | Sends the mail, returns a confirmation id           |
| `POST /login/lookup`                      | Token: whose login it is                            |
| `POST /login/confirm`                     | Id and code, or token; sets the cookie              |
| `POST /logout`                            | This device, or all with `{"all": true}`            |
| `GET /me`, `PATCH /me`                    | Account; names, mails on or off                     |
| `POST /me/email`, then `/new`, `/confirm` | New address: code from the present, then the new    |
| `GET /me/export`                          | Everything as one JSON file                         |
| `POST /me/deletion`, and with `/confirm`  | Sends the code; deletes with the code               |
| `POST /reminders/off`                     | Token from the link in a reminder; needs no login   |
| `GET /tasks`                              | What waits for the user, for the start page         |
| `GET /me/offline`                         | Lists and open claims, to use without a connection  |
| `GET /me/stats`                           | Finished claims with all own numbers, and the duels |
| `GET /claims`, `POST /claims`             | List (of one kind), with the bets of all; create    |
| `GET`, `PATCH`, `DELETE /claims/{id}`     | One claim with entries, rounds and result           |
| `POST /claims/{id}/entries`               | New log entry                                       |
| `DELETE /claims/{id}/entries/{entry}`     | Not for entries of a round, nor for the only entry  |
| `POST /claims/{id}/rounds`                | Guests, invitations, numbers and max bets           |
| `PUT`, `DELETE /claims/{id}/result`       | Set or clear                                        |
| `POST /wagers`                            | A wager of the calculator, all of it or nothing     |

Each change of a claim can carry `key`, `version` and `madeAt` (seconds since 1970), the moment at which the user made it.

**`madeAt`** is there for what had to wait for a connection, and for older numbers, for example from a piece of paper. It cannot
be before 1970. Up to 14 hours in the future count as now, as clocks can be wrong; so does the last minute. The
forms ask only for a day and send its noon in UTC (`whenMade`): people read only the day, the same one everywhere. In New Zealand
the day can end before that noon; so the browser puts `known_at` after it (`whenKnown`). Numbers in a round with
invitations can be older, but the round starts when all have answered. For an old wager with somebody who has an
account, take them as a guest and give them the link of the guest. In `POST /wagers`, `result` can have `knownOn` and
`knownAt`; without the second one, it is known since now. Rankings count from when the group saw the claim (`shares.created_at`).

## Calculator and account

- The calculator has a head of its own color ("Works without an account"), as it looks like the form of an account. Above "Share" it says "Not saved, only in this link", with "Save to my account" or, without an account,
  "Log in to save it". A claim says "Saved in your account".
- `/wager` without a hash leads to `/new` if the browser remembers an account; "Calculator without
  an account" has a hash with a blank wager for that reason. Links with a hash open for everybody.
- `/save#<wager>` has the format of the links, plus `cleared`: the names that the user has emptied, for
  which a link has the default. The user picks which participant they are, or "None of them" for a wager of others; nothing is chosen beforehand.
  The others become guests, in the same order, as it can decide who gets a rest. For the same reason the
  claim keeps spaces around it.
- For each of the others, the user picks which guest that is (`guestChoice.ts`). The guest with the same name is proposed, with
  the text of the latest wager with them, as one can know two people called Ben. A new guest needs a name that no guest has, as
  guests with the same name are one person: "Ben 2" is proposed. Without any guests there is nothing to pick, and all are new.
  The page does not save before it knows the guests.
- The calculator allows what an account cannot store: missing names, numbers that do not add up, no
  amount, long texts. The page lists each problem with the name of its field instead of the form.
- The page asks from which day the wager is (today, if the user says nothing), for the numbers of all, and for a result
  since when it is known. Links have no days, so that old and new ones stay the same. The own numbers get a score
  if they are older than the result; the page says before if they are not.
- The login from the calculator goes on with `/save#<wager>`. The address of that page is in the history
  entry of the login page, and in `localStorage` with the confirmation id (15 minutes), for a link that
  opens in another tab. Going to the login page again replaces it, also while the mail is on its way.
  It comes with the key of the claim, so that both tabs save the same one. It is bound to the address
  that the mail went to: whoever else logs in comes to the start page. On another device there is no
  wager; the page with the code says so.

## "How sure are you?" and account

- With an account, "Save or bet on this" on a result opens `/new#<wager>`: the form for a new claim, filled
  in with the same hand-off as for the calculator (`handoff.ts`), so with the same numbers, in whole
  hundredths. After saving, the user can bet on it. The unit of the imagined stake is
  not handed over.
- Without an account, "Bet on this" opens the calculator, and "Log in to save it" goes on with
  `/new#<wager>` after the login, under the same rules as `/save`.
- This form is another one than the one behind "New": a result does not replace what the user is writing
  there.
- The runs of the tool in `sessionStorage` belong to nobody without an account. With the login they become
  those of the user (`howsure.runs.owner`), and they are deleted when the user logs out or another account
  logs in. They stay when the session has only ended.

## Browser

- Routes: `/login`, `/learn`, `/new`, `/wagers` (the table with everything, also predictions), `/wagers/<id>`, `/groups`, `/groups/<id>`,
  `/groups/join`, `/guest`, `/notifications`, `/payments`, `/stats`,
  `/account`, `/save`, `/reminders`, `/join`, `/invitations`, `/results`, `/privacy`. Which part of a page is open
  (a tab, a form, the search of the table) is in the address, so it survives a reload and coming back: see [Addresses](URLS.md).
- No menu bar and no footer when logged in. The top of each page is yellow (`TopBar.tsx`) and has the icon of the site, which leads to the start page, what the page puts there
  (`InTopBar`), the lists as an icon, and the own face. These three have the same place on every page. The face opens the menu with all pages, the shortcuts, the language and the
  version (`SiteMenu.tsx`). Visitors have the same with fewer pages, "Log in", and one line at the bottom with privacy and language.
- **Look**: a yellow background, white sheets on it, the font Fredoka from this site (nobody else learns who visits it). The start page
  and "New" have the table on the left and a sheet on the right (`ui/Split.tsx`), on a phone below each other. The main button
  stays at the bottom of the sheet.
- The server sends all predictions, all wagers and what the groups of the user see (`GET /shared`). The browser filters and sorts
  them, so this works offline too. The search is a text such as `is:open with:bob` (`claimQuery.ts`); the buttons and selects
  write the same text. It is in the address behind the #, for bookmarks and for coming back: no server and no visit counter gets
  it, but the history of the browser has it.
- The table compares people: "Columns" adds up to 4 of them, each with the number, the score and what they won or lost, in
  the search as `show:bob` and `columns:score,payout`. Beside others, the score of the user in a wager is that of the number in the
  wager alone. The last line has averages, and sums for each unit. The lists of the API have these values in `bets`,
  which is empty before the start. "See the details" in the rankings opens the table with the wagers of the group.
- Where the table has room, a click on a row shows it beside the table (`ClaimDrawer.tsx`), which has a link to its page. The
  focus stays in the table, so the keys go on through the rows, and Enter on the open row leads to its page. It has the
  buttons of the page (`ClaimActions.tsx`), which lead there: a form has an address, and a question goes along in the history entry (`claimSteps.ts`). How wide it is stays in the browser, as it depends on the screen.
- The top bar has a link to the list that a claim or a group belongs to. There are only two levels, so it is all the breadcrumbs
  that are needed.
- Keyboard: `shortcuts.ts` has the rules. Components offer shortcuts for as long as they are on the page, and
  the help (`?`) lists exactly these. Single keys do nothing in text fields, in dialogs and with Ctrl, Alt or
  Cmd. They are off until the user turns them on, in the account (WCAG 2.1.4); only then the menu has the help. While they are off, `?` says for 5
  seconds that they are, and how to turn them on.
  With shortcuts and a keyboard, "New" also has a field that finds people by name. It repeats the table on the left, so nobody else gets it.
  Ctrl or Cmd with Enter always saves a form. In a list, J and K choose a claim, and R asks for its result.
- "How you use the app" in the account (`userSettings.ts`) can also make the app start with the table in place of the main
  screen. These settings, the language, and the unit and amount of the last wager belong to the account, not to the device:
  the last choice counts everywhere (`preferences.ts`). So does the format of days (`dateFormat.ts`): with a chosen one, the fields
  for a day are for text, as no page can change how the browser writes a day in its own (`useDayInput.tsx`). The browser keeps a copy for the start and without a connection.
- Focus: a field gets it by itself only if typing is clearly the next step, and there is a keyboard (`ui/hasKeyboard.ts`).
  With a touch screen, only a field that somebody has just asked for with a tap: else the keyboard covers what they have
  not read yet.
- No bar may cover what has the focus. The browser scrolls to it, but does not know the bars: `Split` measures the one at the
  bottom, and `index.css` keeps the distance. The details beside the table make the page narrower (`--drawer`), except the top bar,
  whose buttons stay in place.
- Help: `account/help/topics.tsx` says how to use the app, with one short text for each question. The page `/help` has all of
  them, and a small question mark beside a thing (`Help.tsx`), or a coaster on the table of the main page, opens the one about it. At most three on a page, and none where the
  page explains itself. It has to change with the code. Why one should bet at all is in the lessons (`src/learn/`).
- "Accounts and privacy" (`/privacy`) says for users what an account is for, who can read what, and what is
  stored, mailed and deleted. It is in the menu, below each page for visitors, and on the login page, and has to change with the code. If the
  server counts visits, it says so. The FAQ of the calculator links to it.
- Pages that need an account say so when nobody is logged in; after the login the user comes back to
  them, but nobody else does.
- What the user has typed into a form is kept in `sessionStorage` until it is saved or cancelled, as
  the session can end in the meantime. It belongs to the user who typed it, and to the claim as it was
  then: for another user, or after a change of the claim, it is dropped. New numbers are no such change
  for an edit of the text.
- If the session has ended, a page that is loaded anew shows none of this text until the same user logs
  in. It stays where it is being typed, and if the server does not answer within 3 seconds, as nobody
  knows then.
- All tabs share the session. If another account logs in in one of them, the others start anew for that
  account and say so. A page also sends the key of its account (`X-Account`, from `/me`: no secret, and
  nothing that names a person in the logs of a proxy); the server refuses the request if the session is another one, in case the page has
  not noticed. A page ignores answers that arrive after such a change.
- Analytics count `/wagers/<id>` as `/wagers` and `/groups/<id>` as `/groups`: the id must never leave the site. The title of the
  tab is not sent either, as it can hold the claim.
- The service worker leaves `/api/` alone (`navigateFallbackDenylist`).
- Offline reading: the app itself keeps the last answer for each list, claim and the statistics in the
  Cache API. So that nothing has to be opened first, it also loads all open claims and the lists with one
  request (`GET /me/offline`, `preload.ts`): when it is opened or looked at, at most every 5 minutes, and after
  each change. Then it loads every other copy again that it has not heard of for 5 minutes, 4 at a time (`loadKept`): the new
  answer replaces the copy, and `not_found` or `not_allowed` deletes it. So nothing stays that others have changed, withdrawn or deleted.
  A page that fails is tried again the next time. Predictions with a result, with nobody else in them and in no group, are left
  out, as these become many over the years. The copies are in a store for each account and version of the API. It shows this copy, with its time, if
  the server cannot be reached or has not answered after 3 seconds. A logout,
  another account and an answer 401 delete the copies; deleting a claim deletes its copy and those of all
  lists.
- An answer that arrives late does not count any more: not for whether the session goes on if a newer
  request says something else, and not for a copy or a page that has a newer state. If the user has left a form
  while it was being saved, the answer opens no page. What they have typed since then stays, under the key of
  the first text: the next "Save" says that this one was saved, and then makes another claim of it.
- Whether the server is there is known from the last request, as the browser only knows whether there is
  a network. A form asks for `/me` when it opens, so that it can say at once that there is no connection, or
  that the session has ended. After 3 seconds without an answer the notes say so.
- Saving without a connection: "Save" first writes the change into the outbox in `localStorage`
  (`outbox.ts`), then sends it (`delivery.ts`). If the server is not there or does not answer within 3 seconds,
  the form closes and the change waits. It is sent when the connection is back, when the app is opened or
  looked at, and every 30 seconds; only while the app is open, as not all browsers have background sync.
  The changes of one claim are sent one after the other. Deleting something, and removing a result, does not wait.
  Nor does what others see at once or what has to be true at that moment: to invite one more person, renew or
  withdraw an invitation, join, decline, start, leave or withdraw a round. Without a connection these say so, and what
  was typed stays in the form. A proposed result and a vote do not wait either: the payouts that the user has seen
  could be out of date, and somebody could count on a vote that nobody has. A new wager with invitations, and other own numbers for a round that waits, do wait.
  Pages show new numbers at once, list what waits, and offer nothing that does not fit to it. What the server would refuse is checked
  before (`checks.ts`, the rules of `valid.go`).
- Each change has a random key, so that a lost answer does not make it happen twice, and the version of the claim
  that the user has seen. If the claim has another version by then, the server refuses it (`conflict`), and the
  browser loads the claim. If both changes are about different things (`rebase.ts`), it sends the change again
  for the new version. If not (always with the numbers for a round that waits), the page shows what the user wrote, to copy it, and a button that drops it and
  loads the version of the server. While the form with the numbers for a waiting round is open, it stays open and
  shows who takes part now, and the own numbers of the server if these are others too. A change that the server refuses for another reason looks the same.
- Two times (below a minute apart, only the first one): `createdAt` is when the server got something, `madeAt` when the user made it, if they say so or if it has waited for
  a minute or more. For a shorter time the browser sends none, so a wrong clock does no harm while there is a connection. `madeAt` counts if there is one: for the order of the entries, the personal score, the chart, and for a
  result "known since today". Nobody can check it, so both times are shown, with a note that says so. A wager says it next to its numbers, and that the people can agree to cancel it.
  Among honest people it is the better time. Both are in the export.
- What is not saved yet in "New" is also kept in `localStorage` until it is saved or discarded. That
  begins when the connection is gone, and in any case with "Save", before the request. Each text has its own
  entry, under the key of its claim: several tabs can have one each, and a second try makes no second claim. A
  form in which nothing is written leaves no entry.
  The start page and "New" list it as "Not saved yet"; `/new#draft=<key>` opens it, also a prediction in the
  outbox. A change takes that one out until the user saves it again. Nothing is sent that the user has not saved.
- A page says in `X-Api-Version` for which version of `openapi.yaml` it was built. The server refuses
  another version (`outdated_page`); the page then offers to load the new app, and what was typed stays.
  Installed apps start with the version that they have stored, so this is what each update looks like if
  it raises the version. `openapi.yaml` says when to do that.
- Probabilities and money stay `Decimal` in the browser; only `src/account/claims.ts` converts them
  for the API. The forms show whole hundredths of a percent, so what is stored is what was shown.
- The token of an invitation is only in the address of `/join`, as with `/reminders`, `/invitations` and `/results`, and in the page of the claim.
  It is in no offline copy and not in the outbox; the draft of the numbers has only its first six characters in its name.
  Only while a login is on its way, it is also in `localStorage`, as part of the address to come back to: until the
  login, or for 15 minutes (see [Login](#login)).
  Once somebody has logged in on `/join`, the page belongs to that account, also after a logout.
- The browser checks the limits before it saves, as it may be hours until the server can. The server checks
  all of them again.

## Layouts

Chosen with a prototype of three layouts each, on a phone. The pictures show the structure, not the
final look.

**Width**: beside others, the table is as wide as its columns need, up to the whole screen, and leaves room for the open details.
Otherwise, from 1024 px, lists, statistics, the start page, "New" and the page of a claim use up to 1152 px, with
two columns. Other forms and texts stay narrow, as long lines are hard to read.

**Lists**: one table for predictions, wagers and the wagers of others in the own groups, from 896 px; cards below. A click on the head
of a column sorts, and columns without content are left out.
Where both kinds are in one list, and on the page of a claim, each has a badge with its own color and icon.

**Page of a claim**: the table with those who take part (`WagerTable.tsx`), each with their number, or "ready" and "hm…" as long as
the numbers are hidden. In the middle is what they say together, or the result. The sheet has only what matters now: all on a line
from 0 to 100% (`Spread.tsx`), who differs most from the user, the reasons, and the stake. The actions stay at the bottom.
"Log" and "Details" are closed below that (`Folds.tsx`), one at a time, and the address has which one is open.

- The log has a chart only if somebody has changed their mind (`hasHistory`). A number stays valid until it is changed, so the
  chart draws steps. Entries only the user can see have hollow dots.
- In a wager, the table and the line show the numbers of the wager, and the reasons also a newer private one. With a result the page
  says first who was closest, then who pays whom, then the Brier score and the payout of each person. Before that
  it shows the most the user can lose, and the preview of the calculator.
- With more than two outcomes, the user picks the one the chart shows.
- The chart ends when the result was known; before that on the day of the expected result, or now if
  there is none or it has passed. It also ends now if everything so far would otherwise fill less
  than a quarter of it.
- Each person has a color and a shape for the dots. The same numbers are in a table below the chart.
- With several people, the names below the chart are buttons that bring one line to the front and make the others pale.
  With more than 4 people, the user's own line starts in front. The numbers of a cancelled bet stay in the chart, as
  they count for the own score.

**Groups**: the list has the faces of the members. The page of a group is the same table with its members, and beside it what is
shared, the rankings and the members. What only admins do is under "Members".

**Start page**: a kitchen table, with up to 7 seats. The user sits in front, then come the friends with whom they
wager most. The seat after them opens the list of all, with a search, and adds a guest.

- **Friends** are all people from the wagers, groups and `/people`; nothing else is stored. Someone with an account is a
  full circle, a guest a white one with a dashed line and the word "guest". Guests with the same name are one person.
- **Their order**, also in the list of all: each wager with a person counts 1 when it is new and half as much every 90 days
  (`everybody` in `table/people.ts`). So one wager with somebody new pushes no regular partner back. People without a wager
  come last.
- **Whose table**: "Everyone", or a group. It starts with the group that had a wager last. Up to 6 groups stand beside each other
  if there is room for them. Otherwise they are in a list that opens, from 9 with a search. At the table of a group, only its members have seats. Whoever else is
  chosen is below it, as "Not in this group": nobody should think that a choice adds somebody to a group. The table does not move.
- **Who is chosen takes part**, with a ring and a tick. The user is chosen at first. Only the user: a prediction. With others: a
  bet. Without the user: a [bet between guests](#a-bet-between-guests). What cannot start says why (`WhyNot.tsx`).
- **Three lists** (`startLists.ts`), the same ones whoever is chosen: "For you to do" (invitations, "Do you know the result?", "Do you
  agree?", open payments), "Open" (the next result first) and "Results". Each claim is in one of them. Marks in the row say the
  rest: a prediction, without the user, waits for answers, proposed, disputed. A result on which not all agree is still open.
  Each list shows 3 rows first.
- **Somebody chosen**: only what is with all of those people, also what is between them and a group sees, and how often the user
  was closer to the truth. "Wager with …" opens "New" with them. An invitation is with whoever sends it. The payments always count
  all people, and say so.
- **What is left out**: below each list stands how many entries are hidden, because of the people chosen or because of the
  table of a group. The table of a group hides nothing that the user has to do.
- **A guest chosen**: "Link … to an account" makes a [link for them](#guests-who-get-an-account).

### A wager between guests

The user writes it down for others and takes no part. They own the wager and see it as "Between Nora, Tom", but have no
numbers, no score and nothing at risk in it. `POST /wagers` takes it if nobody in it is the user and all are guests: whoever has an
account bets there, as nobody else can enter their numbers. It is not offered to groups. The owner sets the result.

**"New" form**: one page. Without people it is a prediction. With people it is a wager too, and shows the amount and the
groups.

- **People** can also be new: a guest, a username, an email address, or a name for whom there will be a link.
- **The table** has the usual friends, those of the group from which the user has come first. It is the table of nobody: groups are
  only a filter in the list of all people.
- **Groups**: only those with every chosen account in them can be chosen. One is preselected if all are members of it: that of
  the table, else the one that had a wager last. With somebody from outside, also a guest, none is, and the form says why.
- **Guests** get the device one after the other, before anything is sent. For each, the user can choose instead that they
  answer themselves: then it is an invitation with a link, which the page of the wager shows once it is saved. Each
  enters numbers and the most they want to bet, and does not see those of the others.
- "Save" sends the claim, then the wager. If the wager is refused or there is no connection, the claim page has the form for it,
  filled in. "Make it a wager" opens that form on an existing prediction. The own numbers are only shown there; they can be
  opened and changed. The unit starts with the last one used, also in the calculator.
- With two outcomes one slider is enough. Below the numbers stands what they mean ("You expect to be wrong about 1 time in 10")
  and how often the user was wrong when they were as sure (`Certainty.tsx`, from 3 results on). "Wrong" is every outcome but the
  most likely one, so with more than two it can be most of the time; a lesson beside it explains that.
- The expected day is among the first fields: without it, the claim never becomes due and there is no
  reminder. Other outcomes and details are behind a line that opens them.
- Enter goes from a text to the number, and saves there.

**Why all this?** (`/learn`): short lessons on belief, wagers and mistakes, and two for the curious (epistemology, epistemic hygiene). Small questions beside the fields open the one
that fits. The start page offers one after the other, until the user has read or passed over all.

**Languages**: English, German, Spanish, French and Portuguese (of Portugal, also for `pt-BR` browsers). The English text is the key, so the type checker finds a missing translation
(`src/i18n/`). The user chooses in the menu, visitors below the page. Until then it is the first language of the browser that
the site has. The stakes are cookies; the question about stakes of "How sure are you?" takes the currency of the country
(`domain/localCurrency.ts`). The last choice of language and stakes is in the
profile and counts on all devices (`account/preferences.ts`): a choice that the server has not got yet is newer than the profile.
The server speaks English; the browser translates its refusals (`server.ts` of each language). Mails are in the language of whoever gets them,
those with a code in the language of the page (`Accept-Language`).

## Tests

- Go: unit tests, and API tests against a real server with a temporary database.
- Playwright keeps testing the static build with the existing tests, in all browsers.
- A second Playwright configuration starts the Go server with the account build, once for each browser with a
  temporary database (a server sends only 500 mails in a day), and a Mailpit container of its own. It
  runs the account tests in all browsers and the existing tests in Chromium. The tests read their login
  mail there, like a person would. Each test uses its own email address and client address.
- Every answer that the browser tests see is compared with `openapi.yaml`, and every violation of
  the Content-Security-Policy fails a test. A unit test fails if the generated types are old.
- A test of the static build looks for the login, `/api` and the texts of the accounts in it.

## Image and release

- Build the app with bun and the server with Go, then copy both into an empty base image with CA
  certificates. It runs as a normal user, with `/data` as the only writable volume. SQLite keeps its
  temporary tables in memory, as there is no folder for them.
- The image has no shell, so the program checks itself: `howsure health` asks the running server, for the
  health check of Docker. `howsure test-mail <address>` sends a mail with the present configuration and
  shows the full answer of the mail server. `howsure version` says the number of the release, which is also in
  the log at the start and in a label of the image.
- `make image` builds the image, and `make test-image` tries it out: the app, the commands, a login that
  survives a restart, and a clean stop. Pull requests do both.
- Publishing a GitHub release starts `release.yml`: it runs the checks, builds and tries the image for
  `amd64` and `arm64`, and pushes `ghcr.io/omarkohl/howsure.org`. Release `v1.2.3` gets the tag `1.2.3`,
  `1.2` if no release of 1.2 has a higher number, and `latest` if none at all has (`scripts/imageTags.ts`). A
  prerelease gets only its own.
- The image counts no visits unless `HOWSURE_GOATCOUNTER_SITE` is set. The build puts the scripts for it
  into `tracking.html`, and the server puts them into its pages. The settings of `count.js` are inline: without them, it
  would count by itself and send the id of a claim.

## Setup guide

`docs/SELF-HOSTING.md`, written for somebody who knows Docker but not this project:

- a complete Compose example and all configuration variables
- what the reverse proxy must do: HTTPS, and the header with the client address
- mail, with the command that sends a test message
- updates; backup (stop, copy, start) and restore, both tried out while writing the guide
- moving from the static site: same domain, so that installed apps, settings and share links keep
  working; the order of the steps; how to go back

Out of scope: running a server, choosing a proxy or mail provider, scheduled backups.

## Deviations from the requirements

- The set of outcomes is fixed earlier than "free while alone" (see above): old entries would lose
  their numbers.

## Release 2: shared wagers

### Who is who

- The **owner** created the claim. If they delete their account, the participant with an account who
  joined first becomes the owner.
- The **participants** are all who take part in the round of the wager, at most 8 per claim. Nobody joins after it has
  started.
- Guests have no vote. The owner enters their numbers and marks their payments.

### Tables

```sql
-- A round without revealed_at waits for people. A wager has one round only.
CREATE UNIQUE INDEX rounds_claim ON rounds (claim_id);

-- A place in a waiting round for one new person
CREATE TABLE invitations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: an old page must not withdraw a new one
  round_id INTEGER NOT NULL REFERENCES rounds ON DELETE CASCADE,
  label TEXT NOT NULL,                          -- what the inviter sees; never an email address
  token TEXT NOT NULL UNIQUE,                   -- not only a hash: the inviter can copy the link again
  inviter_id INTEGER REFERENCES users ON DELETE SET NULL,  -- who has made or renewed it last
  user_id INTEGER REFERENCES users ON DELETE SET NULL,  -- if the name or address has an account
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  declined_at INTEGER,
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE  -- set on joining
) STRICT;                                       -- each foreign key has an index

-- Counts the changes that only this person sees
ALTER TABLE participants ADD COLUMN version INTEGER NOT NULL DEFAULT 0;

-- Whether the label was typed as a username, and whether the owner knows that the invitation has expired
ALTER TABLE invitations ADD COLUMN by_username INTEGER NOT NULL DEFAULT 0;
ALTER TABLE invitations ADD COLUMN is_told INTEGER NOT NULL DEFAULT 0;

-- What a user has to know until they close it
CREATE TABLE notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  claim_id TEXT REFERENCES claims ON DELETE CASCADE,  -- NULL: all with the guest
  kind TEXT NOT NULL,                           -- 'declined', 'expired' or 'not_mine'
  name TEXT NOT NULL,                           -- the label of the invitation, which can be deleted already
  by_username INTEGER NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;                                       -- each foreign key has an index

ALTER TABLE users ADD COLUMN mail_invitation INTEGER NOT NULL DEFAULT 1;

-- Invitations and renewals of the last day, for the limit. Deleting a claim gives none back, nor does deleting
-- the account: the next one with the same address has the same hash.
CREATE TABLE given_invitations (
  address_hash BLOB NOT NULL,                             -- of whoever has given it
  created_at INTEGER NOT NULL
) STRICT;
CREATE INDEX given_invitations_address ON given_invitations (address_hash, created_at);

-- Mails that one user has caused to another. They count for the limits also after an account is deleted.
CREATE TABLE sent_mails (
  sender_hash BLOB,                                       -- like address_hash; only for a day
  user_id INTEGER REFERENCES users ON DELETE SET NULL,    -- who has got it
  token_hash BLOB NOT NULL UNIQUE,                        -- of the link that turns such mails off
  sent_at INTEGER NOT NULL
) STRICT;
CREATE INDEX sent_mails_sender ON sent_mails (sender_hash, sent_at);
CREATE INDEX sent_mails_user ON sent_mails (user_id, sent_at);

CREATE TABLE blocks (
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  blocked_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, blocked_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX blocks_blocked ON blocks (blocked_id);

-- What needs the consent of the others. It is deleted when it is accepted or withdrawn.
CREATE TABLE proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: a late vote must not count for another one
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('result', 'cancel', 'change', 'share', 'link')),
  proposer_id INTEGER REFERENCES participants ON DELETE SET NULL,
  payload TEXT NOT NULL,                        -- JSON, depends on the kind
  explicit INTEGER NOT NULL,                    -- 1: silence is no consent
  created_at INTEGER NOT NULL,
  made_at INTEGER
) STRICT;
CREATE UNIQUE INDEX proposals_claim ON proposals (claim_id, kind); -- one of each kind at a time

CREATE TABLE public_links (                      -- see "Public link"
  claim_id TEXT PRIMARY KEY REFERENCES claims ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,                   -- not a hash: all who take part see the link again
  notes INTEGER NOT NULL,                       -- 1: the notes can be read too
  created_at INTEGER NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE votes (
  proposal_id INTEGER NOT NULL REFERENCES proposals ON DELETE CASCADE,
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  agree INTEGER NOT NULL,
  PRIMARY KEY (proposal_id, participant_id)
) STRICT, WITHOUT ROWID;

-- Whom the server tells about a proposal: see "Notifications"

-- 1: has voted no on a result of this claim once. Their silence about any later one is no consent.
ALTER TABLE participants ADD COLUMN has_disputed INTEGER NOT NULL DEFAULT 0;
-- When a mail about a result of this claim went out last. One a day: who proposes and withdraws, or votes no and yes,
-- must not use up all mails that a person can get, as then no other wager could remind them.
ALTER TABLE participants ADD COLUMN result_mail_at INTEGER;
-- 0: started after the result was known, so nobody wins or loses anything in it
ALTER TABLE rounds ADD COLUMN counts INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN mail_result INTEGER NOT NULL DEFAULT 1;
-- Which mails the link in it turns off
ALTER TABLE sent_mails ADD COLUMN kind TEXT NOT NULL DEFAULT 'invitation' CHECK (kind IN ('invitation', 'result'));

CREATE TABLE claim_versions (                   -- the texts that a change has replaced to which all have agreed
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  version INTEGER NOT NULL,                     -- that of the claim until then
  text TEXT NOT NULL,
  details TEXT NOT NULL,
  labels TEXT NOT NULL,                         -- JSON, in the order of the outcomes
  replaced_at INTEGER NOT NULL,
  PRIMARY KEY (claim_id, version)
) STRICT, WITHOUT ROWID;

-- The claim in which the log of a participant goes on, after they have made a copy
ALTER TABLE participants ADD COLUMN log_moved_to TEXT REFERENCES claims ON DELETE SET NULL;
CREATE INDEX participants_log_moved_to ON participants (log_moved_to) WHERE log_moved_to IS NOT NULL;

-- For an entry that is here only because the log goes on in a copy, or has come back from one: the claim in which the
-- user has entered it (null if that is this one), and the id that it had there, which keeps the order within a second.
-- No foreign key: that claim can be deleted while its entries go on
ALTER TABLE entries ADD COLUMN entered_in TEXT;
ALTER TABLE entries ADD COLUMN entered_as INTEGER;

ALTER TABLE participants ADD COLUMN left_at INTEGER;

-- SHA-256 of the usernames that were changed or whose account was deleted, without a time
CREATE TABLE former_usernames (
  name_hash BLOB PRIMARY KEY
) STRICT, WITHOUT ROWID;

CREATE TABLE pictures (                          -- see "Profile pictures"
  user_id INTEGER NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
  id TEXT PRIMARY KEY,                           -- random, another one for each picture
  jpeg BLOB NOT NULL
) STRICT;

CREATE TABLE guest_links (                       -- see "Guests who get an account"
  token TEXT PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  user_id INTEGER REFERENCES users ON DELETE CASCADE  -- who has used it
) STRICT, WITHOUT ROWID;

CREATE TABLE link_mails (                        -- see "Links by mail"
  sender_hash BLOB,                              -- as in sent_mails; only for a day
  address_hash BLOB NOT NULL,
  token_hash BLOB NOT NULL UNIQUE,               -- of the link that refuses more of them
  sent_at INTEGER NOT NULL
) STRICT;
CREATE TABLE refused_addresses (address_hash BLOB PRIMARY KEY) STRICT, WITHOUT ROWID;

-- Mails that deleted accounts have got. They count for the limits, for a day.
CREATE TABLE forgotten_mails (
  address_hash BLOB,                            -- as in given_invitations; null: not a mail with a code
  sent_at INTEGER NOT NULL
) STRICT;
CREATE INDEX forgotten_mails_address ON forgotten_mails (address_hash, sent_at);
```

- Participants join in the order of their ids.
- **Versions.** The version of a claim that somebody sees is `claims.version` plus their own
  `participants.version`. A private entry, or new numbers for a waiting round, raise only the second one.
  Otherwise the others would notice them, and their own changes would be refused as a conflict. Whoever joins
  starts with a random one: somebody who leaves and joins again must not get a version that an old page knows.
- After a round was withdrawn, there can be another one, also with the number 1. So requests that start or end a round, answer it or
  leave it must have the version of the claim that the user has seen.

### Invitations

- One invitation is one place in the round, for one person. It has its own link
  `/join#<token>`, works once and for 7 days. The owner
  can copy the link again, renew it, or withdraw it. A renewed invitation has a new link and 7 new days, and
  the old link ends. With one link for everybody the server could not know who is missing, so it could not
  reveal the round by itself.
- The form for one more person has the same field as a new wager (`PeopleField`): it finds the people whom the user knows,
  and offers for whatever else is typed a guest, a link, a username or a mail, each in words. So a typed first name
  cannot reach a stranger with that username by accident.
- People with whom the user has had a wager can be picked from a list, by display name: "Bob (bob778)". The
  username must be there too, wherever somebody chooses or accepts a person: a display name is not unique,
  so anybody can call themselves Bob. In a wager the display name is enough, unless two people have the same.
  Only a username finds somebody new, so nobody can look for strangers by their name. The list has those with
  whom the user was in a wager that has started, the latest first, and nobody whom the user has blocked. It does not
  show who has blocked the user.
- For a username that nobody has, the answer says so, also when it is typed (`POST /people/lookup`): two people who sit together
  must notice a typing mistake. A former name is one that nobody has. After 20 wrong ones in a day (in memory, for each
  account), the server only finds people with whom the user is connected, or one could try out many. It does not tell of a block.
- For an address, the answer is the same whether or not it has an account. The label is the username or name as typed. For an
  address, the user must type a name too, as it is not stored and the others must not see it. Old ones are "Invited by email".
- **A link is for a person, not for a wager.** Whoever joins with the link for a name also takes over all wagers in which the
  inviter has a guest of the same name (`guest` in the answer of the lookup), and sees them before. This is not so for a
  username: that is no name of a guest.
- **"Enter their numbers myself"**: in the request for the own answer (`PUT .../answer`), a guest can have the id of an
  `invitation` instead of a name. In one step, the invitation goes, a guest with its label comes, and the round starts if
  nobody else is missing. A link that worked becomes that of the guest, with the same token: the lookup of the invitation says
  `answered` then, and the page `/join#<token>` shows that of a guest. An invitation by username cannot be answered so. For an
  address it is the same whether or not it has an account; that account loses the invitation on its start page.
- An invitation by email address: the browser sends the link with `POST /links/mail` right after it, see
  [Links by mail](#links-by-mail). If the address has an account, that gets the usual mail instead, and only one.
- Mails are sent after the answer, so its duration says nothing about the address. Each invitation waits in the
  database for the decision about a mail, also a link or one to an unknown address, which gets none.
- The link shows who invites. The claim is visible after logging in, together with the
  participants of the waiting round, and the unit, but without numbers
  and max bets. The browser keeps the token during the login.
- The start page of an invited account shows who invites and until when, but not the claim: anybody who
  knows a username can invite.
- An invitation that is unknown, used, declined, withdrawn or too old gives one and the same answer (410).
- Whoever opens the link first takes the place, also with another account than the invited one. The id of
  an invitation, from the start page, works only for the invited account.
- Joining and submitting are one step: numbers, max bet, optional note. The request names the `terms` that
  the lookup gave, a hash of text, details, unit and labels, and fails if they changed in the meantime. The
  version of the claim would not do: it changes with every person who joins.
- Whoever has joined and sends the request again, as the answer was lost, gets the claim. A second
  invitation to the same claim is refused.
- Declining a link needs no login: nobody should have to create an account to say no.

### Who sees the display name and the picture

- Two users are **connected** if they share a group, or were both in a wager that has started. They see each other's
  display name and picture. Everybody else sees the username, wherever there is a person: in invitations, behind links, in a
  wager that a group sees, in the list of blocked people.
- Open invitations and wagers that wait do not connect: anybody can make them, and a display name can say anything.
- To leave the only common group disconnects, unless there was a wager. A block changes nothing.
- The rule is `connected` in `internal/store/connections.go`, for all answers. `claims.PersonFor` and `hideNames` use it.
- An open invitation by username has both: what was typed (`label`), and the display name if the viewer may see it (`name`).
  An invitation by address or link never does: it does not tell whether there is an account.

### Profile pictures

- Without a picture, a face shows the initials. Guests have none.
- Seen by whoever is [connected](#who-sees-the-display-name-and-the-picture) with the user. For everybody else,
  `GET /pictures/{id}` answers "not found".
- The browser cuts out the middle and makes it 256 x 256 pixels. The server takes only a small square JPEG and encodes
  it again, so nothing goes along that a camera has added, such as the place (`internal/pictures`).
- Each picture has another id, so browsers keep it for a week. It is in the export, and goes with the account.

### Links by mail

`POST /links/mail` sends a link that the user has made, of an invitation or of a guest, to an address. Without limits this
would be a way to bother strangers, and the mail server would soon count as a source of spam. So:

- The mail has nothing in it that the user has typed: only their username (letters, digits, `_`), what this site is, and
  the link. No text of the wager, no name of the guest.
- 10 a day for one user, 2 a day to one address from all users together, 20 a day for one client address (in memory). They
  count for the 500 mails of a day, and stop at 300, so that there is room for logins.
- Each mail has a link `/invitations#address.<token>` with which its owner refuses all others, from everybody and for
  good, without an account. It works for 90 days. After that, `mail_refused` tells the user to send the link themselves.
- The answer is the same whether the address has an account or not, and the mail goes out after it. An owner who has blocked the
  user, or wants no mails about invitations, gets none, and the user does not learn it. A stop of the server waits for
  mails that are on their way.
- Stored are hashes only: `link_mails` (sender for a day, address for 90 days) and `refused_addresses`. The hash of the
  address has no key, as it must be the same after a restart; so whoever has the database can try out an address.
- Codes for a login go to anybody's address too. For these there is a limit of 12 a day to one address, next to that of 3 an
  hour.

### Guests who get an account

- The owner of the wagers makes a link `/guest#<token>` for one guest name, and sends it. It works for 7 days and for one
  account. The same link comes again as long as it works, with 7 new days: it may be with the guest already. A `fresh` one
  ends it, for a link that somebody else has got.
- Right after a guest was added, the page of the wager shows the link: the guest can join later, or never. In the step for the
  guest there is an optional email address, to which it goes.
- Without a login, the page only says who has sent it. After it, the user sees the name of the guest and each wager with its day, the
  others in it and what was typed for the guest, so that nobody takes over somebody else's by mistake. Then they accept, or say
  "These are not mine": that ends the link, and the owner gets a notice (`not_mine`). The guest stays. The owner does not have to
  confirm anything.
- They take the place of the guest in all wagers of this owner with that name (without regard to case): numbers, results
  and payments are theirs, count in their statistics, and the owner does not speak for them any more. In a waiting round,
  the owner does not see their numbers any more. This cannot be undone.
- Wagers in which the user takes part already keep the guest.
- Guests of other owners do not change, also with the same name. Each owner sends an own link, whatever the name of the
  guest is there. The account can accept all of them, at any time.
- A round that waits: with "Invite someone else", the owner types the numbers of a guest on the same page as in a new wager
  (`PUT …/answer`), or makes a link (an invitation of the kind `link`), with which they answer themselves. For people
  whom the user knows to have an account, the page folds the link: they see the invitation in the app.

### Rounds

- **A wager has one round**, which can be made only once. Another one is refused (`has_round`), also after the first was
  cancelled: whoever wants to bet again copies the wager, see [Again](#copy-leave-delete). Only if the round has ended without a start can
  there be another one, as the claim is a prediction again.
- The round waits for its open invitations. The owner starts or withdraws it, invites and renews.
- In the API, `rounds` has the round once it is revealed; until then it is in `waiting`.
- Until it is revealed, the API shows of the others only that they are ready, and who was invited but has not answered or
  does not take part. The owner also sees the guests' numbers, which they typed themselves. The max bets are hidden too:
  the user sees only their own, not the lowest one.
- Private entries and their notes are never visible to others, also not after the round is revealed.
- The display name stands for a person, or else the username. Participants also have the username.
- Before that, everybody can replace their numbers or withdraw. After that, nothing changes. The owner
  cannot leave the round, only withdraw it. Numbers that had to wait for a connection were made at the
  earliest when the round was created.
- What a participant asks for and what can start or end the round names the version they have seen (start, withdraw
  the round or an invitation, leave), or the `terms` (join).
  To withdraw an invitation, the browser also says what the user expects of the round (`then`): another one can have
  expired since, which changes no version. If something else would happen, nothing does.
- It is revealed as soon as nobody is missing and at least two take part. The owner can start it earlier with those who are ready, at least two. If nobody is missing but
  fewer than two take part, or if the owner withdraws it, the round ends: it is deleted, and the
  numbers of the owner become a private entry. All others leave the claim again, together with what they submitted.
- An invitation that is declined, withdrawn or older than 7 days is not missing any more. If it was the last one,
  the round is revealed or ends; for one that is too old, the server looks every hour. By the earlier of two
  readings of the clock, so it can take two hours, in which the inviter can still renew the invitation.
- The owner gets a **notice** then (`GET /tasks`): who does not take part, or has not answered in time, also if the round goes on
  without them. It stays until the owner closes it (`DELETE /notices/{id}`), invites the same name to the claim again, or deletes the
  claim. An invitation from somebody who is blocked expires like any other, so the notice does not show the block.
- The lists have who is invited and has not answered (`invited`), so that they are at the table and count in "open". The username
  is there only if one was typed. An address never leads to an account.
- In an answer of the owner, a guest who is not named keeps the numbers;
  `without` has the ids of those who do not take part any more.
- "At risk" is the lowest max bet of the round, or the user's own max bet while it waits (`atRisk`). It is 0 if the round
  does not count.
- A round with guests only is revealed at once.
- While the round waits, there can be no result and no proposal of one: nobody has a wager yet. If the event
  has happened already, the owner withdraws the round, or starts it, and then sets or proposes the result.

### Proposals

One mechanism for everything that needs the others. All who have an account and a wager vote; while the round
waits, those who have answered, about a change of the text and about `share`. The proposer's vote is a yes. One no closes the proposal, except for a result. The
proposer can withdraw it. If nobody else has a vote, it is accepted at once, and `PUT /claims/{id}/result` does the same.
The kind `share` is described in [Sharing](#sharing), `link` in [Public link](#public-link).

A proposal does not change. A vote names its id, so a late yes never confirms another one: that is an error (410), as
after a decision. What was decided, withdrawn or replaced is deleted.

| Kind     | Who can propose     | Voters              | Silence for 7 days |
| -------- | ------------------- | ------------------- | ------------------ |
| `result` | any participant     | all                 | consent            |
| `cancel` | any participant     | all                 | no consent         |
| `change` | any participant     | all with an account | consent            |
| `share`  | a member of a group | all with an account | consent            |

**Result**

- A no makes the wager "disputed". It ends when the person changes their vote, or when a new
  proposal replaces the old one (anybody can make it). A new proposal starts new votes and 7 new
  days. A result that nobody disputes cannot be replaced, only withdrawn.
- All see who has said yes or no.
- Silence never counts for a person who has once voted no on a result of this claim, also if that proposal was
  withdrawn or they have changed the vote. For all others a new proposal is a new question, whatever they have said
  before.
- A round that was revealed after the result became known does not count, unless the proposer chooses that it
  counts (`allRounds`): no score, no payout (`counts = 0`). The page says so, also before a yes. Silence is
  consent to a result that leaves it out, but not (`explicit`) to one that counts it, and not to a correction of a
  confirmed result. With guests only, it always counts.
- Until all agree to a correction, the confirmed result counts. A no to a correction does not change that.
- The reminder goes out after 5 days to those who did not vote, but not during a dispute. When a dispute has ended,
  everybody who has not voted gets a new one. Silence is a yes after
  7 days, and at the earliest 2 days after the reminder to this person: so it is also after a stop of the server.
  If the mail server cannot be reached, or a limit forbids the mail, the reminder waits, and the silence does not count.
  If the mailbox is refused, or nobody knows whether the mail has arrived, it goes out again in the next two runs:
  rather twice than not at all. After three tries it counts as sent, as a dead address must not hold up the others for
  good. A crash while the mail is sent also counts as sent. Whoever wants
  no such mails gets none; there the time counts from when it would have been sent. A [block](#blocking) changes nothing here.
- The server looks once an hour, by the earlier of two readings of the clock.
- `set_at` and `made_at` of the result are those of the proposal. What counts for the numbers is `known_at`, as
  [without others](#date-of-the-result).
- Private log entries stay possible all the time.

**Cancel** the round after it has started (`rounds.cancelled_at`), for good.

- All with an account have to say yes, within 7 days (`endsAt`). One no, or the end of that time, deletes the
  proposal: also a yes that comes after that, or the end of an account, does not cancel the round if the server has not yet
  looked. So nobody can keep an old yes and use it when it is clear who wins. If nobody else has an
  account, it is cancelled at once; the page asks first. There are no mails about it: the start page has it.
- There can be one such proposal per claim at a time (`cancel_proposed`), and none together with one to change the
  text (`change_proposed`) or who sees the wager (`share_proposed`); the page says what comes first.
- The round stays visible with all numbers, but pays nothing: no Brier score, no payout, not in
  the settlements, in `atRisk` or in the statistics of payouts. In a request, `counts` of the round is false.
- **The numbers stay entries of each person's log**, in the chart, and in the own time-weighted score and the
  calibration: they were what the person thought. Else a bad prediction could be removed with the wager.
- Together with a result: not while one is proposed or disputed, as the others agree to what it pays.
  A proposed result ends an open proposal to cancel: that was an answer from before somebody knew who wins. After a
  confirmed result it is possible: everybody has to say yes anyway, as for a correction.
  Then nobody has to pay, and what was paid goes back.
- The claim is still a wager with the same people. There is no other round: whoever wants to bet again copies the wager.
  They still agree on the result, which decides about their own scores.
- If somebody deletes the account during the vote, their answer is not needed any more. If nobody with an account is
  left, it is not cancelled.

**Change** of text, details or labels: the owner changes them freely until another person with an
account has submitted numbers. New people also accept the present text by joining. The set of outcomes stays fixed, as [without others](#predictions-and-wagers). The expected date is
no part of the wager: the owner can always change it.

- After that, any participant proposes the whole new text (`PATCH` answers `needs_others`), with the version of the claim
  that they have seen. All with an account are asked, also those who only wait for a round: they have entered
  their numbers for the present text. Whoever joins while the proposal is open accepts the present text by that, and is
  asked about the new one too. `terms` lets nobody join with a text that they have not seen.
- Silence is a yes, with the same mails and times as for a result, also of somebody who has once said no to a result.
  Proposals from before 2026-12-27 still need a yes of all within 7 days (`explicit`, `endsAt`).
- One no or a proposed result end it, as for `cancel`: a result is about the text that people have bet on.
  Nor can it be proposed while a result is proposed or disputed, or while it is proposed to cancel the round.
- It neither holds up a round that waits nor starts it. Whoever leaves the round is not asked any more. If only one person with an account is left, the proposal ends without a change:
  that person is free to edit.
- It is also possible after a confirmed result. Stored scores, payouts and settlements stay as they are, although the text
  and the names of the outcomes decide who gets the rest of a payout. Only a correction calculates them anew.
- Each replaced text stays visible to all participants (`versions`, table `claim_versions`). What the owner has changed
  alone is not kept, as nobody else has agreed to it, and a draft is nobody else's business.
- An edit that has waited for a connection never undoes a change: a new day is applied to the new text, for anything else
  the user decides.

### Correction and payments

- Settlements are calculated from everyone's payouts. When the result is corrected, declared
  invalid or cleared, or the round is cancelled, those that are received stay as they are. They are added to the payouts,
  and the rest is what is still to pay. So nothing is paid twice, and a payment that was too high comes back. Without a
  result, nothing is still to pay.
- Whoever gets the money marks a settlement as received, and can undo it. The owner does it if that is a guest. If the
  account is deleted, whoever pays can do it, or the owner. Nobody has to confirm anything.
- Undoing makes it open again and leaves the payments of the others alone, unless two open ones could be one then, after
  a correction: in that case all open ones are calculated anew.
- If a correction has replaced a settlement in the meantime, marking it fails (`payment_over`). Marking needs a connection.
- "Open payments" (`/payments`) groups by person and unit, separately for "you owe" and "you get". It never offsets one
  against the other. Guests are grouped by name.
- `GET /payments` has in a list of its own (`forOthers`) the open payments between others that only the owner can mark: to
  a guest, or to a deleted account if whoever pays has no account either. `GET /tasks` counts them apart from what the
  owner owes and gets.

### Public link

Whoever has the link of a claim reads it without an account, for example Paul, a guest in it. One link for each claim.

- **Consent**: a proposal of the kind `link`. All with an account have to say yes within 7 days; silence does not count, and
  there is no mail. If nobody else has an account, the link is there at once. Guests cannot agree, so the form says to
  ask them. Like `share`, it is not possible beside another open question about the claim, or while a round waits.
- **End and replace**: each participant with an account, alone and at any time (`DELETE`, `POST /claims/{id}/link`). A new link after
  the end needs the consent of all again. The random part is new each time, and the old one never works again.
- **It ends by itself** when somebody else with an account joins or takes over a guest, as they have not agreed.
- **What it shows** (`PublicView`) is a type of its own and not a claim with things left out, so that nothing new gets public
  unseen. It has the present state: text, details, earlier texts since there is a link, outcomes, result, payments, whether a
  result is proposed, and the numbers with their times: the log of a prediction, only the round of a wager. The people have the
  display name or the name of the guest. Whoever has only a username is "Person 2", and so is a deleted account. Ids start from 1.
  No usernames, pictures, groups, votes, or who is a guest.
- **Notes** are only in it if the user wants that, and only while nobody else with an account takes part.
- **While a round waits** (the link was there before), only the text is in it.
- **A reminder**: in all lists, whatever others can read too has a picture: a globe with a public link, else people if a group
  sees the wager or the log of the user (`seenBy` in `ClaimSummary`). To take part in a wager does not count, as everybody in it
  knows that. The page and the details beside the table say it in words too.
- **Copied at once**: the click that makes or replaces a link also copies it (`clipboard.ts`). If the others have to agree, there is none yet
  at that click, and nobody gets something into their clipboard unasked: the page says that it is in "Details".
- **The preview in a chat**: the server fills the text, the names with their last numbers and the state into `public.html`
  (`claims/preview.go`, `web/web.go`), in the language of the owner. It has nothing that the page does not show, and never a note. A chat
  can keep it, so the form for the link says so. A link that has ended has a general preview.
- **The page** is `/public/<token>`. The token is in the path as the server needs it for the preview; its own log never has it. The page sends it
  to `POST /links/lookup` in the body. The first links were `/public#<token>` and still work. The server sends `X-Robots-Tag: noindex` for it. It is the same with and without a login, asks again
  each minute while somebody sees it, and keeps no copy on the device.

### Copy, leave, delete

- **Copy** (`may.copy`): a new private claim with text, details, outcomes and expected day, for whoever has a wager that
  has started, as long as there is no result. Else nothing would be left in the original, or the score would be
  gone until the copy has a result too. Two requests with the same key make one copy.
  - The private entries of the user move there. The numbers of the wager are copied with note and both
    times, and stay in the original as part of the wager.
  - The log in the original is closed then (`log_moved_to`): it takes no private entry (`log_moved`), and has no score. The
    statistics have the payout of the original, and the score and all numbers of the copy, so nothing counts twice.
  - The round, payments, result and votes of the original go on as before, for the user too. Both claims get their results on
    their own. The earlier texts stay with the original.
  - Only the user sees the way between the two, in both directions (`logMovedTo`, `copyOf`). A second copy is made from where
    the log is.
  - If the copy is deleted, the log is in the original again, with all entries that the user has not made in the copy
    itself: those from before it. Each entry knows in
    which claim it was made (`entered_in`), so this also works through several copies. If the log had gone on in a further
    copy already, it stays there, and the original points to that one. The question before deleting says which it is.
  - Entries of the same second keep their order on every way (`entered_as`), as the last one counts.
- **Again**: a wager that has started, and a prediction with a result, also "no valid result", can start anew. That is an ordinary new claim: the server knows no
  tie between the two, and the first one does not change. `askAgain` in the claim has the participants to fill in, or null
  for a prediction without a result. It has everybody in the wager, also if it is cancelled, except
  - whoever has left, as they do not want to be asked, and deleted accounts;
  - whom the user has blocked. Somebody who has blocked the user is in it: nothing may tell about that, and the invitation
    arrives nowhere, like any other;
  - the guests, unless the user is the owner, who speaks for them.
    Invitations are limited and checked when they are sent, as always.
- **Leave** (`may.leave`): for whoever has a wager that has started, if somebody else has an account. Before that
  one leaves or withdraws the round, and alone one deletes the wager. A second time changes nothing.
  - The wager is only in the list "Left" then, and on the start page only if the user has not answered to a proposal.
    There is no mail when the expected day has come.
  - The wager stays valid: the user still sees them, is asked and gets mails about results, cancelling
    and another text, can propose these, marks payments and makes private entries. The statistics count the wager.
  - The others see who has left (`leftAt`), in "Details".
  - The owner stays the owner. If the account of the owner is deleted, those who have not left come first.
  - **Come back** undoes it. The link of an invitation to a wager that the user
    has left leads to the wager, where they can come back.
- **Delete**: only while no other person with an account takes part. Open invitations end.
- **Account deletion**: claims without another account are deleted. In the others the participant
  becomes "Deleted account": their submission to a waiting round, their notes and private entries are
  deleted, their votes are removed, and everything that waited for them is checked again. The first other
  person who joined becomes the owner. Whoever has only answered the waiting round leaves the claim. Whoever has left the wager comes last. If nobody else is left, the claim is deleted.
  If it was the owner, the guests leave the claim if the round waits:
  nobody else has typed their numbers or may see them. The invitation with which the person had joined is
  deleted, as it can have the username. One that they have not used stays until the round starts or ends: the
  inviter has typed the name, and must not find out that there was an account.
  The open invitations that the person has made go from the start pages and cause no mail, as nobody can say whom
  they are from.
  Their links still work, without a name, and the new owner can renew them: then they come from the new owner.

### Notifications

Code that causes something that a user has to hear of calls `Tx.Notify` (or `Tx.NotifyDue` for the expected days) in the
transaction of that change. It says what has happened and to whom, not how the person hears of it. This writes one row in
`notifications`, so the change and the notification are saved together or not at all. The request waits for no mail.

The goroutines of `reminders` take the rows that wait and decide then, from the settings of the person, the limits and how
things are by then, whether a mail goes out. A row goes with what it is about: the proposal, the invitation or the claim.

**The outbox:** codes, notices about the security of an account and invitations to an email address are not
notifications: their text is made at once, saved in `outbox` in the transaction of what causes them, and sent beside the
request (`server/internal/auth/outbox.go`). A row goes once the mail is sent, or may have arrived, so none goes twice
(except after a crash in the middle of a send). Codes have their own lanes, so they never wait behind other mails. A
request for a code waits up to 3 seconds, so that the page can say that it has failed, and then nothing is tried again.
Everything else is tried again, ever more rarely: a code for 15 minutes, an invitation for a day, a notice for 3 days.
Invitations are never waited for: the time of the answer would tell who has an account. The command line sends its notice
itself, as whoever runs it wants to see the result.

```sql
CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  -- one of these four
  proposal_id INTEGER REFERENCES proposals ON DELETE CASCADE,
  invitation_id INTEGER REFERENCES invitations ON DELETE CASCADE,
  group_invitation_id INTEGER REFERENCES group_invitations ON DELETE CASCADE,
  claim_id TEXT REFERENCES claims ON DELETE CASCADE, -- the expected day of a result has come
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE,
  expected_on TEXT,
  is_reminder INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  mail_done_at INTEGER,                              -- sent, or not wanted; null: the mail waits
  mail_tries INTEGER NOT NULL DEFAULT 0,
  read_at INTEGER                                    -- opened or marked in the app; null: unread
) STRICT;
```

**In the app:** `GET /api/notifications` gives the latest 50 unread ones that still ask for something. What is answered or
over is left out, as is a first proposal notification once its reminder is there, and an invitation from somebody who is
blocked. Proposals of a blocked person stay: silence can count as a yes to them. A notification stays unread until the
user opens it on `/notifications` or marks it there (`POST /api/notifications/read` with the ids). The menu button has a
dot as long as there is an unread one; an open page asks each minute. They cannot be turned off.

**Read ones:** marking copies the notification to `read_notifications`, as the original goes with what it is about. The
page lists them on request (`GET /api/notifications/read`, at most 100), without those of claims in which the user no
longer takes part and invitations from a blocked person. An hourly job deletes them 30 days after they were read. A
deleted claim takes them with it.

**On devices (Web Push):** `server/internal/push`, without a library (RFC 8030, 8291, 8292). One switch on the Account
page for each device; the subscription goes with the session (`push_subscriptions`). The key of the server is made at
first use and kept in `push_key`. Every 10 seconds the server takes what waits (`notifications.push_done_at` null) and
sends what the list in the app shows as new: once, without retries, not after a day, at most 30 a day for each user. The
message says who and what kind, never the claim. The server sends only to public IP addresses and follows no redirect,
since users say where it sends to. `public/push-sw.js` is the part of the service worker that shows it.
API: `POST /api/push/state`, `PUT` and `DELETE /api/push/subscription`.

Whether the mail of an expected day has gone out is in `reminders`, which also has the link that turns such mails off.

### Mails and limits

- Invitation to a wager; result proposed, and its reminder; expected date. Each of the
  three kinds can be turned off. Mails contain the sender's username and a link, never the claim, the outcome or a
  display name: anybody could use them to write something to a stranger.
- The mail about a result, another text or a group says whether silence is a yes for this person, but not the text or the
  name of the group: these can say anything. The link in it turns only this kind off
  (`/results#<token>`). After a proposal, nobody gets a reminder of the expected date.
- The mail about an invitation has the link `/join#<token>`, and one that turns such mails off without a login,
  for 90 days (`/invitations#<token>`, after a click there, as with reminders). A change of the address ends the
  second one, but not the first: it is the link that the inviter has too.
- Every mail ends with `mail.Footer`: what the site is, why the person got the mail, privacy, contact, and last how to turn
  such mails off, or that this is not possible. Codes are safe to ignore; mails about the security of an account do not say so.
- Mails that can be turned off have `List-Unsubscribe` and `List-Unsubscribe-Post` (RFC 8058) with
  `/api/unsubscribe/<kind>/<token>`. A POST turns them off, also from another site. A GET only leads to the page of the link in
  the mail, as virus scanners open addresses. The token is the one of that link. The log has only the pattern of the address.
- `Reply-To` is `HOWSURE_CONTACT`.
- 20 invitations per day and user, links and renewed ones included, whatever becomes of them. All mails that one
  user causes to others: 50 per day. All mails that one person gets because of others: 10 per day, from however
  many accounts. Beyond that, or if the site has no more mails for the day, the item is only on the start page; only
  the reminder to vote waits for the next day.
  About the result of one claim, a person gets one mail in 24 hours at most, a reminder included, which then waits.
  The inviter hears only of the first limit: the others would tell who has an account.
- Both limits of the sender, and that of mails with a code, belong to the address, or somebody could delete the
  account and start again. So a hash of the address stays for a day after a deletion, with the times. Its key is
  only in the memory of the server: with the database alone, nobody can try out addresses. After a restart, the
  limits start again. A block ends with the account; the limit of 10 mails helps then.
- A mail is noted as sent before it is sent, as with reminders: after a crash there is none rather than two. If
  the mail server fails, the next run tries again, at the latest after an hour, until the invitation ends. Each
  run takes them in another order, so that a few that always fail do not hold up the others. For a stop, the same
  holds as with reminders.
- The mail names the time at which the link ends, as it can be a late one.
- The hash of who has caused a mail is deleted after a day, and the rest of its row after 90 days. The time
  for the limit of one claim (`result_mail_at`) is deleted after a day too.
- Whoever joins after noon UTC of the expected day gets no reminder for it.
- Blocking: see [below](#blocking).
- To block an unknown username is an error (404). That tells who exists, but so does choosing a username. With
  the same answer in all cases, nobody would notice a typing error.
- The start page lists what waits for the user: invitations, all proposals, disputes, results
  that are due, and how many payments are open. It also lists the wagers that wait for others. Among the results that are due are
  no claims with a proposal. The reminder of the expected date goes to the same people.

### Blocking

**A block stops only what is new. What the user has agreed to goes on as before.**

| From a blocked person                        | Mail | App and push | Start page |
| -------------------------------------------- | ---- | ------------ | ---------- |
| Invitation to a wager or a group             | no   | no           | no         |
| Link to the email address of the user        | no   | –            | –          |
| Proposal in a common wager, and its reminder | yes  | yes          | yes        |

- **Why proposals come through:** silence is a yes to a result after 7 days. Without word of it, the user could lose a
  wager and never know. So do not add a block condition to `NextProposalMail` or to the proposals in `NotificationsOf`.
- An invitation that was open before the block is hidden too: the user has not agreed to it. If the user stops blocking, it
  is there again.
- The other person sees no difference. Their invitations wait for 7 days, like all that nobody answers.
- A link that the user opens works in any case. If it did not, the sender could find out by asking, and the user has opened
  it on purpose.
- The mails about results can be turned off, and push for each device. The limits for mails and push hold here as well.
- In groups, a block changes only the invitation: see [Groups](#groups).

### API

| Request                                               | Does                                               |
| ----------------------------------------------------- | -------------------------------------------------- |
| `GET /tasks`                                          | Also invitations, waiting rounds, votes, payments  |
| `POST /claims/{id}/rounds`                            | Also with invitations and groups; only once        |
| `PUT /claims/{id}/rounds/{n}/answer`                  | Submit or replace own numbers (owner: and guests)  |
| `DELETE /claims/{id}/rounds/{n}/answer?version=`      | Leave it before the start                          |
| `POST /claims/{id}/rounds/{n}/start`                  | Reveal without the missing people                  |
| `DELETE /claims/{id}/rounds/{n}?version=`             | Withdraw a waiting round                           |
| `POST /claims/{id}/invitations`                       | One more place while a round waits                 |
| `POST`, `DELETE /claims/{id}/invitations/{i}`         | Renew; withdraw (version, and what then happens)   |
| `POST /invitations/lookup`                            | Token: who invites; logged in: also the claim      |
| `POST /invitations/join`                              | Token or id, with `terms` and numbers              |
| `POST /invitations/decline`                           | Token, or id with a login                          |
| `POST /claims/{id}/proposals`                         | A result, to cancel, a text, a group or a link     |
| `PUT /claims/{id}/proposals/{p}/vote`                 | Agree or not                                       |
| `DELETE /claims/{id}/proposals/{p}`                   | Withdraw                                           |
| `POST`, `DELETE /claims/{id}/link`                    | Replace the public link; end it                    |
| `POST /links/lookup`                                  | Token: a claim for the public; needs no login      |
| `PUT`, `DELETE /claims/{id}/settlements/{s}/received` | Mark a payment; undo                               |
| `POST /claims/{id}/copy`                              | Returns the new id; `key` as for a new claim       |
| `POST`, `DELETE /claims/{id}/leave`                   | Leave, with `version`; come back                   |
| `GET /payments`                                       | Open payments                                      |
| `POST /invitations/off`, `/results/off`               | Token from the link in a mail; needs no login      |
| `POST /guests/link`                                   | Name of a guest: the link for them                 |
| `POST /links/mail`                                    | Sends such a link, or an invitation, to an address |
| `POST /guests/lookup`, `/guests/accept`               | Token                                              |
| `GET /pictures`, `/pictures/{id}`                     | Pictures that the user can see                     |
| `PUT`, `DELETE /me/picture`                           | The own one                                        |
| `GET /people`                                         | People of earlier wagers                           |
| `POST /people/lookup`                                 | Whether somebody has a username                    |
| `GET /blocks`, `PUT`, `DELETE /blocks/{username}`     | Blocked users; each returns all of them            |

Tokens travel in the body, never in a path, so they do not reach server logs.

### Screens

- **The form of a wager** has "+ Another person" (here, without an account, as before) and "+ Invite someone": for
  each one the kind (username, email address, guest) as separate choices, the text, and the people of earlier
  wagers to pick from. The first row for a guest goes away if it is empty, so a wager with guests only needs no more
  steps. The amount is the user's own and that of the guests.
- **Page of a claim**, "Now", of a waiting round: first those who are missing, with "No numbers yet", then the
  others with "Ready, numbers hidden", "Not taking part" or their numbers if the user may see them. For whoever manages the round, each
  missing person has the link (copy, or share where the browser can), until when it works, "New link" and
  "Withdraw". Below: "Invite someone else", "Withdraw the wager", or for the others "Do not take part any more".
  At the bottom: "Change my numbers" and "Start without ...". No private entry while a round waits, as it would be
  easy to take one for the answer; the page says so. The server takes one all the same: it harms nobody, and one that was
  made on a device before the round must not be lost. While own numbers still wait on the device, one can neither
  start nor withdraw an invitation, as the round would start with the old ones. The status line says "Participants see it".
- That page looks for answers of the others every 20 seconds, and when it is looked at again. If no answer comes,
  nothing changes on it. What arrives while a form is open is only shown after it. A question ("Start without Chau?") keeps the state that it was asked for: if that has changed, nothing
  happens, and the page shows the new state. The user decides again.
- **A wager with others who have an account** has the same "Resolve", but it opens a form that asks the others. The form
  shows for each choice what follows: who pays whom (`proposals.ts`, calculated as on the server), whether the wager started
  too late and so does not count, with the choice to count it, and what silence means.
- **Every question to all** (a result, another text, cancelling, sharing with a group) works the same way. Whoever has not
  answered sees it instead of the wager when they arrive: only what changes or what follows (`WhatIsProposed.tsx`), what
  silence means, "Agree", "I do not agree", and a link to the whole wager. An answer counts at once, without another
  question. On the whole wager, a card on top (`ProposalCard.tsx`) has the same with the answers of all, "Answer the
  question" or "Change my answer", and "Withdraw the proposal". Whoever has left the wager sees the whole wager first.
  The vote names the proposal that it was given for: if another one has taken its place, the page shows it, and nothing
  is sent again. "Correct the result" and "Propose something else" are on the whole wager and lead to the same form.
- **Cancelling** starts from the wager, in "Log". The question says who has to agree, who bet how much, and after a result what each person loses or wins with it and who pays whom then. All
  have to agree, and silence does not count. It needs a connection.
- **Another text** is proposed with "Propose a change" in "More": claim, details, and the names of the outcomes. Below
  the fields, "What changes" has "Now" and "Proposed" for each field that is different, and nothing for the others. The
  same is in the question. "Details" lists "Earlier texts", the
  newest first, with the time until when each was valid. For each outcome with another name it says which own numbers, and
  which result, have that name then, and warns if it is the present name of another outcome. Drafts with numbers or a chosen
  outcome do not come back under other names. "Edit" of the owner only has the day then, and says so.
- If somebody else has been faster while the form was open, it closes, and the page says that nothing was sent. If a
  proposal is still possible, the form stays open with the present state and the choices of the user.
- The status line says what others have done since the last look: proposed, agreed, disputed, withdrawn, or that the
  result counts now. While a proposal is open the page looks every 20 seconds, else when it is looked at again.
- **`/join`** shows who invites and, after the login, the claim, who takes part, and the unit; then numbers, amount
  and note in one step. "Do not take part" works without a login. It has texts for a link that does not work any
  more, for a claim that has changed since it was shown (what was typed stays), for whoever takes part already, and
  for the own link. If the answer to a first try was lost and the user has changed the numbers since, "Change my
  numbers" opens with the new ones. What cannot be sent any more is shown until the user leaves the page.
- **Answering** changes the own numbers, amount and note of a waiting round, and those of the own guests
  (`may.addGuests`). Without a connection, a new answer replaces
  the one that still waits on the device, and the form starts from that. An answer that comes after the start is shown as
  not saved. The owner can add guests, or
  take them out. None of them is in it before the owner says so.
- **"Log"** has the wager: the numbers and notes of each person, their amount if they were ready to
  bet more than counts, and after a result what they win or lose with their score; and the private entries.

- **Start page**: first the invitations: who invites, until when, "Look at the invitation" and "Block".
  An invitation that has ended goes from the page also in a copy without a connection.
  Below: "Do you know the result?" and "Do you agree?" (a vote is missing). Rounds that wait for somebody else are under
  "Open": nobody takes part without numbers, so none waits for the user. So are disputed results and what others have to
  agree to.
- `/join?invitation=<id>` is where the start page leads. It has the same page as a link, but only for the invited
  account, so it always needs the login.
- **Lists**: a waiting round says "Waiting for others to answer". It has "With" only if somebody has joined. It is not "Result
  due", nor is a claim with a proposed result: that says "Your answer is missing", "Result proposed" or "Result disputed",
  also among the finished ones while a correction is open.
- **Blocking** from an invitation asks first and says what it does. The account page lists whom the user has blocked,
  with "Unblock", and a field to block by username.
- **`/invitations#<token>`** turns the mails about invitations off, like `/reminders`. The account page has a
  setting for each kind of mail. `/results#<token>` does the same for the mails about proposed results; both say that
  silence can still count as a yes.

- **Payments** are in the card of the result: what is received, with the day, then what is still to pay. Whoever may mark a
  payment has "Received", or "Paid" if they pay it themselves (to a guest), and "Not received" to undo it. The others read
  who says when it has arrived. If the result is cleared, what is received has a card of its own. What a result or
  cancelling would change is shown before it is proposed, and says what is received already.
- **`/payments`** (user menu, start page, `g o`) has "You owe" and "You get" with one card for each person and unit, a
  link to each wager, and "Received" for one or for all of a card. After that, "Undo" is offered. If only some of
  several could be marked, or taken back, it says how many are marked and offers "Undo" for these. With the unit
  "Other" each wager has its own card, as its details say what is meant. For cookies and hugs, the total adds up
  the rounded amounts, because each wager is paid by itself. "Between others" has what only the user can mark for
  somebody without an account, with who pays whom. It is in no total of the user. Without a connection the page is a copy that marks nothing.
- The start page says how many payments the user owes and gets, and in a sentence of its own how many between others
  wait for their mark.

- **Copy**: "More" has "Make my own copy". The question before it says what goes along and what stays. After that the
  copy opens. The page of the original says that the log is in the copy and links to it, and the copy links back. While
  changes of the claim wait on the device, the button is missing: they would not be in the copy.

- **The actions of a claim** are at the bottom of its page. Only what one does next is a button of its own: "Resolve", votes, or
  new numbers for a prediction. Everything else is under "More", in groups: numbers, the claim, who sees it, and its end. If the
  others have to decide something first, "More" says so, once for all that is missing. "Log" and "Details" have only the buttons that
  belong to one thing in them, such as an entry, a group or the public link. `claimSteps.ts` has the list.
- **Where you differ** (`Apart.tsx`): an open wager names the person who is furthest from the user, and asks what they know.
- **Again**: under "More", an open wager has "Copy as a new wager", a finished one "Wager again", and a finished prediction
  "Predict again", also without a connection. All open `/new?again=<id>`: the form of "New" with the present text, details and outcomes, without day, numbers and note.
  Other outcomes and details are open if there are any, as they can be out of date. What the user changes there survives a
  reload and a login, like any other text in "New". A form that nobody has changed leaves no entry in "Not saved yet".
  - After a wager, the people sit at the table of the form already, and the form says who took part but is not there.

- **Leave**: "More" has "Leave the wager", once it has started. After that, the page says at the top that the user has left, with "Come back". The table shows
  these wagers only with the filter "those that I have left" (`is:left`).

## Release 3: groups and rankings

### Tables

```sql
-- 0014
CREATE TABLE groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,                           -- at most 50 characters
  created_at INTEGER NOT NULL,
  invite_token TEXT UNIQUE,                     -- not a hash: admins see the link again. Null: there is none
  invite_expires_at INTEGER,
  CHECK ((invite_token IS NULL) = (invite_expires_at IS NULL))
) STRICT;

CREATE TABLE group_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- the order of joining, also within a second; never used again
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  is_admin INTEGER NOT NULL DEFAULT 0,
  joined_at INTEGER NOT NULL,
  UNIQUE (group_id, user_id)
) STRICT;
CREATE INDEX group_members_user ON group_members (user_id);

-- 0015
CREATE TABLE shares (
  id INTEGER PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  participant_id INTEGER REFERENCES participants ON DELETE CASCADE, -- whose log; null: the wager
  created_at INTEGER NOT NULL
) STRICT;
CREATE UNIQUE INDEX shares_once ON shares (group_id, claim_id, ifnull(participant_id, 0));
CREATE INDEX shares_claim ON shares (claim_id);
CREATE INDEX shares_participant ON shares (participant_id);

CREATE TABLE deleted_entries (                  -- what a group sees of an entry deleted from a shared log
  participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  created_at INTEGER NOT NULL,                  -- both of the entry
  made_at INTEGER,
  deleted_at INTEGER NOT NULL
) STRICT;
CREATE INDEX deleted_entries_participant ON deleted_entries (participant_id);

CREATE TABLE withdrawals (                      -- what the group sees of a withdrawn log
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  shared_at INTEGER NOT NULL,
  withdrawn_at INTEGER NOT NULL
) STRICT;
CREATE INDEX withdrawals_group ON withdrawals (group_id);
CREATE INDEX withdrawals_user ON withdrawals (user_id);

-- 0024
CREATE TABLE group_invitations (                -- on the start page of one account
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  group_id TEXT NOT NULL REFERENCES groups ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  inviter_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  declined_at INTEGER,
  UNIQUE (group_id, user_id)
) STRICT;
CREATE INDEX group_invitations_user ON group_invitations (user_id);
CREATE INDEX group_invitations_inviter ON group_invitations (inviter_id);

-- 0026: user_id may be null, and CHECK (user_id IS NOT NULL OR token IS NOT NULL)
--   name TEXT                                  for a link: how the inviter calls the person
--   token TEXT UNIQUE                          for a link; after joining with it, user_id says who has
```

### Groups

- The join link `/groups/join#<token>` works for several people, 7 days long. Any admin can make a
  new one, which ends the old one, and all admins see it. It shows the name of the group and who is in it only after
  logging in; before that, only that it works. A new group has no link.
- **Invitation in the app**: an admin types any username. It is on the start page of the person for 7 days, with who invites but
  not to which group. The id works only for the invited account (`/groups/join?invitation=<id>`), so there is no token.
- **Link for one person**: with a name instead of a username, the invitation has a token (`/groups/join#<token>`, the same page). It
  works once, for 7 days, and can go to an address with `POST /links/mail`; only the browser knows that the two belong together.
  `forOne` in the answer of the lookup says that a no counts for something: that needs no account.
- For both:
  - It counts for the 20 invitations of a day. The mail has the setting, the limits and the link to turn it off of the invitations
    to wagers, but a queue of its own (`NewGroupInvitations`).
  - Admins see who is invited, until when, and who has not joined, for 30 days after the end, and can withdraw it. A new one
    takes the place of the last. As with wagers, a block hides it, and the inviter does not hear of that.
  - The row stays after joining, as the answer can get lost, and goes when the person leaves: nobody comes back with an old one.
  - It goes with the account of the inviter. If the inviter is no admin any more, it still works.
- Members see each other's names and usernames, who is an admin, and the order in which they have joined. For everybody
  else, a group answers 404, like one that does not exist.
- Admins rename the group, appoint admins and remove members (the link may have been forwarded).
  Removing has the same effect as leaving, and also ends the link, or the person could come back with it. That
  is also so if they have just left.
- A page names a member by an id that stays the same while the person is in the group. Usernames can change while a
  page is open.
- All admins are equal: they can also remove each other, and whoever has made the group.
- When the last admin leaves, is removed or deletes the account, the member who joined first
  becomes admin. The last member takes the group along.
- A block has no effect in a group: both see each other there, and can join. Anything else would tell of the block.
- 100 members in a group, and 50 groups for one user. To look up links has no limit, as with invitations: nobody can guess one.
- The export has the groups with their members and the day of joining, but no link.
- A [site admin](#site-admins) can make a member an admin, but does not see the group.

In the browser:

- `/groups` lists the groups, with a form for a new one. The page of a group has three tabs: "Shared", "Rankings"
  (`?view=rankings`), and "Members" (`?view=members`) with the invitations and the link (for admins), what an admin can do, and "Leave the group".
- The question before each action says what follows: that removing ends the link, who becomes admin after the last one,
  that the last member takes the group along.
- After `not_found` or `not_allowed`, the page loads the present state. It also does so when the user comes back to it.
- `/groups/join` follows the rules for the token of an invitation: it goes through a login and the choice of a username,
  belongs to the account that has opened it, and is in no offline copy. Whoever is in the group already gets
  straight to it. A link has nothing to decline; an invitation in the app has.
- Offline, one can read the list and the groups that were opened before, without the link and without actions. Leaving
  deletes the copy of the group at once, and so does its page if the group is gone. The copies of all claims go with
  it that have to do with the group (`groupsIn`).

### Sharing

A group can see two things of a claim, and also both:

- **A log**, by its owner, at any time, also after the result (`PUT /claims/{id}/shares/{group}`). While others with an
  account take part, only with a group that sees the wager (`wager_not_shared`), as the text belongs to them too; for
  other groups make a copy. A log that was shared before the claim became a wager stays shared.
- **A wager**, with everybody's consent. The groups are chosen with the round (`groups`) and shown before joining,
  with their names and how many people are in them; joining is consent (`terms` contains them). Later it needs a
  `share` proposal.

Only a member can share with a group. All members see what is shared, also those who join later. They can only read: `load`
gives a claim only to those who take part, and all changes go through it; `look` is for reading.

**What a member sees who takes no part** (`takesPart` is false; `rightsOf`, `maySee` and `view` decide):

| Of the claim                             | Only a log is shared                                                            | The wager is shared                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Text, outcomes, day, result              | yes                                                                             | yes                                                            |
| Private entries and notes                | of this log                                                                     | no, only of logs that are shared too                           |
| A round that has started                 | the own numbers and note, as part of the log, without saying that it is a wager | all numbers, notes, max bets, scores, payouts                  |
| A round that waits                       | nothing                                                                         | only that it waits, and whose log has hidden numbers (`waits`) |
| Unit, settlements, who disputes a result | no                                                                              | yes                                                            |
| Other proposals                          | no                                                                              | no: a text that is only proposed may never come                |
| People                                   | only the owner of the log                                                       | those with a wager and the owner; guests with their names      |
| Who has left the wager                   | no                                                                              | they are there, but not that they have left                    |
| Deleted accounts                         | their log is gone                                                               | "Deleted account" with the numbers of the bets                 |
| Earlier texts                            | no                                                                              | those from after the sharing, which the group has seen         |
| Version, copies, at risk, rights         | no                                                                              | no                                                             |
| Other groups                             | no                                                                              | no                                                             |

- **Whoever takes part sees what participants see**, and in a group no more than that: somebody in a waiting
  round sees nothing of the logs of the others there either. Once it has started, all in the wager see the
  logs that are shared with a group of theirs.
- All who take part see the groups of the wager. That a log is shared, the others do not hear, unless they are in the group.
- If a round ends without a start, its numbers are private entries, and so in a shared log like all others.
- An entry deleted from a shared log leaves its time (`deletedEntries`), without numbers and note, also if other outcomes
  replace it. Its owner sees that too. A group does not hear of what was deleted before it saw the log. A log that is
  not shared deletes an entry completely, and when no group sees the log any more, the traces go.

**The `share` proposal** lets a group see the wager, or with `withdraw` not any more:

- A member of the group proposes it. To withdraw, everybody who takes part can. If nobody else with an account takes part, it
  happens at once.
- All with an account are asked, also those who only wait for a round: the group would see their numbers too. Whoever
  joins in the meantime is asked as well. Silence is a yes, as for `change`.
- One no or a proposed result end it, and there is only one question at a time, as for `cancel` and `change`
  (`share_proposed`).
- To withdraw also asks all: else the loser could take every lost wager out of the ranking.

**The end of it**

- To withdraw a log, or to delete its claim, or to leave a waiting round in which one has shared it, leaves the line "baani
  withdrew a prediction" with both times (`withdrawn` of the group), without the text. A wager leaves no line. With a
  wager in which others take part, the logs in it are withdrawn from the group too.
- If the round ends without a start, the claim is a prediction again, and no group sees a wager.
- Leaving a group, being removed and deleting the account have the same effect: the logs of the person are gone from it, and
  their lines too. A wager, or an open proposal to share it, stays if another participant is still a member. Nothing comes
  back if the person joins again. With the last member everything goes.
- A copy of a wager takes the log along, so the same groups see it there from then on, since when and with what was deleted. If the
  copy is deleted, that is a withdrawal, and the log in the original is private.
- None of this raises the version of a claim: no open form can be wrong about it, and `terms` protects who joins.

`GET /groups/{id}` lists the claims (`shared`), with people, result and state, but without numbers: these are one click away. It
is made from whole claims, about 0.5 ms for each. The export has the groups of each claim, the deleted entries and the own
withdrawals. Shared claims of others are not in it, nor in the lists and the statistics. A member who takes no part does not get `createdAt`: a copy is younger than its entries, which would tell of
the original.

In the browser, for a log:

- "Shared with", under "Details" of a claim, lists the groups that see the own log, with "Stop sharing". "Share with a group"
  (`?view=share`) says before what the group will see: the whole log, also what comes later, for everybody who joins later, and what
  stays after a deletion or the end. The line below the title, the forms with numbers and the questions before a deletion
  name the groups.
- In a wager with others there is no button, but the advice to make a copy, as long as that is possible.
- A member who takes no part gets a page of its own (`GroupClaim`): the same tabs, whose log it is and in which groups they
  see it (`logs[].groups`, only their own), and no action but "Predict this too", or "Predict again" once there is a result. Both fill
  "New" with the text, the details and the outcomes only.
- Whoever takes part and sees the log of somebody else in a group finds it in the page of the wager, as "not part of the wager".
- The list of a group has no numbers. Below it are the lines about what was withdrawn.
- A claim of a group that was opened can be read offline. The next visit with a connection loads it again, or deletes it if it is
  gone (see "Browser"). Until then the copy stays on the device, which the forms and /privacy say.

In the browser, for a wager:

- **The form for the round** has the groups of the user as boxes to tick, none at first, with what these will see. "Bet
  again" ticks none either. A wager that waits on the device names its groups; if the user has
  left one by the time it is sent, the server refuses it (`not_found`), and nothing is started.
- **Before joining** (`/join`), people read the names and sizes of the groups, that these see everything after the start, and
  that taking part is the yes to it. If a group is new since then, the page says that the wager has changed (`terms`).
- **"Groups that see this wager"**, under "Details", is for all who take part. "Show the wager to a group" (`?view=show`) and "Do not
  show it any more" say who has to agree before they propose it, or do it at once if nobody else has an account. "Groups that see all
  my numbers" is the part for the own log.
- **The open question** is a card in "Now" with the group, its size, whether the user is in it, what follows, and who has
  answered; the answers are at the bottom, also beside a round that waits. Lists show it as "Question about a group", or as "Your
  answer is missing". The start page has it under "Do you agree?" or "Open". It needs a connection.
- **A member who takes no part** sees the page of a wager (`GroupClaim`) with the wager, payments and a proposed result with its
  votes, without any action except "Predict this too". Of a round that waits, they read only that. The list of the
  group has the people, "It waits for answers" and "Result disputed".
- Forms for the round say that these groups will see the numbers, the amount and the note.

A choice of a group stays with the one that the user has seen (`useOwnGroups`). If that is gone from the list, the form says
so, and nothing takes its place.

### Rankings

Two for each group, for this year and for all time (`GET /groups/{id}/rankings` has all four). They are calculated when read, from
what the group sees and nothing else: a member could work them out from the pages of the shared claims. Listed are the present
members. "This year" is the year of `known_on`; the server's clock in UTC decides which year is now.

- **Wagers**: counted are wagers that the group saw before `known_at`, with a valid result. For a round with a score (started,
  not cancelled, `counts = 1`): the average Brier score of the others minus the own one. The others are all with an account, also
  outside of the group, and deleted accounts, but no guests. Without others, it gives nothing. The score is the average of the wagers, from 5 wagers on. More is better, 0 is as good as the others.
- **Personal predictions**: the average of the personal Brier scores of the logs that the group saw before `known_at`, from 10
  on. Less is better. A log out of a wager counts like any other: the group does not hear that there is a wager. The whole log
  counts, also from before the sharing: if not, sharing late would be an advantage.
- `shares.created_at` says since when a group sees something. After "withdraw and share again" it is the last time, so this can
  take something out of the ranking, but not bring it in after the result.
- Members below the minimum are listed without a rank: "3 of 5 wagers", those with more first.
- Scores are rounded to hundredths, as shown, and then compared. The same scores share a rank, and the next ones stay free (1, 1, 3).
  Within a rank, the order of joining decides.
- 100 members with 10,000 logs of 5 entries and 2,000 wagers of 10 people take about 0.5 s.

In the browser, the tab "Rankings" of a group (`?view=rankings`) asks for them when it opens. The filter for the period needs no other
request. Each table says what its score means and which direction is better, and has the row of the user in bold with "You". Without
a connection there are none, and no copy stays on the device: others can withdraw what the scores are made of.

### API and screens

| Request                                         | Does                            |
| ----------------------------------------------- | ------------------------------- |
| `GET`, `POST /groups`                           | Own groups; create              |
| `GET`, `PATCH /groups/{id}`                     | Members, what is shared; rename |
| `GET /shared`                                   | What all own groups see         |
| `POST /groups/{id}/link`                        | New join link                   |
| `POST /groups/lookup`, `/groups/join`           | Token, or id of an invitation   |
| `POST /groups/decline`                          | The same; not the group's link  |
| `POST /groups/{id}/invitations`                 | Username, or a name for a link  |
| `DELETE /groups/{id}/invitations/{i}`           | Withdraw                        |
| `PATCH`, `DELETE /groups/{id}/members/{member}` | Appoint; remove, or leave       |
| `GET /groups/{id}/rankings`                     | Both rankings, both periods     |
| `PUT`, `DELETE /claims/{id}/shares/{group}`     | Share or withdraw the own log   |
