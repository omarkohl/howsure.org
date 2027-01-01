# Decisions for review: accounts

Temporary file for the owner's review; to be removed from all commits. It lists what the
requirements and the first version of the spec did not settle. The rules themselves are in
ACCOUNTS-SPEC.md. **(!)** marks decisions that are hard to change once real data exists, or that you
may well see differently.

## Procedure

- The spec for releases 2 and 3 was written before the code of release 1, so that the tables fit
  from the start.
- No prototypes for the screens of releases 2 and 3: they reuse the chosen layouts (tabs, actions at
  the bottom, one question per screen).

## Changes to the spec of release 1

- `settlements` has its own id: after a correction, two people can have a paid and an open
  settlement on the same wager.
- `claims.known_on` stores the day as picked. A timestamp alone shows another day to people in other
  time zones, and near New Year it would count for the wrong year.
- **The app keeps the copies for offline reading, not the service worker.** A copy has to know whose it is
  and how old, and must be gone after a logout in any tab. Every list, claim and statistic can be read,
  not only three addresses, but only what was opened before on this device.

## Release 1

- **Compression and HSTS are left to the reverse proxy.** Proxies do both with one line. HSTS from the
  server would also bind the domain for months, even after going back to the static site.
- **Without the built app the server starts anyway**, with a warning and only `/api/`, so that
  development needs no build. A broken image would start too: the image test must also load `/`.
- **Rounding can exceed the max bet by up to 3 cents**, as in the calculator: if one of eight people is
  wrong with a max bet of 100, they pay 100.03. The server does the same, as both must agree;
  changing it would also change the payouts of old links. The account says beside the amount how much
  rounding can add; the calculator does not.
- **Max bet of at most 99,999,999.99** on the server; the calculator has no limit. Up to there, and
  with probabilities in whole hundredths of a percent, both calculate the same to the cent.
- **A wager from the calculator is rounded to hundredths when it is saved**: the calculator itself
  fills in numbers such as 33.333...%, the server cannot store them. Largest remainder, so that they
  still add up to 100%; the user sees the rounded numbers first. A payout can differ slightly.
- **The login code is in the subject of the mail**, so people can read it from the notification. On a
  phone it can show on the lock screen too; the code works only in the browser that asked for it.
- **Only plain ASCII addresses**, stored in lower case: `Omar@...` and `omar@...` are one account.
- **Wrong codes end only the code**, not the link in the same mail. Otherwise somebody who asks for a
  mail to your address could make it useless.
- **The page of a login link shows the address** and who is logged in now, before the click. Otherwise
  a link that somebody sent you could log you into their account without you noticing. The link stays
  valid in every browser, as it often opens outside the installed app.
- **One client gets at most 50 login mails per day**, besides the 20 per hour. Without it, a single one
  could use up the 500 of the whole site.
- **A mail that cannot be sent is an error for the user**, and does not count for the limit of the
  address.
- **Analytics no longer get the title of the tab**, in the static build too. The calculator puts the
  claim into it, and GoatCounter sends the title by default. howsure.org has no analytics today; this
  concerned only deployments with `VITE_GOATCOUNTER_SITE`.
- **Three development dependencies**, none reaches the user: `openapi-typescript` generates the types
  from `openapi.yaml`; `ajv` and `yaml` compare the real answers of the server with it in the browser
  tests. `openapi-typescript` does not list TypeScript 6 yet but works with it; the `overrides` entry
  in `package.json` is only for `npm install`, the fallback of cloud sessions.
- **After an expired session, the navigation stays that of a logged-in user**, with a banner. The
  calculator does not come back without a word, as nothing in it would be saved.
- **Adding or removing an outcome replaces the only entry** with new numbers from now on. Keeping its
  date would let people change old numbers.
- **Two outcomes of a claim cannot have the same name**; the calculator allows it.
- **Account and "How sure are you?" are in the footer** when logged in, beside the calculator: on a
  phone there is no room beside Home, Predictions, Wagers and New, as in the picture you chose.
- **Typed text survives an ended session** (`sessionStorage`), and the login leads back to the form. If
  another account logs in in the same browser, in whatever tab, the text is gone in all of them.
- **After "Log out on all devices", other devices hide the typed text but do not delete it.** They learn
  of the logout only when they ask the server. The text stays in the storage of that browser tab until
  somebody logs in there: the same person gets it back, for another one it is deleted.
- **Enter in the claim goes to the number** instead of saving 50%, which the user could not delete.
- **Saving again after a lost answer does not save twice**: each form for a new claim has a random key.
  Only new numbers for a prediction can be there twice, which changes no score and can be deleted.
- **In the chart each person has a shape besides the color** (circle, square, triangle, diamond), so
  nobody needs to tell colors apart. The prototype had circles only.
- **The chart ends today if the expected result is far away**, otherwise the first months of a
  prediction for 2030 would be one crowded spot on the left.
- **The lists have no pages**: all own claims come at once, a few hundred at most for one person.
- **With a result, there are no new numbers and no other outcomes**; removing the result opens the
  prediction again. A later number would not count, and could look as if one had known. Entries can
  still be deleted, as the requirements say, although that changes the score; the question before it
  says so. In a group, the visible trace of a deleted entry is the answer to that.
- **Every score is compared with a blind guess** (the same probability for each outcome, 0.50 with two),
  as "0.18" alone says nothing to most people. The average score is compared with the average blind
  guess for the same predictions.
- **A group of the calibration needs three different predictions**, not three outcomes: one question
  with eight outcomes at 12.5% would fill a group alone.
- **Guests of a wager have different names, and the amount is at least 0.01.** The calculator allows equal
  names and 0; such a wager has to be corrected when it is saved to the account. "You" and the own
  username are not possible either, as "You pay you" would mean nothing.
- **Editing the text of a finished wager does not change its payouts**, although the text decides who gets
  a rest of a cent. Setting the result again uses the new text.
- **The links of `make dev-seed` work for a week**: they come from a login mail that is dated ahead in
  the development database. The server has no shortcut for the demo accounts.
- **`make dev-server` and `make dev-seed` ignore `HOWSURE_DB`** and use `DEV_DIR` (default `tmp/dev`):
  an exported variable could point to a real database.
- **"Now" of a wager shows the numbers of the bet**, not the last private one: the bet is what the
  others hold the user to. The private one is a line below it, with "Only you see that".
- **The question "Does somebody disagree?" comes after every new prediction**, although release 1 has
  only one answer besides "Not now". It is one click more for people who only predict.
- **Numbers and results can be from the past, and everybody sees when they were entered** (replaces "a result of the
  calculator is known since today"). Whoever wrote a prediction on paper wants it in their score. Nobody can check the day,
  so both days are shown, and rankings count only what a group saw before the result.
- **Only a wager in which you take part can be saved.** One between two others stays a link: the data
  model always has the owner among the participants, and all counts and lists depend on it.
- **"Which one are you?" has nothing chosen beforehand**, although the first participant would often be
  right: a wrong choice gives you somebody else's numbers, and nobody would notice.
- **`/wager` leads to "New" also when the session has ended**: this browser still belongs to somebody
  with an account, and nothing typed there would be lost.
- **The wager waits for the login for 15 minutes in this browser, for the address that asked for the
  mail.** Somebody else who logs in here in the meantime does not get it.
- **A result of "How sure are you?" has one button with an account, "Save or bet on this"**, instead of one
  for each: both lead to "New", where the question after saving is whether to bet.
- **Logging out deletes the runs of "How sure are you?" in this browser tab**, also those from before the
  login. After "Log out on all devices", they stay on the other devices until another account logs in
  there: the tool works without an account, so there is no login to hide them behind.

- **Pages of an older version are refused by the server, not converted.** After an update that changes the
  API, everybody sees "There is a new version of this app" once and loads it with one click. This has to
  be in the first release, as old installed apps cannot be taught it later.
- **A prediction written offline stays on the device until you save or discard it**, also when the app is
  closed. The start page and "New" list all that wait, with the time; they never disappear on their own. The
  same holds for a prediction whose "Save" got no answer or was refused. After "Log out on all devices" the
  texts are hidden, but still on the device; "Log out" there deletes them.
- **Other forms can be filled in offline too, but say first that nothing can be saved.** Their text stays
  only in the tab. Buttons do not disappear from a page that is open when the connection goes.
- **After 3 seconds without an answer, the page goes on with what the browser has**: the last copy, or the
  text typed before. Somebody who holds the device could reach the same by switching off the network.

- **A new address needs a code from the present mailbox, then one from the new.** There is no password to ask for.
  Otherwise somebody with your unlocked device could take over the account. The price: whoever has lost the
  mailbox cannot change the address, only the operator can help.
- **Only the device in use stays logged in after a new address.** The reason for a new one can be a lost device or
  mailbox. Until 1.1, all stayed.
- **An address that has an account already gets a mail that says so**; the user who typed it only waits for
  a code. The page cannot say more, as it would tell strangers who has an account.
- **Deleting needs only the code, no second question.**
- **Nobody can take a username that somebody has changed, or of a deleted account**, not even the same person: friends know
  people by it, and a name that is given away cannot be taken back, while the names can be set free later. The server keeps
  only a hash without a time. Whoever has the database can still try out names, as they are short.
- **An account can change its username 3 times a day**, so that nobody uses up many names. A typing mistake can be corrected,
  but the wrong name is gone too.
- **The export is for reading, not for importing**: names, percent and dates instead of ids and hundredths.
- **Deleted text is also overwritten in the database file** (`secure_delete`), which costs a little time for
  each deletion.

- **Reminders go out at noon UTC of the expected day.** The server does not know the time zones; at that time
  the day has begun everywhere. In Europe it is 13:00 or 14:00, in New Zealand already the night after.
- **Rather no reminder than two**: it is noted before it is sent, so a crash at the wrong moment loses one mail.
  So does a mail server that takes the mail and then does not answer. The start page shows the prediction anyway.
- **No reminder for a day that has begun already when you set it**, also by a change or by removing a result:
  you have just looked at it. It holds for all who take part, as nobody gets one for a new prediction like that.
- **Reminders come at most 3 days late and 10 a day per person**, the rest is only on the start page. Without
  that, a long stop or predictions for the last day of a year would end in a pile of mails.
- **Reminders stop when 300 of the 500 mails of a day are used**, so that people can still log in.
- **The mail does not name the prediction.** You see only that one waits, and have to open the link.
- **The link in the mail turns off all reminders without a login**, for 90 days after the mail. Whoever has
  the mail can do that, but nothing else.
- **A second migration for the reminders**, so that databases from this development stay usable.

- **(!) The published image counts no visits.** It would count those of everybody who runs a server in your
  GoatCounter. If howsure.org moves to the server and you want to go on counting, build your own image; the
  guide has the command. (Since then, `HOWSURE_GOATCOUNTER_SITE` turns it on for the published image.)
- **Tags**: `1.2` follows the fixes of 1.2, `latest` is the highest version, and a prerelease only gets its full
  number. What you mark as "latest" on GitHub does not count: the numbers decide. The guide uses `1.0`, as a new version can change the database, and the
  way back needs a backup.
- **The server writes its address into the page**, so that one image works for every domain.
- **The guide uses a folder `data` with your own user**, not a Docker volume: a backup is then a plain copy.
- **Backups need a stop of a few seconds.** A copy while running would need a command of its own.
- **`release.yml` tests the accounts only in Chromium**, and starts the image for `arm64` in an emulator. Firefox
  and WebKit run each night (`e2e-nightly.yml`), so look at that result before you push a tag.

- **One page "Accounts and privacy" instead of more questions in the FAQ dialog.** The dialog belongs to the
  calculator; people need the answers before they log in.
- **The page "Contact" says who runs the site**, from `HOWSURE_CONTACT`, as only the operator knows. It has a name
  and an email address, no postal address.
- **The page tells people that Google sees their IP address**, because of the font. The version without accounts
  loads the same font and does not say so; its text stays as you wanted.

## Release 2

- **(!) One link per person**, usable once, instead of one link for all. The server has to know who is
  missing to reveal a round by itself. Cost: for three friends you send three links.
- **New people join with a new round** (you asked for joining later), not by entering a revealed one:
  that would change the payouts of a binding round. The others can prefill their last numbers or
  decline.
- **(!) Nobody votes about a new person**, and any participant can invite one. They see the earlier
  notes after their first round is revealed, and from then on have a vote on the result.
- **Username, address and guest are separate choices.** "Only a link" was one of them before, but it was not clear that
  whoever opens it needs an account. Now the user says who types the numbers of a guest. In a single field, a typed first name
  could be the username of a stranger, who would then see the claim.
- **An email invitation is listed with a name that the user types**, never with the address, also not for
  people with an account: the difference would tell who has one.
- **One round at a time** can wait for answers.
- **An invitation that nobody used in 7 days starts the round without that person** (or ends it, if fewer than
  two are left), within two hours. Otherwise the numbers of the others would stay hidden until the owner acts.
- **Declining a link needs no login.** Whoever has the link can thus say no for the invited person; the inviter
  can renew it.
- **The start page does not show the text of an invitation**, only who invites: anybody who knows a username could
  otherwise put any text on it.
- **After a change by others, nothing is sent again by itself** for a waiting round: starting it with other people, or
  giving numbers for them, is a new decision.
- **No new private numbers while a round waits**, in the app: beside "Change my numbers" they would be taken for the
  answer. They are possible again after the start.
- **A round that never starts** gives its numbers back to each person's private log.
- **Guests in later rounds** only if the owner enters new numbers for them.
- **(!) Silence does not count for somebody who disputed before**, also for later proposals. The
  requirements say "until all agree", but do not say what silence means after a dispute.
- **A correction, and counting a round that was revealed too late,** need an explicit yes from
  everybody: the requirements say "if all agree".
- **With guests only, late rounds count**: the owner is the only one who has to agree.
- **(!) A correction takes payments into account that were already received.**
- **Leaving does not end the vote** of a person in an open round. Otherwise the others could cancel a
  round against somebody who left.
- **The owner's role passes on** to the person who joined first when the owner deletes the account.
- **50 mails per day** that one user causes to others, besides the 20 invitations: proposing and
  withdrawing rounds would otherwise send any number of mails.
- **One person gets at most 10 such mails per day**, from however many accounts. The rest is on the start page.
  Whoever wants to can use up the 10 mails, so that you get none about the invitations of your friends.
- **After an account is deleted, a hash of the address stays for a day**, for these limits and that of mails with a
  code. Otherwise somebody could delete the account and start again after each 20 invitations. Nobody can get the
  address back from it.
- **A block stops only what is new. A common wager goes on as before, with all mails and notifications** (user, 2026-12-31).
  Before, no mails came about the proposals of a blocked person. But silence is a yes to a result after 7 days, so somebody
  could lose a wager and never hear of it. The user has agreed to the wager, but not to an invitation, even if that was open
  before the block. Rejected: that silence is no yes to a blocked person, as the wager could then stay open for
  good, and the other person could guess the block. Also rejected: proposals only in the app, as one more rule to explain.
- **A link from a blocked person still works.** The user has opened it on purpose, and a link that fails would
  tell the sender about the block.
- **The start page has an invitation without its claim, and one click leads to it.** The text of a stranger must not
  appear on the page that everybody opens first.
- **`make dev-seed` deletes the wagers of the demo accounts also for others who take part.** The server lets nobody do
  that, but otherwise a second run would double them.
- **Blocking an unknown username is an error.** It tells whether a username exists, as choosing a username does
  too. Otherwise a typing error would go unnoticed.
- **Invitation mails can be turned off with a link in them**, without a login, like reminders. For this the
  server keeps for 90 days who has got a mail and when, but only for a day who caused it.
- **Reminders and invitations share 300 of the 500 mails of a day**, so that 200 are left to log in.
- **Silence counts only 2 days after the reminder**, which waits if a mail cannot go out. After a stop of the server or
  of the mail server, nobody loses money without having been told.
- **Whoever turns the mails off can still agree by silence.** Otherwise one click would let anybody hold up every
  wager. The start page shows the proposal.
- **Silence is consent to a result that leaves out a round which started too late**, as to any other result. The user
  prefers less work among honest friends. Only to count such a round, all have to say yes, as the requirements want.
- **A reminder that may not have arrived is sent up to three times**, then silence counts. A dead address must not hold
  up a wager for good.
- **While a correction is open or disputed, the confirmed result counts.** Otherwise the loser could stop a payout
  at any time by proposing something else.
- **No result while the first round waits.** The owner withdraws or starts it first. To ask people who have no
  bet yet would make no sense.
- **Proposals and votes need a connection.** They do not wait on the device like other changes: a late yes would be about
  payouts that the user saw days ago.
- **Agreeing and disputing ask once more.** The question repeats who pays whom, and stays about what the user has seen even if
  the page changes under it.
- **Decided and withdrawn proposals are deleted**, with their votes. Nobody needs them, and they are data about people.
- **People who take part already have no deadline for a new round.** The proposer can start without them. After a deadline,
  somebody on holiday would miss a round for which they were only late.
- **After 7 days, everybody with an earlier bet can withdraw a later round**, but not start it. Otherwise a proposer who does
  not come back would stop all new rounds.
- **A round does not start for two days after a proposed result was withdrawn.** While it was proposed nobody could change their
  numbers, so nobody should be surprised that they are visible.
- **One mail a day about the result of one wager, and one about its new rounds.** Otherwise somebody could propose and withdraw
  until the other person gets no mails about anything else.
- **The numbers of a cancelled round still count for the own score.** Only the bet goes. Otherwise people could agree to
  remove their bad predictions.
- **A proposal to cancel a round ends after 7 days**, and with a proposed result. Otherwise an early yes could be used
  once it is clear who wins.
- **A round can be cancelled after the result**, if all in it say yes. What others win or lose does not change, but whom
  they pay can.
- **Whoever joins for a later round sees nothing of the earlier ones before the start**, only how many there were.
  The numbers of friends would influence their own.
- **Declining a round is not final.** As long as it waits, one can still answer.
- **The mail about a new round follows the setting for invitations**, as both ask for numbers. It does not count for the 20
  invitations of a day, only for the 50 mails.
- **A new round needs a connection**, also with guests only. It does not wait on the device: what one risks in total, and
  whether another round waits, can have changed by then.
- **In a new round, the numbers and guests of the last one are filled in, but not the amount.** Whoever bets again should
  think about how much they risk.
- **If two people propose a round at the same time, the numbers of the second one go into their answer** to the first one,
  and are only sent when they say so.
- **The numbers of a cancelled round stay in the chart.** They count for the own score, so a gap would be wrong.
- **The payment to a deleted account can be marked by whoever pays**, or by the owner. Nobody else could, and it would stay
  open for good.
- **The owner sees payments between others in the open payments only if nobody else can mark them** (user, 2026-12-25). One
  to a deleted account is there only if a guest or another deleted account pays it: otherwise whoever pays has it in
  their own list.
- **To say that a payment is not received after all needs nobody's consent**, also after a correction. What is still to
  pay is then calculated again.
- **A payment is marked only with a connection.** One that waits on the device could be out of date after a correction.
- **Whoever only waits to join with a new round also has to agree to another text.** Their numbers are for the present one.
  For results and cancelled rounds they have no vote.
- **A proposal to change the text ends after 7 days**, and with a proposed result, like one to cancel a round. There is only one of
  the two at a time: the page and the lists have one question for the user.
- **The text can be changed after the result**, if all say yes. Who pays whom stays as it is, until there is a correction.
- **Earlier texts are kept only if all have agreed to the change.** What the owner has tried before somebody joined stays
  private.
- **"Make my own copy" is only for a wager that has started and has no result.** A copy of a prediction would leave an empty
  one behind, and after the result the score would be gone until the copy has one too. After the result there is "Bet again"
  or "Predict again", which moves nothing.
- **"Bet again" does not fill in who has left the wager, nor whom the user has blocked**, and says so with their names. Who
  has left does not want to be asked. One can still add them.
- **"Bet again" fills in guests only for the owner.** The others do not speak for them, and would bet with numbers that nobody has
  said. They can type the name.
- **"Bet again" does not fill in the amount**, as in a new round: whoever bets again should think about how much they risk.
- **What one says in a round that starts after the copy goes into the copy too**, unless the outcomes have other names there or
  it has a result. Else it would not count for any score.
- **Deleting a copy gives the other entries back to the original**, also those of its later rounds. Only what was
  entered in the copy is lost.
- **Original and copy need a result each.** The text of the copy can be different by then.
- **The others see who has left.** Else nobody would know why somebody is not in a new round.
- **Whoever has left cannot propose a round**, but everything about earlier rounds stays possible, private entries too.
  Coming back is one click.
- **Whoever has proposed the round that waits cannot leave before it has started or is withdrawn.** Nobody else could do
  that for them.
- **An owner who leaves stays the owner**, and speaks for the guests. Handing the wager over would be hard to undo when
  they come back.
- **Wagers that one has left are not in "All"**, as the requirements say that they disappear from the lists.

## Release 3

- **(!) A wager can be withdrawn from a group only if all agree**, a personal prediction at any time.
  Otherwise the loser takes the wager out of the ranking.
- **A withdrawn prediction leaves a line without its text.** The requirements only say "the group sees
  that it happened".
- **In a wager, the own log can only be shared with groups that see the wager**: the claim text also
  belongs to the others.
  A log that was shared before the claim became a wager stays shared.
- **(!) Silence is no consent to share a wager.** The requirements say "needs everyone's consent", and what others have seen
  cannot be taken back. The same for withdrawing it.
- **(!) Whoever joins a group later sees what was shared before.** The requirements say "members see everything in a shared item",
  and the rankings count it. `/privacy` says so.
- **To share a wager also needs those who only wait for a round**, as the group would see their numbers too.
- **Everybody in a wager can propose to withdraw it from a group**, not only its members: it is about their numbers.
- **Before joining, people see the name of each group and how many are in it**, but not who: a group is private.
- **Of a proposed text or a round to cancel, a group sees nothing**, and of earlier texts only those that it has seen before.
- **A shared log shows the numbers of a bet as normal entries**, without saying that there is a wager: the others have not
  agreed to that. Nor does it say that numbers of a waiting round are hidden for now: that would tell of the wager.
- **The numbers of a round that never started are in the log, also if it is shared.** Whoever has answered may not expect that,
  but a shared log is whole, and nobody bets with them any more.
- **A copy takes the groups of the log along.** Otherwise a copy would be a way to withdraw a prediction without a trace.
- **When a wager with others is withdrawn from a group, the logs in it are too**, as they could not be shared without it.
- **Who leaves a group takes the lines about withdrawn predictions along.** They are only of interest while the person is there.
- **A proposed result ends the question who sees the wager**, like all other questions. It can be asked again after the result.
- **"Bet again" does not fill in the groups**, and the short forms cannot choose any: showing a wager to others is a choice of
  its own each time.
- **Admins can remove members.** Not in the requirements, but a forwarded link would otherwise let
  somebody in for good.
- **To remove a member ends the link of the group.** Otherwise the person could come back with it at once. Leaving does not
  end it.
- **A block has no effect in groups.** The requirements only say that users can be blocked. Whoever blocks somebody still
  sees them in a group, and they see nothing of the block. A group is private, and nobody gets mails from it.
- **Nobody can take the role of an admin away**, except by removing the person. The requirements only say "appoint".
- **All admins are equal**, so one can also remove the person who has made the group.
- **At most 100 members in a group, and 50 groups for one user.** The requirements name no limits.
- **Groups and what is shared in them are not loaded ahead for reading offline**, only kept once they were opened. It can be
  a lot, and is not about the user. What was withdrawn stays readable in such a copy until the next visit with a connection.
  The user reads that before sharing.
- **At each visit the browser loads all copies again in which there can be somebody else.** To compare them with what the
  server says needs a rule for every way in which something can disappear. That is one request for each page that was opened, but
  not for predictions with a result that nobody else has to do with: these become many. If one is changed or deleted on another
  device, the old copy stays until it is opened, or until the logout.
- **Members can predict the same thing at any time**, not only after the result: that is what a group is for.
- **Without a login, the link of a group says only that it works**, not who has sent it, as it belongs to all admins.
- **The ranking of personal predictions uses the whole log**, also the time before it was shared.
- **It also counts numbers that somebody shares from a wager.** The requirements define a personal prediction as a claim with
  only its creator's log. But a group that sees only the log does not hear that there is a wager, and to leave it out would tell.
- **"Shared before the result"** compares with the date the result became known, not with the click.
  Whoever withdraws something and shares it again after the result takes it out of the ranking for good.
- **Rankings are in no offline copy**, as nobody could tell from one that somebody has withdrawn a part of it.
- **Scores are compared as they are shown, in hundredths**: what looks the same has the same rank. The requirements name no rule
  for ties.
- **The others in a wager are all with an account, also those who are not in the group.** Otherwise the same wager would give
  other scores in each group.
- **A wager with guests only is not in the ranking**, as there is nobody to compare with.
- **Everybody in the group is listed, also with too few results**, with their number.
