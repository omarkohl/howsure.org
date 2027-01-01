# Changelog

All notable changes for users and for whoever runs a server.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.4.0] - 2027-01-01

### Added

- The start page for visitors offers to start with friends, shows a finished example, and has ten predictions for 2027
  that open in the calculator, with cookies as stakes

### Changed

- A link to the wager calculator shows its details at once, and asks for your number while somebody has none
- The login page says that you come back to your invitation
- **For whoever runs a server:** visits are counted if `HOWSURE_GOATCOUNTER_SITE` is set, also with the published image.
  The build argument `VITE_GOATCOUNTER_SITE` of the image is gone: set the variable instead
- “Site admin” also shows how many invitations to wagers were accepted, and how many accounts are in two or more wagers
- New wagers and predictions start with cookies as stakes, not with the currency of the country. A choice that you have
  made stays

### Fixed

- In Portuguese, “Open payments” said to open them. It is now “Pagamentos em aberto”

## [1.3.0] - 2026-12-31

### Added

- European Portuguese, for the app and the mails. Browsers set to `pt-BR` get it too
- Notifications in the app, beside the mails: invitations, proposals, their reminders and expected results. A blue dot
  on your picture says that there is an unread one. A notification stays unread until you open it or mark it as read, one or all at once. Read ones are listed for 30 days if you ask for them. Unlike the mails, they cannot be turned off
- Push notifications, which also arrive while the site is closed: turn them on for each device under “Account”. They
  never say what the claim is. The server needs outgoing HTTPS to the push services of the browsers
- “Another day” for a number that is older, for example from a piece of paper: in a new prediction or wager with guests, in “Update”, and when you save a wager of the calculator. There, you also say since when the result is known, so an old wager can count for your own score. Whoever sees such a number also sees when it was entered
- When you save a wager of the calculator, you choose for each of the others which of your guests that is, or make a new guest. Before, whoever had the name of a guest became that guest
- A public link to a prediction or wager, under “More”: with it, people without an account can read the present state, for example a guest or your family. It is in no list and shows only display names. In a wager, all with an account have to agree first, and each of them can end or replace the link at any time
- Under “More filters”, “Seen by” also finds what has a public link, or what any group sees (`is:public`, `is:in-group`)
- A globe marks each prediction and wager with a public link, and a picture of people whatever a group sees, so that you do not forget who can read it. “Edit” and “Propose a change” say it too
- A public link has its own title, text and picture in chats. A chat shows the claim, the display names with their last numbers, and the result. For that, the link is now `/public/…` and not `/public#…`
- When you save a wager of the calculator, you can say that you are none of the people in it. Then all become guests, and you only write it down
- API: `madeAt` in each change of a claim says when it was made. It replaces `waited`

### Changed

- If you have blocked somebody, you now also get the mails about wagers that you have together. A block stops only what is new,
  such as invitations. Before, you could miss a proposed result, and your silence counted as a yes
- A slow mail server does not hold up the page any more. A notice about a changed address that fails is tried again, and
  so are invitations to an email address, also after a restart
- Dropdowns look like the rest of the app, not as the browser draws them
- In the table and the statistics, one can search “With” and take several people. It then shows what all of them take part in
- The wager calculator looks like the form of an account: the table, one card for each person, one slider for two outcomes, and buttons for the amount. Old links go on working. Its head has another color, and above “Share” it says that nothing is saved
- In the menu, “Calculator without saving” is now “Calculator without an account”: you can save from there
- All that you can do with a prediction or wager now and then is under “More”: also to edit, share, copy, cancel, leave and delete it, which was in “Details” and “Log” before
- The details beside the table have the buttons of the page
- The buttons for a link say which one it is: the invitation link, the guest link or the public link
- A link to the wager calculator has its own title, text and picture in chats, which say what it is and that it needs no account
- Beside a table, the links for visitors and the language are below the table, and the white sheet keeps its round corner
- The list of currencies is wider and longer. On a phone, the keyboard comes only if you tap the search
- “Made …, received …” is shown for everything that the server got at least a minute later. If it was on another day, only the days are shown
- A result says on which day it was entered, if that was after the day since when it is known

### Fixed

- After you choose to invite an email address to a group, the cursor stays in the field for the name
- Somebody with whom you share a group has their display name everywhere, also at the table “Everyone” and while they have not answered your invitation to a wager. Before, their username was there
- A form says what is wrong beside the field too, not only at its end
- At the table and in the statistics, a filter that finds little no longer makes the page jump, and the names chosen beside "With" no longer push its field aside
- A reload keeps the width of the side panel as you have left it

## [1.2.0] - 2026-12-29

### Added

- Spanish and French, for the app and the mails
- Admins of a group invite anybody by username: they see the invitation on their start page and get a mail, as with wagers. For somebody without an account there is a link for one person, which can go by mail
- “Enter their numbers myself”, for somebody who has the link to a wager but does not want an account now. The link goes on working: with it, they can take over the wager later
- Every mail ends with what HowSure is, why you got it, how to turn such mails off, and links to the privacy page and the contact. Mail programs can offer their own button to unsubscribe
- Site admins, with their addresses in `HOWSURE_ADMINS`: a page with totals, on which they can change the address of somebody who has lost the mailbox, with a code to their own address, and make a member an admin of a group
- “Clear form” when you make a new prediction or wager
- Buttons beside the amount make it 1 or 5 more or less
- “Make ranges…” writes the outcomes for a number, or for years, months or days, such as “0 to below 5”, from the boundaries that you type
- “Your friends” on the start page also takes somebody new: with a username, an email address or a link
- Under “Account”, choose how days are written, such as 31.12.2026. It counts in texts and fields, on all your devices
- Buttons beside a day move it by 1 or 7 days
- Help on when the reminder of a result comes
- With more than two outcomes, a short text explains what “You expect to be wrong” means
- The start page tells you when somebody does not take part in your wager, or has not answered in time, until you close the message. You can invite them again from there
- Before somebody takes over the wagers of a guest, they see the day, the other people, the numbers and the amount of each one. “These are not mine” ends the link and tells whoever has sent it

### Changed

- The start page has three lists: “For you to do”, “Open” and “Results”, the same ones when you choose people. A mark in the row says if a wager waits, is disputed or is without you. If some entries are left out, the list says how many
- Your friends are in the order of how often and how recently you wager with them, no longer only by the last wager
- When you invite somebody by email, you say what you call them. The others in the wager see that name, and no longer “Invited by email”
- Whoever joins a wager with a link also takes over your wagers with a guest of the same name. They see them before
- If nobody has the username that you type for an invitation, you hear it at once
- Dialogs keep their top in the same place when their content changes, and no longer jump
- A button has a coloured frame only while you use the keyboard, and no longer after a click
- With more than two outcomes, Tab goes from number to number and leaves out the sliders
- The usual amounts are below the field that they fill in, and do not look chosen after a click. The same goes for the usual days.
- With `HOWSURE_CONTACT` set, the answer to a mail goes to that address
- When you change your email address, your other devices are logged out
- The command `group-admin` is gone. A site admin does that in the app now
- The privacy page says more exactly what whoever runs the site, and the admins, can do and read
- The language is a dropdown in the menu and at the end of the page, with an icon
- “Back to overview” is the new name of “Clear” on the start page

### Fixed

- Whoever is invited to a wager and has not answered is at the table and among “Your friends”, and their open wagers count. The lists say for whom a wager waits
- Only people who are in a group with you, or were in a wager with you that has started, see your display name and picture. Everybody else sees your username
- With more than two outcomes, “You expect to be wrong almost half of the time” also stood there when it was more than half
- After “Add Outcome”, one can write in the new field at once
- “Other outcomes, details” no longer closes when you delete the text of the details

## [1.1.0] - 2026-12-28

### Added

- Mails through a relay of your own without encryption, with `HOWSURE_SMTP_SECURITY=none`

### Changed

- **Change your configuration before the update:** `HOWSURE_SMTP_HOST`, `HOWSURE_SMTP_PORT`, `HOWSURE_SMTP_SECURITY`, `HOWSURE_SMTP_USER` and `HOWSURE_SMTP_PASSWORD` replace `HOWSURE_SMTP_URL`, and the server does not start with the old one. `smtps://` is now `tls`, and `smtp://` is `starttls`, the default. Write the password as it is, without `%XX`; see the [guide](https://github.com/omarkohl/howsure.org/blob/main/docs/SELF-HOSTING.md#mail)
- A mail server on the same machine without encryption now needs `HOWSURE_SMTP_SECURITY=none` too

## [1.0.0] - 2026-12-28

The first release with a number, and the first with accounts. The tools without an account stay, and always will.

### Added

- A round table for your friends: choose who takes part, and see your open and past wagers with them
- Wagers with people who have an account (everybody enters a hidden number) and with guests, who can take their wagers along when they get an account
- Results by agreement: whoever does not answer for 7 days agrees. Then the app says who has to pay whom
- Private predictions, with a history
- Groups with shared wagers and predictions, and rankings
- One table for everything, with search, filters, statistics and a comparison of friends
- Help, and short lessons on good thinking
- German, beside English
- A page with who runs the site, set with `HOWSURE_CONTACT`
- A server for the accounts, as a Docker image for amd64 and arm64: `ghcr.io/omarkohl/howsure.org`. It needs a domain, a reverse proxy with HTTPS and a mail account with SMTP; see the [guide](https://github.com/omarkohl/howsure.org/blob/main/docs/SELF-HOSTING.md)

### Changed

- The wager calculator and "How sure are you?" have the same new look. They still need no account, and old links go on working

[Unreleased]: https://github.com/omarkohl/howsure.org/compare/v1.4.0...HEAD
[1.4.0]: https://github.com/omarkohl/howsure.org/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/omarkohl/howsure.org/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/omarkohl/howsure.org/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/omarkohl/howsure.org/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/omarkohl/howsure.org/releases/tag/v1.0.0
