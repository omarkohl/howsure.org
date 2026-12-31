# HowSure CLI: Specification

`hws` is a command line tool for people with an account: predictions and wagers from the terminal, and
from scripts. **Status: designed, not built.** It uses the API of the
[accounts](ACCOUNTS-SPEC.md), which gets [API keys](#api-keys) for it. The keys are also for scripts of users that call
the API without `hws`.

For technical users. It does the daily work quickly and is no copy of the app. These stay on the
website: groups, pictures, blocking, the account, editing and deleting claims, proposing another text,
cancelling, leaving, correcting a result, and "How sure are you?".

- The command is `hws`; packages are called `howsure`, as "hws" alone does not say what it is.
- Linux, macOS and Windows.
- English only at first.

## Commands

**`hws new` is the "New" form and always makes a new claim. Every other command is a button or a page
of the app, and works with what exists.** Names, messages and help use the words of the UI. It says
"wager", never "bet", for the thing itself.

### New

```
hws new "Rain on Saturday" 70 --by sat --why "Dark clouds"
hws new "Who wins?" Red=50 Blue=30 Green
hws new "Rain on Saturday" 70 --with anna --guest tom=40 --max 10eur
hws new --again rain 60 --by "in a week"
```

| Option                    | Field of the form                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `--by <day>`              | "Result expected", see [Days](#days-numbers-and-amounts)                                       |
| `--why <text>`            | "Why do you think so?"                                                                         |
| `--details <text>`        | "Details"                                                                                      |
| `--with <person>`         | Invites a username, or `"Anna <anna@example.org>"`. Repeatable                                 |
| `--link <name>`           | Invites somebody with a link, which is printed. Repeatable                                     |
| `--guest <name>=<number>` | A guest and what they say. Repeatable                                                          |
| `--max <amount>`          | "You bet at most", also for the guests: `10eur`, `3cookies`. Without a unit, the last one used |
| `--group <name>`          | A group that sees the wager, or the log of a prediction. Repeatable                            |
| `--made <day>`            | "Another day": the numbers are from that day. Not with `--with` and `--link`                   |
| `--again <claim>`         | "Predict again", "Wager again", "Copy as a new wager"                                          |
| `--alone`                 | With `--again`: without the people of the old wager                                            |

- One number is the chance of "Yes". Otherwise `Outcome=number`, and one outcome without a number gets
  the rest. For a guest with several outcomes: `--guest "tom=Red:20,Blue:50,Green:30"`.
- Without `--with`, `--link` and `--guest` it is a prediction.
- `--again` fills in text, details and outcomes, after a wager also the people and the unit. Number,
  day and reasons are new. Each other option replaces what is filled in. It is not "Make my own copy",
  which moves the log; the help says so.
- The form preselects a group, the CLI does not: nobody would notice whom they show it to.
- With guests only and no group, a wager is one request (`POST /wagers`). Otherwise it is saved in steps: the
  claim, the round, then the mails (`POST /links/mail`). A prediction for a group is also shared in a second step.
  - Before the first step, the CLI checks all that it can: numbers, limits, groups, and the usernames
    (`POST /people/lookup`). So a typing mistake leaves no prediction behind.
  - If the round fails, the claim is a prediction. The CLI says so and prints the `hws convert` command that goes
    on. If a mail fails, it prints the link, to send it in another way.

### Days, numbers and amounts

- A day is `2027-01-31`, `today`, `tomorrow`, `yesterday`, `"in 3 days"`, `"in a week"` or a weekday. No other date
  format: `1/2` is not the same day for everybody. For `--by`, a weekday is the next one after today. For `--known` and `--made`, it is
  the last one before today. The output always has the full date.
- Numbers have up to 2 decimal places, with a point, with or without `%`. A comma is an error, as it separates outcomes.
- The units are the ids of `stakes.ts`, and their singular and plural. Without a unit, it is that of the account
  (`GET /me`). The CLI does not change that one: a script must not change what the app fills in.
- Outcomes are compared without case. `yes` and `no` also mean the "Ja" and "Nein" of a claim that was made in another
  language of the app. An outcome or a name with `=`, `:` or `,` in it can be typed when the CLI asks.

### Buttons of a claim

| Command                                          | Button                                                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `hws update <claim> <numbers> [--why] [--made]`  | "Update my numbers", "Add a private entry"; while a wager waits, "Change my numbers" (then also `--max`) |
| `hws resolve <claim> <outcome> [--known <day>]`  | "Resolve". `--invalid` in place of the outcome is "No valid result"                                      |
| `hws convert <claim> [numbers] --with … --max …` | "Make it a wager"                                                                                        |
| `hws start <claim>`                              | "Start without them"                                                                                     |
| `hws agree <claim>`, `hws disagree <claim>`      | "Agree", "I do not agree"                                                                                |
| `hws join <person or link> [numbers] --max …`    | "Take part"                                                                                              |
| `hws decline <person or link>`                   | "Do not take part"                                                                                       |
| `hws received <claim> [person]`                  | "Received", or "Paid" to a guest. "Not received" is on the website                                       |

- `<numbers>` is as in `new`: one number, or `Outcome=number` for each.
- `update` says who sees the new numbers and the reason: groups that see the log see them too, and something stays there
  after a deletion.
- `resolve` sets the result if the user can do that alone, and otherwise proposes it. The output says
  which: `Saved.` or `Proposed. Anna has to agree; silence for 7 days is a yes.`
  It also says who pays whom, and if the wager does not count because it started after the result was known. To count it
  all the same (`allRounds`) is only possible on the website, as is a correction.
- `--made` is for a prediction that is older, for example from a piece of paper. The CLI sends noon in UTC of that day as `madeAt`,
  as the app does, and nothing for today. The output has both days, as others see them too: `Saved. From 2026-07-01, entered
2026-12-31.` A day in the future is an error. While a wager waits, `update` does not take it.
- `--known` is today without it. For an earlier day, `knownAt` is its end in the local time zone, but after noon in UTC, as in the app (`whenKnown`).
- `convert` takes the people, amount and group options of `new`. It keeps the claim and its id. Without
  a number it uses the last one, and shows it. The help says "Make it a wager". If the claim is a wager
  already, the error suggests `hws new --again`.
- `agree` and `disagree` print what is proposed and what follows, and then ask. The vote names the proposal that was
  shown. Without the question, the user could agree to one that has replaced the one they know. A script names it
  with `--proposal <id>`, from `--json`. If there are several proposals, a terminal lets the user choose.
- `join` always shows the invitation first: text, details, outcomes, unit, who invites and takes part (with usernames),
  and the groups that will see the wager, as joining is consent to all of that. It sends the `terms` of what it has
  shown. It never shows numbers of others, only who is ready. If a person has sent several invitations, it lists them.
  - The unit is that of the wager. `--max` with another one is an error.
  - If joining also takes over wagers of a guest (`guest` in the lookup), it lists them before the question.
  - Links to a guest or a group, and an invitation that was answered for the user, need the website. The CLI says so.
- With several payments, `received` needs the person.
- There is no `hws wager`. Whoever types it reads how to use `new` and `convert`.
- **Only on the website**, which the CLI names with the address: invitations to groups, closing a notice, and what is in the
  list at the top.

### Pages

| Command             | Page                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `hws`               | Home: "For you to do", "Open", "Results"                                                 |
| `hws list [search]` | "Wagers and predictions", with the search language of the app (`is:open with:anna rain`) |
| `hws show <claim>`  | A claim: numbers, reasons, amount, result, payments, log                                 |
| `hws payments`      | "Open payments": "You owe", "You get", "Between others"                                  |
| `hws stats`         | "My statistics", the main figures                                                        |
| `hws open [claim]`  | Opens the page in the browser                                                            |

`hws` prints the next command for each item to do:

```
For you to do
  Do you know the result?  k3f  Rain on Saturday     hws resolve k3f yes|no
  Invitation               Anna (anna)               hws join anna
  Do you agree?            m2q  Tom proposes "Yes"   hws agree m2q
  Open payments            1 to pay                  hws payments
```

A command that the CLI prints is quoted for the shell, and names people by username: a display name is not unique.

`list` leaves out what is only about columns (`show:`, `columns:`).

### Others

`hws login`, `hws logout`, `hws completion <shell>`, `hws version`, `hws help`.

## Behavior

### Which claim

- Claims have random ids of 26 characters (`A-Z`, `2-7`), the same as in `/wagers/<id>`. The CLI shows
  the shortest unique prefix, at least 3 characters, in lower case.
- `<claim>` is an id, a prefix of at least 3 characters, or words of the text. A full id always wins. A
  word such as `rain` can also be a prefix, so both are looked up.
- For prefixes and words, only claims count for which the command is possible: `resolve rain` finds no finished one. A
  full id always finds its claim, so a second run with `--once` works.
- If several fit, a terminal shows a list to choose from. Without a terminal, it is an error that
  names them. The CLI never guesses. Scripts should use full ids.
- Prefixes compare with the claims of the user only, and can become ambiguous when there are more.

### Terminal and scripts

- In a terminal, the CLI asks for what is missing. Otherwise that is an error, never a question.
- It asks for confirmation only where something can count at once or cannot be undone: `join`, `decline`, `start`,
  `agree`, `disagree`, and a wager with guests only. `--yes` skips that; without a terminal it is required, or
  `--proposal` for a vote.
- `--json` for every command, with the objects of [openapi.yaml](../../server/openapi.yaml), full ids and all
  numbers in hundredths. Errors are JSON too, on stderr.
- Results go to stdout, everything else to stderr. No colors with `NO_COLOR` or without a terminal.
- Exit codes: 0 done, 1 other error, 2 wrong usage, 3 not logged in, 4 claim not found or
  ambiguous, 5 somebody has changed it meanwhile, 6 no connection and nothing saved, 7 no answer: maybe saved.
- Texts and names come from other people: control characters are removed before they are printed, or
  they could control the terminal.
- An error says what to do: `The numbers add up to 90%. Add 10%, or leave one outcome without a number.`
  The messages of the server are for the app ("Load the page again"), so the CLI has its own for the codes it knows.

### Connection

- Each thing to save has one `key`, so the CLI can try again when an answer is lost. Changes send the
  `version` that the CLI has loaded, or shown before a question; after a `conflict`, nothing is saved and the new state is
  shown.
- Without a connection nothing is saved on the device. The CLI says so, and prints the command again.
- If the request was sent but no answer comes, it may be saved. The CLI says that, and prints the command with
  `--once <text>`: the keys of all its steps follow from this text, so a second run makes no second claim, and also
  does the steps that are missing.
- Scripts can choose the text: `hws new "Rain this week" 60 --once rain-2027-w01`. If something else was saved with it
  before, nothing is changed, and the exit code is 5. `new`, `convert`, `update` and `resolve` have it, and the text counts
  for each command apart.

### Completion

For bash, zsh, fish and PowerShell. Packages install it; otherwise `hws completion <shell>` prints the
script. Beside commands and options it completes:

- claims, with text and day as description, only those that fit the command (`convert`: predictions
  that can become a wager; `resolve`: open claims, those that are due first)
- the outcomes of the chosen claim
- people for `--with`, guests for `--guest`, whoever has invited the user for `join`
- groups, units, and the parts of a search (`is:`, `with:`)

It reads a local cache, as each Tab has to be quick. Each command that loads these lists renews the
cache. If it is older than 5 minutes, completion renews it in the background and answers with the old one.
Control characters are removed here too.

### Files

| What                     | Where                                                |
| ------------------------ | ---------------------------------------------------- |
| Server, username and key | `hws/config.json` in `os.UserConfigDir()`, mode 0600 |
| Cache for completion     | `hws/` in `os.UserCacheDir()`, mode 0600             |

- On Windows, the access rights of the user's profile protect them. The keychain can come later.
- The cache belongs to one server and account. `hws logout` deletes it. It never holds the token of a link.
- `HWS_KEY` and `HWS_SERVER` win over the file. The server is `https://howsure.org` by default, and must be
  `https:` except on localhost.
- **A key goes only to its own server.** The key of the file is not used if `HWS_SERVER` names another one, and the CLI follows
  no redirect to another origin.
- With `HWS_KEY`, there is no cache, and `login` and `logout` are refused: they are about the file.

## API keys

### Login

```
$ hws login
Open https://howsure.org/connect and check this code:  WXKF-2734
✓ Connected as omar. Key "hws on laptop", read and write, ends 28 Jan 2027
```

1. The CLI asks for a connection with a name, the rights and how long the key is to work. It gets a
   **code** for people and a **secret** for itself.
2. It opens `/connect#<code>`, unless `--no-browser`. The browser can also be on another device.
3. The page asks to log in if needed, then shows code, name, rights and end. All but the code can be
   changed there. "Connect" or "Do not connect".
4. The CLI asks every 3 seconds. After "Connect", the secret is the key. Before that it gives no access.
   So no answer with a key can be lost, and the server never stores one.

- The request ends after 10 minutes. The code has 8 letters and digits that are hard to confuse, and
  works once.
- Whoever has no username yet chooses one first, then the page goes on.
- Somebody could send their own code to a user. So the page says "Connect only if you have started
  this yourself a moment ago", and asks to compare the code, also if it came with the link.
  The name comes from whoever asks, so the page does not present it as a fact.
- "Connect" a second time by the same user is no error, as the first answer can be lost.
- `--expires 90d`, `--expires never`, `--read-only`. With `--key`, it asks for a key made by hand and
  does not show it.
- `hws login` again replaces the key of this device. It deletes the old one after the new one is saved.
- `hws logout` without a connection deletes the file, and says that the key still works and where to delete it.
- In the last 7 days of a key, each command says on stderr when it ends.

### Keys

- A name, "read" or "read and write", when it was made, when it was used last (noted at most
  once per hour), and an end: 30 days by default, any other day, or never.
- `hws_` and at least 128 random bits. Scanners for secrets can find it by the prefix. The server stores only the hash.
- Sent as `Authorization: Bearer hws_…`. With such a header, the cookie is ignored. A wrong key never falls back to
  the session, nor to "nobody" on routes that work without a login. Any other `Authorization` is ignored: a proxy with
  a password makes browsers send `Basic` with each request.
- **Account page**, "API keys": the list, "New key" (shown once, to copy), "Delete" for each, "Delete all". A key
  that has ended stays in the list for 30 days, marked as such. At most 20 keys that work.
- **Keys are apart from sessions**, as on other sites: "Log out" on all devices keeps them, says how many
  stay active, and links to the list. So does a change of the address by the user. `hws logout` deletes its own key.
- If a site admin or the operator changes the address, all keys are deleted, like all sessions: somebody else may have had
  the old mailbox.
- **Each new key causes a mail** to the user, also one made by hand: whether it can write, when it ends, and that the list
  is on the account page. Without the name, as somebody else can have typed it. It cannot be turned off, and counts for the
  500 mails of a day. If it cannot be sent, the key works all the same, and the server tries again.
- Deleting the account deletes the keys. The export has them, without the hash.

### What a key may do

Each route says whether it takes keys, and with which right; without that it takes only a session. So a
new route is closed until somebody decides.

**A key can do what the user can do in the app, on the whole API**, also what `hws` does not offer, such as groups. The
exceptions protect the account:

- **Read**: every `GET` for members, `GET /me`, the export (for backups), and the lookups that change nothing: `POST` to
  `/invitations/lookup`, `/guests/lookup`, `/groups/lookup` and `/people/lookup`.
- **Read and write**: also everything that changes claims, wagers, groups, guests, blocks, notices, the picture and the
  preferences.
- **Only with a session**:
  - the address, deleting the account, login and logout, and the admins of the site
  - keys: a stolen one must not make others. A key can delete only itself, also one that only reads
  - in `PATCH /me`, the username, as nobody can take the old one again, and the mails on or off, as they warn the user
- An answer for a key that only reads has null for each `token` of a link (to a wager or a group): with it, somebody could
  join.

Limits per user are the same as in the app. In memory, as for logins: 20 requests for a connection per hour and client
address, and 10 wrong codes per hour for each client address and user. Wrong keys have no limit: nobody can guess
one, and an old script would lock out others with the same address. All keys of a user together have 120 requests per
minute, so that a script with a mistake does not slow the site down; more get `too_many_requests` (429) with `Retry-After`.

### Requests

| Request                       | With    | Does                                                     |
| ----------------------------- | ------- | -------------------------------------------------------- |
| `POST /keys/requests`         | nothing | Starts a connection; returns code, secret, end, interval |
| `GET /keys/requests/current`  | secret  | Waiting, connected, refused or over                      |
| `POST /keys/requests/lookup`  | session | What a code asks for                                     |
| `POST /keys/requests/approve` | session | "Connect", with the final name, rights and end           |
| `POST /keys/requests/refuse`  | session | "Do not connect"                                         |
| `GET /keys`, `POST /keys`     | session | List; make one by hand, returned once                    |
| `DELETE /keys/{id}`, `/keys`  | session | Delete one, or all                                       |
| `DELETE /keys/current`        | key     | For `hws logout`                                         |

New error codes: `key_over` (401: wrong, ended or deleted), `key_not_allowed` (403: this right is
missing, or it needs a session), `too_many_requests`, `outdated_cli`.

### Tables

```sql
CREATE TABLE api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,         -- never used again: an old page must not delete a new one
  user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
  key_hash BLOB NOT NULL UNIQUE,
  name TEXT NOT NULL,
  may_write INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  expires_at INTEGER                            -- null: never
) STRICT;

-- A connection that waits for the user. Deleted after a day
CREATE TABLE key_requests (
  secret_hash BLOB PRIMARY KEY,                 -- becomes the key_hash
  user_id INTEGER REFERENCES users ON DELETE CASCADE, -- who has answered; null while it waits
  code_hash BLOB NOT NULL UNIQUE,
  name TEXT NOT NULL,
  may_write INTEGER NOT NULL,
  days INTEGER,                                 -- how long the key is to work; null: for good
  expires_at INTEGER NOT NULL,                  -- of the request
  state TEXT NOT NULL CHECK (state IN ('waiting', 'connected', 'refused'))
) STRICT;
```

### Versions

- `X-Api-Version` is for the pages: the server refuses another one, and it changes often. The CLI does
  not send it. It sends its own version in `X-Hws-Version`.
- What takes keys, so nearly the whole API, only grows: new fields, values and routes, but no field that goes away, changes
  its meaning or becomes required. The CLI ignores fields that it does not know. For a value that it does not know, such as a
  new kind of proposal, it names the page of the website.
- If that has to be broken, the old route or field stays beside the new one for at least 6 months, if that is possible, and
  the notes of the release say what scripts have to change. For the CLI, the server also gets a lowest version and answers
  older ones with `outdated_cli`, and the CLI says how to update.
- To raise `X-Api-Version` is not enough any more for a change that breaks something, as scripts do not send it. The
  description in openapi.yaml has to say so.
- The server can be older too, as others run their own. If a route is missing, the CLI says that the
  server is too old. The same for `invalid_request`: the server refuses fields that it does not know.

## Code and release

- `server/cmd/hws`, in the Go module of the server. `resolve` and `agree` show who would pay whom, which the API does not say
  before a result counts: so they need `internal/scoring`, which another module could not import. The program has no SQLite in
  it, as Go builds in only what is imported; a test checks that. `cobra` for commands and completion is new in the module,
  and not in the server.
- The search language, the units, the "Yes" and "No" of each language and the main figures of the statistics exist only in
  TypeScript. The Go versions get shared test cases, as with `shared/scoring-cases.json`.
- Tests run the real program against the real server with a temporary database, without a terminal, and
  with one for the questions. They also check that each `--json` fits openapi.yaml.
- A test of the server lists the routes that take keys, with the right, and tries each one with no key, a wrong one, one that
  only reads and one that writes.
- Each release on GitHub has programs for Linux, macOS and Windows (amd64 and arm64) with checksums, in
  the same version as the server. Homebrew and Scoop come later. `go install` needs a tag of its own (`server/v…`).
- macOS warns about programs that are not signed. Until there is a certificate, the guide says what to do.

## Order

Each step is useful on its own:

1. API keys on the server and the account page; `login`, `logout`. Also openapi.yaml, the export, `/privacy`, the help, the
   self-hosting guide (the proxy must let `Authorization` through), and a short guide for scripts with an example in `curl`
2. Predictions: `hws`, `new`, `list`, `show`, `update`, `resolve`, `open`; `--json`, completion and cache
3. Wagers: people in `new`, `convert`, `join`, `decline`, `start`, `agree`, `disagree`, `payments`, `received`
4. First release, with steps 1-3
5. `stats`, package managers

Later, if there is a need: saving without a connection (the API has `madeAt` for it), the keychain, other languages.
