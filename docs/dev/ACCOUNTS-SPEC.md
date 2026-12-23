# HowSure Accounts: Release 1 Specification

How release 1 of [ACCOUNTS-REQUIREMENTS.md](ACCOUNTS-REQUIREMENTS.md) works: accounts, personal
predictions and wagers with guests. The requirements win on intent; this document fixes the
values they left open. Not built yet.

## Layout

- `server/`: Go module. `main.go` (config, start), `internal/store` (SQLite, migrations),
  `internal/auth`, `internal/api`, `internal/scoring`, `internal/mail`.
- `server/openapi.yaml` describes the API; the TypeScript types are generated from it.
- `shared/scoring-cases.json`: test cases that both Vitest and `go test` run.
- `src/account/`: the screens and API client of the account area.

### Two builds of the app

`VITE_ACCOUNTS=true` turns the account features on; only the Docker image sets it. Without it, the
app shows no login, never calls `/api/` and keeps its present privacy text. So `main` can go on
updating the static site on GitHub Pages during the whole release, and forks can stay static.

Dependencies of the server: `modernc.org/sqlite` only (no C compiler; tried with WAL and
foreign keys). Routing, cross-origin protection (`http.CrossOriginProtection`) and SMTP come
from the standard library.

### Configuration

| Variable               | Meaning                                              | Default      |
| ---------------------- | ---------------------------------------------------- | ------------ |
| `HOWSURE_ADDR`         | Listen address                                       | `:8080`      |
| `HOWSURE_BASE_URL`     | Public origin, used in mails                         | required     |
| `HOWSURE_DB`           | Database file                                        | `/data/db`   |
| `HOWSURE_SMTP_URL`     | `smtps://user:password@host:465`                     | -            |
| `HOWSURE_MAIL_DIR`     | Writes mails to files instead; development and tests | -            |
| `HOWSURE_MAIL_FROM`    | Sender                                               | required     |
| `HOWSURE_PROXY_HEADER` | Header with the client address, set by the proxy     | none: ignore |

The server refuses to start without exactly one of the two mail targets.

## Data model

Times are Unix seconds (UTC). Probabilities and money are whole hundredths. Brier scores are
whole 1/10^8, which is exact.

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username TEXT UNIQUE COLLATE NOCASE,          -- null until chosen after the first login
  remind_result INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  token_hash BLOB PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  last_seen_at INTEGER NOT NULL
) STRICT;

-- One mail with a link and a code: to log in, to change the address, to delete the account
CREATE TABLE confirmations (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL CHECK (purpose IN ('login', 'email', 'delete')),
  email TEXT NOT NULL COLLATE NOCASE,
  user_id INTEGER REFERENCES users ON DELETE CASCADE,
  token_hash BLOB NOT NULL UNIQUE,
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
  reminded_at INTEGER,
  created_at INTEGER NOT NULL,
  result TEXT CHECK (result IN ('outcome', 'invalid')),
  result_outcome_id INTEGER REFERENCES outcomes,
  known_at INTEGER,
  resolved_at INTEGER,
  CHECK ((result IS 'outcome') = (result_outcome_id IS NOT NULL)),
  CHECK ((result IS NULL) = (known_at IS NULL) AND (result IS NULL) = (resolved_at IS NULL))
) STRICT;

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
  id INTEGER PRIMARY KEY,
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
  claim_id TEXT NOT NULL REFERENCES claims ON DELETE CASCADE,
  from_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  to_participant_id INTEGER NOT NULL REFERENCES participants ON DELETE CASCADE,
  amount INTEGER NOT NULL CHECK (amount > 0),
  received_at INTEGER,                          -- release 2
  PRIMARY KEY (claim_id, from_participant_id, to_participant_id)
) STRICT, WITHOUT ROWID;

CREATE INDEX claims_owner ON claims (owner_id);
CREATE INDEX participants_user ON participants (user_id);
CREATE INDEX entries_participant ON entries (participant_id, created_at);
CREATE INDEX confirmations_email ON confirmations (email, created_at);
```

- The tables already fit release 2: several rounds, participants with accounts, payments.
- The server checks what SQL cannot: numbers add up to 10000, outcomes belong to the claim, a
  round has 2-8 participants, the owner is one of them.
- Claim ids come from `rand.Text()` (128 random bits), so nobody can guess one.
- Migrations are numbered SQL files in the program, applied at the start; `PRAGMA user_version`
  holds the last one.

## Login

1. `POST /api/login` with an address always answers with a confirmation id.
2. The mail holds a 6-digit code and the link `/login#<token>`. The token is in the fragment, so
   it reaches neither server logs nor analytics.
3. The code works only together with the confirmation id, thus only in the browser that asked
   for it, and at most 5 times. The link works in any browser, after a click on "Log in".
4. The first successful login creates the account, then asks for the username: 3-20 characters
   of `a-z`, `0-9`, `-` and `_`. It cannot be changed in release 1.

- Codes, tokens and sessions are stored only as hashes. Confirmations are deleted after a day.
- The session cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` unless the base URL is `http:`.
- Limits: 3 mails per hour and address, 20 per hour and client address (in memory only, client
  addresses are not stored), 500 per day in total to protect the mail account.
- The browser remembers the username in `localStorage`. It decides which navigation to show
  before the server answers, and offline.

## Predictions and wagers

- Limits: claim 500 characters, details 5000, note 2000, label 100, 2-8 outcomes.
- The owner can always edit text, details, date and labels in this release: nobody else can see
  the claim. The set of outcomes is fixed once the claim has a second entry or a round.
- A wager with guests has one round, revealed at once. One amount is asked for all: one person
  types everything and only the lowest max bet counts. It is stored as everyone's max bet.
- The main action of such a wager is "Set result"; further rounds come with release 2. The owner
  can still add private log entries. The result is set with one click and can
  be cleared again; both rewrite scores, payouts and settlements in one transaction.
- "Offer as a wager" adds the round to an existing prediction. The owner's numbers in the round
  start with the last log entry.
- Deleting a claim deletes everything in it.

### Date of the result

`known_at` is the present moment if the user picks today, else the end of the chosen day in
the user's time zone. So a prediction made and resolved on the same day still counts.

### Personal Brier score

For one claim, with the user's entries _e_1 ... e_n_ in order of time and _T_ = `known_at`:

- Entry _i_ is valid from its creation until the next entry, the last one until _T_. Entries
  created at or after _T_ are ignored.
- Score = sum(seconds valid x Brier score) / sum(seconds valid). Without a valid entry, or with
  an invalid result, the claim has no score.
- The personal score is the plain average over all claims with a score, shown from 10 on.

It is computed when read, as a deleted entry changes it.

### Calibration chart

- Ten groups of 10 percentage points. Each entry adds its share of the valid time to the group
  of its probability, once as "said" and, if the outcome happened, once as "happened".
- With two outcomes only the more likely one counts (the first at 50%), as the other is its
  mirror image. With more outcomes, each one counts.
- A group is shown from a total weight of 3; the chart from 10 claims with a score.

### Payouts

As in `src/domain/brier.ts`. The Go version uses whole numbers and divides once:
`cents = (sum of the others' Brier - (n-1) x own) x stake / (2 x (n-1) x 10^8)`, half a cent away
from zero, `big.Int` in between. The rest cent goes to the largest payout; equal ones are chosen
with the seeded PRNG.

A trial version agreed with TypeScript in 60,000 random wagers of 2-8 people and 2-8 outcomes.
Two details it depends on:

- the seed uses UTF-16 code units (`utf16.Encode`), not bytes or code points;
- the PRNG calculates in `float64`, with explicit conversions so that Go does not fuse the
  multiplication and addition on ARM.

## API

JSON over `/api/`, session cookie, errors as `{"error": {"code", "message"}}`. Someone else's
claim answers 404, like one that does not exist.

| Request                                    | Does                                               |
| ------------------------------------------ | -------------------------------------------------- |
| `GET /health`                              | For the container check                            |
| `POST /login`                              | Sends the mail, returns a confirmation id          |
| `POST /login/confirm`                      | Id and code, or token; sets the cookie             |
| `POST /logout`                             | This device, or all with `{"all": true}`           |
| `GET /me`, `PATCH /me`                     | Account; username (once), reminder on or off       |
| `POST /me/email`, `POST /me/email/confirm` | New address: mail to the new, notice to the old    |
| `GET /me/export`                           | Everything as one JSON file                        |
| `POST /me/deletion`, `DELETE /me`          | Sends the code; deletes with the code              |
| `GET /me/stats`                            | Score and calibration groups                       |
| `GET /claims`, `POST /claims`              | List (kind, open or finished); create with numbers |
| `GET`, `PATCH`, `DELETE /claims/{id}`      | One claim with entries, rounds and result          |
| `POST /claims/{id}/entries`                | New log entry                                      |
| `DELETE /claims/{id}/entries/{entry}`      | Not for entries of a round, nor for the only entry |
| `POST /claims/{id}/rounds`                 | Guests, numbers and max bets                       |
| `PUT`, `DELETE /claims/{id}/result`        | Set or clear                                       |

## Browser

- Routes: `/login`, `/new`, `/claims` (filters: predictions, wagers), `/claims/<id>`, `/stats`,
  `/account`. `routes.ts` must learn paths with an id.
- Analytics count `/claims/<id>` as `/claims`: the id must never leave the site.
- The service worker leaves `/api/` alone (`navigateFallbackDenylist`), except that it keeps the
  last answers of `/me`, `/me/stats` and `/claims` for offline reading (`NetworkFirst`). Logging
  out deletes them.
- Probabilities and money stay `Decimal` in the browser; only the API client converts.

## Layouts

Chosen with a prototype of three layouts each, on a phone. The pictures show the structure, not the
final look; rounds, payments and "Participants see it" come with release 2.

**Page of a claim**: tabs for Now, Rounds (Log without a round), Chart and Details, with the actions
always at the bottom. Rejected: one long timeline with a 0-100% scale per round, and a chart at
the top as the navigation.

![Page of a claim: Now, Rounds, Chart, finished](mockups/claim-page.png)

- A number stays valid until it is changed, so the chart draws steps. Entries only the user can
  see have hollow dots.
- With more than two outcomes, the user picks the one the chart shows.

**"New" form**: the prediction first; after saving, the app asks who disagrees. Rejected: one page
that grows with each person, and choosing "only me" or "people here" first.

![New form: prediction, question, guests](mockups/new-form.png)

- The third screen is also what "Offer as a wager" opens on an existing prediction.
- With two outcomes one slider is enough.

## Tests

- Go: unit tests, and API tests against a real server with a temporary database.
- Playwright keeps testing the static build with the existing tests, in all browsers.
- A second Playwright configuration starts the Go server with the account build, a temporary
  database and `HOWSURE_MAIL_DIR`. It runs the account tests in all browsers and the existing
  tests in Chromium. The tests read their login mail in that folder, like a person would. Each
  test uses its own address.

## Image and release

- Build the app with bun and the server with Go, then copy both into an empty base image with CA
  certificates. It runs as a normal user, with `/data` as the only writable volume.
- Publishing a GitHub release starts `release.yml`: it runs the checks, builds for `amd64` and
  `arm64`, starts the image once to test `/api/health`, and pushes
  `ghcr.io/omarkohl/howsure.org` with the tags `1.2.3`, `1.2` and `latest`. Pull requests build
  the image without pushing it.
- The server sends `index.html`, the manifest and the service worker with `no-cache`, and the
  hashed assets as immutable. If not, installed apps would miss updates.
- Once an hour the server sends due reminders, one mail per claim, and deletes old sessions and
  confirmations.

## Setup guide

`docs/SELF-HOSTING.md`, written for somebody who knows Docker but not this project:

- a complete Compose example and all configuration variables
- what the reverse proxy must do: HTTPS, and the header with the client address
- mail, with a command that sends a test message
- updates; backup (stop, copy, start) and restore, both tried out while writing the guide
- moving from the static site: same domain, so that installed apps, settings and share links keep
  working; the order of the steps; how to go back

Out of scope: running a server, choosing a proxy or mail provider, scheduled backups.

## Deviations from the requirements

- The set of outcomes is fixed earlier than "free while alone" (see above): old entries would lose
  their numbers.
