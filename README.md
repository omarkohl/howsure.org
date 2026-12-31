<p align="center">
  <img src="public/icon.svg" width="96" height="96" alt="Logo">
</p>

<h1 align="center">HowSure Tools</h1>

<p align="center">Friendly wagers and predictions, for people who want to be less sure and more often right.</p>

[![CI](https://github.com/omarkohl/howsure.org/workflows/CI/badge.svg)](https://github.com/omarkohl/howsure.org/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Purpose

People often disagree, or claim to be sure, without ever saying how sure. Here everybody says a number, and a small stake makes it an honest one. In time you see how good your numbers are. The aim is honest, calibrated beliefs, not gambling.

<a href="docs/SCREENSHOTS.md"><img src="docs/screenshots/result.webp" width="100%" alt="A finished wager: three friends at a round table, each with their number, and beside it who was closest and who pays whom"></a>

[More screenshots](docs/SCREENSHOTS.md)

## With an account

This is what the app is made for. Go to **[howsure.org](https://howsure.org)**, log in with a code from a mail, sit down with your friends at the table, and

- make wagers with friends who have an account: everybody enters their own hidden number, and all agree on the result
- make wagers with guests, who have none: you type their numbers, or they answer with a link. If they get an account later, they can take their old wagers along
- save predictions of your own, and change your mind as often as you like
- see who still has to pay whom
- share wagers and predictions with a group of friends, with rankings
- dig deeper: one table with search and filters, statistics, and a comparison with your friends
- get a mail when somebody invites you or proposes a result, and when a result is expected

If you prefer to keep the data yourself, [run your own server](docs/SELF-HOSTING.md) with one Docker container. How it all works is in the [specification](docs/dev/ACCOUNTS-SPEC.md).

## Without an account

Two tools need no account, and that will always stay so. Everything stays in your browser, and a link that you share holds all the data itself. Use them too on **[howsure.org](https://howsure.org)**, on any device:

- **Wager calculator**: settle a friendly wager fairly, whatever each side believes ([example](https://howsure.org/wager#v=2&c=Who+will+become+the+next+mayor+of+Gotham+City%3F&d=Elections+will+be+held+in+November+of+2025.+This+bet+will+resolve+on+November+25th+2025.&s=usd&pn=Bruce%2CAlfred%2CClark&pb=3000%2C45%2C50&ol=Brunette+Nella%2CRob+Bones%2CAntonia+De+Ireland%2COther&pp=58%2C26%2C15%2C1%2C27%2C43%2C23%2C7%2C58%2C34%2C2%2C6&r=1), [FAQ](https://howsure.org/wager)).
- **How sure are you?**: put a number on a belief, by choosing between prizes. The result can go straight into a wager.

The calculator does this:

- 2-8 participants, binary or multi-outcome wagers (up to 8 outcomes)
- Fair payouts via Brier scoring (a proper scoring rule that rewards honest predictions)
- Multiple stake types: money (USD, EUR, etc.) or fun stakes (cookies, hugs)

The whole app is in English, German, Spanish, French and European Portuguese, and a PWA: installable, and the tools work offline.

## How sure are you?

A second tool, **How sure are you?**, helps you put a number on how likely you think something is: by choosing, again and again, between a prize if your claim holds and the same prize if a spinner (or, for small chances, a ball drawn at random) wins. It works for yes/no claims, claims with several outcomes and numbers, ends with a range and a best single number, and can open a wager with your numbers ("Bet on this"). Links to invite a friend to rate the same outcomes, or to share a result, carry everything in the URL. See [docs/dev/HOWSURE-SPEC.md](docs/dev/HOWSURE-SPEC.md).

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

Without an account, all calculations are client-side, and there is no data collection. With an account, the server stores your wagers and predictions: what exactly, and for how long, is on the page "Accounts and privacy". See [SECURITY.md](SECURITY.md).

## License

MIT — see [LICENSE](LICENSE).
