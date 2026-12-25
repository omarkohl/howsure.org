<p align="center">
  <img src="public/icon-192.png" width="96" height="96" alt="Logo">
</p>

<h1 align="center">HowSure Tools</h1>

<p align="center">Two tools: a calculator for fair friendly wagers, and a way to find out how sure you are.</p>

[![CI](https://github.com/omarkohl/howsure.org/workflows/CI/badge.svg)](https://github.com/omarkohl/howsure.org/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Purpose

People often disagree, or claim to be sure, without ever saying how sure. HowSure Tools has two tools for this:

- **Wager calculator**: settle a friendly wager fairly, whatever each side believes.
- **How sure are you?**: put a number on a belief, by choosing between prizes. The result can go straight into a wager.

The aim is honest, calibrated beliefs and accountability for them.

## Use It

**[howsure.org](https://howsure.org)** — works on any device, no installation needed. The site has two tools: the wager calculator (below) and [How sure are you?](#how-sure-are-you). See the [FAQ](https://howsure.org/wager) of the wager calculator for detailed explanations.

<a href="docs/screenshot.png"><img src="docs/screenshot.png" width="50%" alt="Screenshot"></a>

Wagers can easily be shared via the URL. [Here](https://howsure.org/wager#v=2&c=Who+will+become+the+next+mayor+of+Gotham+City%3F&d=Elections+will+be+held+in+November+of+2025.+This+bet+will+resolve+on+November+25th+2025.&s=usd&pn=Bruce%2CAlfred%2CClark&pb=3000%2C45%2C50&ol=Brunette+Nella%2CRob+Bones%2CAntonia+De+Ireland%2COther&pp=58%2C26%2C15%2C1%2C27%2C43%2C23%2C7%2C58%2C34%2C2%2C6&r=1) you can see the wager of the screenshot above.

## What It Does

- 2-8 participants, binary or multi-outcome bets (up to 8 outcomes)
- Fair payouts via Brier scoring (a proper scoring rule that rewards honest predictions)
- Multiple stake types: money (USD, EUR, etc.) or fun stakes (cookies, hugs)
- Share wagers via URL — all data stays in your browser, nothing stored on servers
- Put a number on a belief first, then bet on it (see below)
- PWA: installable, works offline
- On your own server: [accounts](#accounts) that keep predictions and wagers

## How sure are you?

A second tool, **How sure are you?**, helps you put a number on how likely you think something is: by choosing, again and again, between a prize if your claim holds and the same prize if a spinner (or, for small chances, a ball drawn at random) wins. It works for yes/no claims, claims with several outcomes and numbers, ends with a range and a best single number, and can open a wager with your numbers ("Bet on this"). Links to invite a friend to rate the same outcomes, or to share a result, carry everything in the URL. See [docs/dev/HOWSURE-SPEC.md](docs/dev/HOWSURE-SPEC.md).

## Accounts

[howsure.org](https://howsure.org) has no accounts. If you run the site on [your own server](docs/SELF-HOSTING.md), a Docker image, people can also log in with a code from a mail and

- save predictions, change their mind as often as they like, and see later how good they were
- save wagers with friends who have no account: one person types everything
- invite friends with an account, who enter their own numbers without seeing the others first, bet again in later rounds, and agree on the result
- see who still has to pay whom
- get a mail when somebody invites them or proposes a result, and when a result is expected
- share predictions with a group of friends, who see all numbers and notes of them, and wagers, if everybody in them agrees

Rankings in groups are not built. How it all works is in the [specification](docs/dev/ACCOUNTS-SPEC.md).

## Progressive Web App (PWA)

This app is a PWA — it can be installed on your device and works offline. Once installed, it behaves like a native app with its own icon and window.

**To install:** Look for an install button in your browser's address bar or menu (often labeled "Install" or "Add to Home Screen") when you visit [howsure.org](https://howsure.org).

[Learn more about installing PWAs](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## How Brier Scoring Works

Each participant's prediction accuracy is measured with a Brier score (lower = better). Payouts are based on how your score compares to others.

**Example:** Alice, Bob, and Carol bet $40 on whether it rains tomorrow. Tomorrow comes and it does rain.

- Alice: 70% rain → Brier score 0.18
- Bob: 30% rain → Brier score 0.98
- Carol: 50% rain → Brier score 0.50

Alice predicted best, Bob worst. Result: Alice wins $11.20, Carol wins $1.60, Bob pays $12.80.

The key property: reporting your true belief always maximizes your expected payout.

You can find a detailed calculation example in the [FAQ](https://howsure.org/wager#faq=calculation) in the app.

---

## Development

See [docs/dev/DEVELOPMENT.md](docs/dev/DEVELOPMENT.md) for setup and deployment.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security & Privacy

Without an account, all calculations are client-side, and there is no data collection. What a server with accounts stores is on its page "Accounts and privacy". See [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).

## Attribution

Icon by [Freepik](https://www.freepik.com/icon/handshake_1006657).
