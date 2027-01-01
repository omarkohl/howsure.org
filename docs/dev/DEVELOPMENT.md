# Development

## Setup

```bash
git clone https://github.com/omarkohl/howsure.org.git
cd howsure.org
make help        # List all available commands
make dev         # Start app and server, with demo data
make test        # Run unit and integration tests
make build       # Production build
make lint        # Lint the code
make format      # Format the code
make test-e2e    # Run end to end browser UI tests in Firefox (BROWSER=chromium, webkit or all)
make precommit   # What the CI checks, before you push; the browser tests as above
```

Every target installs dependencies first, so there is no separate setup step.
The underlying `bun run <script>` commands from `package.json` also work
directly.

## Accounts: app and server together

The account features exist only in a build with `VITE_ACCOUNTS=true`, which needs the Go server in
`server/`. What it does: [ACCOUNTS-SPEC.md](ACCOUNTS-SPEC.md).

```bash
make dev            # App with the account features, and the server with new demo data
make dev SEED=no    # The same, but the data stays as it is
make mailpit        # Mails of the server on http://localhost:8025 (make dev starts it too)
make dev-seed       # Only the demo accounts with data, and links to log in
make server-test    # Go tests (included in make precommit)
make server-lint    # Go linter (included too)
make scoring-cases  # After a change of the scoring in TypeScript: new test cases for Go
make api-types      # After a change of server/openapi.yaml: new types for TypeScript
make test-e2e-accounts  # Browser tests with app and server (included too)
```

You need [Go](https://go.dev/dl/) 1.27, [golangci-lint](https://golangci-lint.run/) 2 for the linter
and a C compiler for the race detector in the tests. The mails need [Docker](https://docs.docker.com/engine/install/).

`make dev` starts Vite on `http://localhost:5173`, the address to open, and the server on
`127.0.0.1:8087`; Vite hands `/api/` over to it. The database is
`tmp/dev/db`. Delete the folder to start from zero. `make dev-server` starts only the server, for example to restart it after a change in Go.

The server sends its mails to [Mailpit](https://mailpit.axllent.org/), which delivers nothing: they are all on
`http://localhost:8025`. `make mailpit` starts it in the background; `make mailpit-stop` ends it and forgets the
mails. `scripts/mailpit.sh` has the version.

`make dev` first runs `make dev-seed`, which also works while the server runs. It fills the database with demo accounts: one with
predictions and wagers of 18 months, one that has common wagers with it, a new one, and one that the first has
blocked. Three of them have groups: one as an admin, one without being one. One group has a link to join, and one enough results
for its rankings. A fifth account is deleted, but its wager with the first one is still there. It prints a login link for each of the
others. Running it again replaces their claims, also those with other people, and their groups with
the same ones as of today and leaves other accounts alone; `make dev SEED=no` does not do that. One prediction is expected today, so after noon (UTC) the
server sends a reminder, at its start or within an hour. It also sends mails about an invitation and a proposed result. The data is in
`server/cmd/dev-seed/data.go`. It follows the rules of the server, so a
change of the rules can make it fail.

To use another folder than `tmp/dev/`, set `DEV_DIR` to its absolute path, for all of these commands.

The server can also serve the built app, as in production, on `http://127.0.0.1:8087`:

```bash
make build-accounts
HOWSURE_APP_DIR=$PWD/dist-accounts HOWSURE_BASE_URL=http://127.0.0.1:8087 make dev-server
```

### Screenshots

The pictures in `docs/screenshots/` are on [one page](../SCREENSHOTS.md), and `result.webp` is in the README. To replace them:

1. Run `make dev`, and open the login link of Mia, so that all people are made up. Do it
   right before: the days count back from today.
2. Use a browser in English with a window of 1280 × 800 (in the developer tools: the device toolbar, at 100%).
3. Take each picture as in this table. The address comes after `http://localhost:5173`.

| Picture        | Address                                    | What to do first                                                                                                     |
| -------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `start`        | `/`                                        | Nothing                                                                                                              |
| `new`          | `/`                                        | Under "Everyone", choose Ben and Zoe (the accounts), press the button for a wager with them, and enter a claim       |
| `result`       | the wager "Our team wins on match day 6"   | Nothing                                                                                                              |
| `phone`        | the same wager                             | Window of 390 × 844                                                                                                  |
| `rankings`     | the group "Match days"                     | Choose "Rankings"                                                                                                    |
| `list`         | `/wagers#` and the search below            | Fold "New prediction or wager", open "More filters". Window about 1015 high, so that the totals are in the picture   |
| `stats`        | `/stats`                                   | Cut out the part from "On average you are …" to the end of the two charts, 1160 wide                                 |
| `calculator-*` | `/wager` and the end of the README example | Logged out. For the first two without `&r=1` at the end. Scroll to the top, to "Who takes part", and to "Resolution" |
| `elicit`       | `/elicit`                                  | Nothing                                                                                                              |

The search of `list` uses several filters at once and compares with Ben. Paste it into the search field, with a date about two
months ago:

```text
is:finished is:wager is:mine with:Ben group:"Match days" after:2026-11-01 sort:-score show:ben-demo
```

Save as PNG and convert without loss, which is smaller than PNG and, for these pictures, mostly smaller than with loss:

```bash
cwebp -lossless -z 9 list.png -o docs/screenshots/list.webp  # from the package "webp"
```

Look at each picture before the commit: no real names or addresses, no field with the focus, no text cut off. If it shows
something else than before, change its text in `docs/SCREENSHOTS.md`.

The previews of links to the calculator and of public links, `public/og-wager.png` and `public/og-public.png`, come from
`design/og-wager.html` and `design/og-public.html`:

```bash
for name in og-wager og-public; do
  bun x playwright screenshot --viewport-size=1200,630 --wait-for-timeout=500 "file://$PWD/design/$name.html" "public/$name.png"
done
```

### Docker image and releases

```bash
make image        # Builds howsure:dev
make test-image   # Starts it and tries it out (the CI does both on every PR)
```

How to run it is in [SELF-HOSTING.md](../SELF-HOSTING.md). To publish a version:

1. During development, collect in [CHANGELOG.md](../../CHANGELOG.md) under "Unreleased" what changes for users and for
   whoever runs a server. Links there need a whole address, as GitHub shows the text on its page of releases too.
2. Make the release commit, `chore: prepare release 1.2.3`:
   - `CHANGELOG.md`: rename the section "Unreleased" to `## [1.2.3] - <date>`, and its link at the end of the file to
     `[1.2.3]: https://github.com/omarkohl/howsure.org/compare/v1.2.2...v1.2.3`. **No "Unreleased" stays**, neither
     the section nor the link, so that the changelog of the tag has only what is released.
   - `package.json`: the version.
   - `docs/SELF-HOSTING.md`: the number of the image, if one of its first two parts changes.
3. Make a second commit right after it, `chore: start the next version`. It adds an empty section `## [Unreleased]`
   above the new one, and the link
   `[Unreleased]: https://github.com/omarkohl/howsure.org/compare/v1.2.3...HEAD`.
4. Push `main` with the **release commit** as its last one, not yet with the second one: GitHub tests only the last
   commit of a push.
5. When its CI is green, also in Firefox and WebKit (`gh workflow run e2e-nightly.yml`, or the run of last night), push
   a tag on this commit:

   ```bash
   jj tag set v1.2.3 -r <release commit>
   jj file show -r v1.2.3 CHANGELOG.md | grep Unreleased # must show nothing
   git push origin v1.2.3
   ```

6. Push the second commit.

`release.yml` then tests the image, pushes it to `ghcr.io`, and publishes a release on GitHub with the section of the
changelog. If `CI` and `E2E` are not both green for a push of this very commit to `main`, it runs the checks first, which
takes a quarter of an hour. Without a section for the version it stops at once. A tag such as `v1.2.3-beta.1`
makes a prerelease, which needs a section of its own.

A new number at the end only for fixes, one in the middle for new features and changes of the database. After the
very first release, make the package public in its settings on GitHub: until then nobody else can get it.

## Deployment

[howsure.org](https://howsure.org) is the Docker image with accounts on a server, see above. The CI deploys nothing. The app
without accounts still builds into `dist/`, for any static host.

### Environment Variables

#### `VITE_SITE_URL`

Public URL where the app is deployed. Used for Open Graph and Twitter Card meta tags.

```bash
VITE_SITE_URL=https://yourdomain.com bun run build
```

If not set, meta tags will have empty URLs (local development is unaffected). The build with accounts does not need
it: the server puts `HOWSURE_BASE_URL` there.

#### `VITE_ACCOUNTS` (Optional)

`true` builds the app with the account features. Only for the Go server, at the root of a domain (no
`BASE_PATH`); not for a static site.

#### `BASE_PATH` (Optional)

Path the site is served under, default `/` (a domain root, as with the custom domain). Set it for a sub-path deployment, e.g. `BASE_PATH=/howsure.org/` (slashes are added if missing). It sets Vite's `base`, the PWA `scope` and `start_url`, the service worker's navigation fallback and the absolute URLs in the meta tags (`VITE_SITE_URL` must be the origin only: a path in it would be doubled by `BASE_PATH`). The build also writes `dist/404.html` as a copy of `index.html`, so GitHub Pages serves the app for deep links such as `/wager`. The post-build script runs TypeScript directly and needs Node 22.19 or newer.

```bash
BASE_PATH=/howsure.org/ VITE_SITE_URL=https://user.github.io bun run build
```

#### `VITE_GITHUB_REPO_URL`

GitHub repository URL, to show information about the repository.

```bash
VITE_GITHUB_REPO_URL=https://github.com/yourusername/howsure.org bun run build
```

#### `VITE_GOATCOUNTER_SITE` (Optional)

GoatCounter site name for analytics tracking in the build without accounts. With accounts, the server decides:
`HOWSURE_GOATCOUNTER_SITE`, see [SELF-HOSTING.md](../SELF-HOSTING.md#count-visits). If set, tracking code will be injected during build.
The script is `public/count.js`, an unchanged copy of `https://gc.zgo.at/count.js`: a script from another server could
change at any time and read everything on the page. Before you update it, read what it sends.

**Privacy:** Only page views are tracked (route paths such as `/`, `/wager`, `/elicit`; FAQ pages as `/faq/<id>`). Wager data in the URL hash and the title of the tab, which holds the claim, are never sent to analytics. With accounts, all claims count as `/claims` and all groups as `/groups`, without their id.

`yoursite` is the part before `.goatcounter.com`:

```bash
VITE_GOATCOUNTER_SITE=yoursite bun run build
```

If not set, no tracking code is added (recommended for forks and local development).

## Tech Stack

- React + TypeScript + Vite, Tailwind CSS
- Vitest + React Testing Library for unit and component tests, Playwright for E2E
- PWA with service worker

## Claude Code cloud sessions

Autonomous runs (see `CLAUDE.md`) execute in Claude Code cloud sessions. The repo's
`.claude/` holds the agents and hooks; the SessionStart hook installs dependencies.
The cloud environment itself is configured at claude.ai/code:

- **Network access**: Custom, with the default list plus `cdn.playwright.dev` and
  `playwright.download.prss.microsoft.com` (Playwright browsers).
- **Setup script** (Node 24, as in CI; the image ships Node 22, maybe below 22.19).
  The SessionStart hook puts `/opt/node24/bin` first in `PATH`:

  ```bash
  #!/bin/bash
  curl -fsSL https://nodejs.org/dist/latest-v24.x/SHASUMS256.txt |
    grep -o 'node-v24[^ ]*-linux-x64.tar.xz' | head -1 |
    xargs -I{} curl -fsSL https://nodejs.org/dist/latest-v24.x/{} -o /tmp/node.tar.xz &&
    mkdir -p /opt/node24 && tar -xJf /tmp/node.tar.xz -C /opt/node24 --strip-components=1 || true
  npx -y playwright@1 install-deps chromium || true
  ```
