# Changelog

All notable changes for users and for whoever runs a server.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

[Unreleased]: https://github.com/omarkohl/howsure.org/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/omarkohl/howsure.org/releases/tag/v1.0.0
