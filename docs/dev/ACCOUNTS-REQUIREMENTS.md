# HowSure Accounts: Requirements

Optional accounts that store personal predictions and wagers, with groups and rankings.
Result of a requirements interview (2026-12-23). All [releases](#releases) are built.
[SPECIFICATION.md](SPECIFICATION.md) describes the app without accounts. Technical details:
[ACCOUNTS-SPEC.md](ACCOUNTS-SPEC.md).

## Principles

- **The app stays fully usable without an account**, offline too, with nothing stored on a
  server.
- **Friends, not strangers.** Social pressure replaces judges and most anti-cheating rules.
- **Not a spam platform.** Mail goes to people with an account, or to an address typed into
  the login form.

## Terms

- **Claim**: text, details, outcomes (max. 8), an optional expected result date, one result.
- **Log**: one person's dated predictions on a claim, each with an optional note.
- **Personal prediction**: a claim with only its creator's log.
- **Round**: a bet on a claim between 2-8 participants. Each has a prediction and a max bet.
- **Wager**: a claim with one round.
- **Guest**: a participant without an account; a name typed in by the creator.

## Releases

Each is useful on its own:

1. Accounts, personal predictions, and wagers with guests only (without them, logged-in users
   would still need the calculator for every bet)
2. Shared wagers: invitations, rounds, agreed results, payments
3. Groups and rankings

## Core user flow

### Calculator and account

Two separate areas that share components but no page. The calculator stays as it is: one
person edits everything, and the state is in the URL. A saved claim has permissions and
phases, and its URL holds only an id. Someone who is logged in never meets the calculator by
default.

- **Navigation** (2026-12-27, before that a bar): no menu bar and no footer. All pages are in a menu behind the own face. The root is
  the table with the friends and the open tasks; the icon at the top left leads there from every page. Whoever is chosen at the
  table takes part, the user too: without them, it is a bet between guests that they only write down. The calculator is only in the menu then, as "Calculator without an account".
- **One "New" button** when logged in: claim and own numbers, then "Save" or "Save and bet".
  Without people it stays a personal prediction, with people it becomes a wager. "Make it a wager" on an
  existing prediction opens the same second step.
- **Nearly as quick as the calculator with guests only**: all guests on one screen, one amount
  for everyone, nothing hidden, the result set with one click. Otherwise users would go back to
  the calculator.
- **Page of a claim**: tabs for the present, the log, the chart and the details;
  the actions stay at the bottom.
- **`/wager` when logged in**: without a hash it redirects to "New". With a hash (a shared
  link) it opens the calculator, as the link is all there is, with "Save to my account": the
  user picks which participant they are, or none of them, and the others become guests.
- **A status line in words** on both: "Not saved, only in this link" and "Saved in your
  account".
- **Addresses**: saved claims live at `/claims/<id>`, which stays the same when a prediction
  becomes a wager. Not `/wagers/<id>`, one letter away from the calculator's `/wager`.
- **Tool 2** hands over to "New" when logged in, to the calculator otherwise.
- **Logging in from the calculator** keeps the wager in the browser and offers to save it
  afterwards.
- **Expired session**: ask to log in again and keep the input; never fall back to the
  calculator silently.
- **Offline while logged in**: "Save" works as always. The prediction waits on the device and is sent
  when there is a connection and the app is open.

### Login

- One form for registration and login. The mail holds a link and a 6-digit code (the link may
  open outside the installed PWA). Both last 15 minutes and work once.
- The link opens a page with a "Log in" button, so mail scanners cannot use it up.
- The answer is the same whether or not the address has an account.
- A unique username is chosen at the first login and can be changed. Nobody can take the old one
  again. A display name is optional and not unique. Others never see the email address.
- Sessions last 90 days from the last visit; all devices can be logged out.
- No passwords. Losing the mailbox means losing the account, unless the address was changed
  before. Passkeys: **[DEFERRED]**.

### Personal predictions

- Create a claim, enter probabilities, add log entries over time. Notes are encouraged,
  never required.
- Private by default; can be shared with groups. A shared prediction shows its log and notes
  immediately.
- An entry can be deleted, not changed. Its time is earlier only if it was made offline (see below).
  If the prediction is shared, the group sees that an entry was deleted. Round predictions cannot be
  deleted.
- The creator sets the result, with the date it became known.
- A result of tool 2 can be saved as a personal prediction.
- "Make it a wager" turns the prediction into a wager on the same claim. If it was shared
  before, the opponent may have seen the numbers; that is accepted.

### Wagers

- Pick somebody from earlier wagers by their display name, or invite by username, by email address, or with a link the creator sends themselves. An
  address without an account gets no mail and is not stored. The creator always sees the same
  message: "if they have an account they will see it, otherwise send them this link". The link
  is valid for 7 days.
- Everyone with an account enters their own numbers. The creator enters those of guests.
- A guest who gets an account can take over their old wagers: the creator sends a link, the new user accepts it. The
  wagers then count in their statistics.
- **Round numbers, max bets and notes stay hidden, on the server, until all participants
  submitted.** This prevents anchoring; it is not a security feature. The creator can start
  without people who do not answer. Until then, the amount at risk is shown as the user's own
  max bet: the real one is the lowest max bet and would give away a hidden one.
- A round is binding once revealed.
- A round prediction is also an entry in the participant's log. The rest of the log stays
  private unless its owner shares it. Private notes are never copied into a round.

### One round

- A wager has one round (2026-12-27, before that there could be more). Whoever wants to bet again, or with other people,
  copies the wager, also while it is open: that is rare, so it is under "More".
- There is no "replace": it would ask the person who turned out right to give up their
  advantage. All participants can agree to **cancel** the bet; it stays visible as cancelled.

### Result

1. Any participant with an account proposes the outcome and the date it became known. This
   stops submissions.
2. The others confirm or dispute. Guests have no vote. After 7 days, silence is a
   confirmation; one reminder is sent before.
3. One dispute sets the wager to "disputed": no payout, no effect on rankings, until all
   agree. Groups see who disputed.
4. "No valid result" is a possible result: nobody pays, nothing counts.
5. A confirmed result can be corrected if all agree.
6. A bet that started after the date the result became known does not count, unless all agree.

### Payments

- One settlement per wager. The receiver marks a payment as received
  (for a guest, the user does it), separately for each payer.
- "Open payments" lists what is owed, per person and unit, cookies and hugs included.

### Groups

- Any user can create one. Private; no directory, no search.
- Joining: a link from a group admin, valid 7 days. The creator is the first admin and can
  appoint others.
- Groups are the only way to share inside the app; for one person, make a group of two.
- **Public link** (2026-12-31): for people without an account, one link for each claim, read-only and in no list. All with
  an account must agree, and silence is no consent, as anybody can get the link. Each of them can end or replace it alone.
  It shows display names only.
- Members see everything in a shared item: predictions, notes, amounts, result.
- All participants must agree to a wager's groups: they are shown before accepting, and
  adding one later needs everyone's consent.

### Rankings

Two per group, members only, for "this year" and "all time":

- **Wagers**: average of (others' average Brier score − own Brier score), so easy claims give
  no advantage. Guests never count, not
  even in the others' average. Only wagers shared with the group before the result count.
  Minimum 5.
- **Personal predictions**: Brier score, on the honour system. Only predictions the group can
  see, shared before the result. Minimum 10.

A personal Brier score is weighted by time: each log entry counts for as long as it was valid,
until the date the result became known. A plain average would reward many late updates.

Private statistics also show a calibration chart with the same weighting. They can be filtered by kind and time, and
show all numbers from the first result on, with a note while there are fewer than 10.

### Notifications

Mail only when the user has to act: invitation to a wager, result proposed (plus the
reminder), expected result date reached. Each type can be turned off. The start page shows the
same items.

## Edge cases

- **Text or outcomes change**: free while alone. Once another person has entered a prediction,
  all participants are asked; after 7 days, silence is consent (2026-12-27, before that it was not). Old versions stay
  visible.
- **Make my own copy**: gives a private claim and moves the user's log to it, so nothing counts
  twice. The bet stays in the original and stays binding. Only before the result.
- **Bet again, predict again**: at any time after the start, or once there is a result, also "No valid result", each participant with an account can
  start the same claim anew, for something that recurs. "New" opens with text, details and outcomes filled in, for a
  wager also with the people and the unit; all of it can be changed. The date and all numbers are new. The first claim stays
  as it is. Nothing is saved, and nobody is invited, before the user says so.
- **Separate bets with different people on one claim**: use a copy each, so one cannot block
  the other's result.
- **Deleting a claim** others use is not possible, only leaving it. The bet stays valid.
- **Withdrawing a shared prediction** is possible; the group sees that it happened.
- **Leaving a group** removes the member's personal predictions from it. A wager stays if
  another participant is still a member.
- **Last admin leaves or deletes the account**: the member who joined first becomes admin. An
  empty group is deleted. An unresponsive admin is replaced by the operator with a server
  command.
- **Account deletion**: confirmed by an emailed code, immediate, final; a JSON export is
  offered first.
  - Deleted: address, username, sessions, memberships, personal predictions, logs, all notes.
  - Kept: wagers with others, under "Deleted user", so their scores do not change.
  - A deleted user has no vote and their dispute ends. A round still waiting for them goes on
    without them, or ends if fewer than two participants remain.
  - Backups may hold the data longer. The operator decides how long; the setup guide suggests 30
    days.
- **Abuse limits**: 3 login mails per hour and address, a limit per IP address, 20 invitations
  per day and user, blocking of users. Invitation mails name the sender but never contain the
  claim, which a stranger could use to send any text.
- **Offline with an account**: all open predictions and wagers, and what was opened before, are readable. New predictions, numbers, bets, results and
  edits are saved on the device and sent later; deleting needs a connection. The server stores and shows both
  times: when the user made a change, as the device says, and when the server got it. The first one
  counts, as it is the better one among honest people. The page says that nobody can check it: that can be a reason
  for the group to cancel a bet.
- **Older predictions and wagers**: the user can say from which day a number is, and since when a result is known. The same two
  times are shown.
- **Changes on two devices**: they are joined if they are about different things. If not, nothing is
  overwritten: the user can copy what they wrote, and then loads the version of the server.

## Technical decisions

- **One Go server** for the app and a documented REST API under `/api/`, one origin, in
  `server/` of this repository. The domain stays, so installed PWAs, settings and share links
  keep working. The service worker must not answer `/api/` from its navigation fallback.
- **Docker images** with the Go program and the built app are published with each release.
  Running them is up to the operator, with a setup guide that covers configuration, HTTPS, mail,
  updates, backup and restore.
- **The static site on GitHub Pages stays online** and keeps getting updates from `main`. It is
  built without the account features. If it ever has to stop following `main`, only its CI job is
  turned off, so the last version stays up. Taking it offline is the owner's step, once the server
  runs. Done on 2026-12-28.
- **SQLite** on a local volume, one container at a time. The server is the only true copy.
- **Backup**: stop the container, copy the database file, start it again. Described in the setup
  guide, not automated here.
- **Scores, payouts and settlements are computed in Go and stored** when a result is confirmed,
  so the API can return and total them and later code changes do not alter finished wagers.
  TypeScript keeps its own calculation for use without an account and for previews.
- **One shared file of test cases** for both implementations. It must cover the seeded PRNG
  (UTF-16 code units; products beyond 2^53 lose digits in JavaScript) and half-cent rounding.
- Probabilities are stored as whole hundredths of a percent (33.33% = 3333).
- Session in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie. Mail through plain SMTP, from a
  specialised provider.
- No end-to-end encryption: the server must hide, compare and rank predictions. The privacy
  text must say that the operator can read the data.
- README and SPECIFICATION.md change with release 1. The FAQ ("Is my data stored on the server?
  No.") changes only in builds with accounts: on the static site it stays true.

## Explicit non-goals

- Passwords
- Public wagers in a list, public profiles or groups. A public link to one claim is possible
- A friends list (groups replace it)
- Several people predicting on one claim without a bet
- Moving money, payment reminders, offsetting wagers against each other
- Judges or administrators who decide results

## Open questions

None. The layouts of the claim page and the "New" form were chosen with a prototype, see
[Layouts](ACCOUNTS-SPEC.md#layouts).

### Tag index

**[DEFERRED]**

- Passkeys
- Personal access tokens for the API (designed, see [CLI-SPEC.md](CLI-SPEC.md#api-keys))
