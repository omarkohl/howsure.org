# HowSure Tools

Brier scoring calculator for friendly wagers. PWA with React + TypeScript + Tailwind.

## Dev Workflow

- **TDD**: Write tests first, then implement
- **Version control**: Use `jj` (jujutsu), not git. Exception: cloud sessions
  (`CLAUDE_CODE_REMOTE=true`) have no jj; use git there
- **Commits**: Conventional commits (`feat:`, `fix:`, `refactor:`), semantic units
- **Commit messages**: subject at most 72 characters, body wrapped at 80
- **Package manager**: Use `bun` (not npm/yarn)
- **Pre-commit**: Run `make precommit` before committing (autonomous runs: see below)
- **Common tasks**: See `make help` (the Makefile wraps the bun scripts)

## Key Docs

- [Specification](docs/dev/SPECIFICATION.md) - Full requirements
- [howsure requirements](docs/dev/HOWSURE-REQUIREMENTS.md) - Scope extension: site shell, belief elicitation (tool 2)
- [howsure spec](docs/dev/HOWSURE-SPEC.md) - What tool 2 does in the code, and the values the requirements left open
- [Accounts requirements](docs/dev/ACCOUNTS-REQUIREMENTS.md) - Scope extension: accounts, stored predictions and wagers, groups. All releases are built
- [Accounts spec](docs/dev/ACCOUNTS-SPEC.md) - How it works, by release (all are built): data model, API, login, rounds, votes, groups, scoring rules
- [CLI spec](docs/dev/CLI-SPEC.md) - `hws`, the command line tool, and the API keys for it. Designed, not built
- [Addresses](docs/dev/URLS.md) - What goes into the path, the query or the hash of a URL, and when to change it
- [Self-hosting](docs/SELF-HOSTING.md) - Guide for whoever runs the server: start, proxy, mail, backup, update
- [Historical calculations](docs/dev/historical-calculations/) - How the expected outputs were derived (not used by any test)

## Glossary

Short names that the user and Claude use with each other. The app itself does not use them.

- **CWAA**: calculator without an account, the wager calculator at `/wager` that keeps everything in the link

## Architecture

- `src/domain/` - Pure wager logic, no DOM: types (`wager.ts`), Brier scoring and settlements (`brier.ts`), payouts of every outcome and expected values (`expectation.ts`), step-by-step trace of a resolution (`explanation.ts`), prediction rules (`predictions.ts`), stakes catalog and formatting (`stakes.ts`), the seeded PRNG (`prng.ts`), defaults
- `src/domain/elicitation/` - Pure logic of tool 2 ("How sure are you?"): log-odds grid and formatting (`logOdds.ts`, `format.ts`), the band rule and the quick and thorough searches (`bandRule.ts`, `quickSearch.ts`, `thorough.ts`), the reference lottery (`lottery.ts`), the yes/no trace and the hand-off to a wager (`trace.ts`, `handoff.ts`); for several outcomes and numbers: model and tiers (`model.ts`), coherent bands (`coherence.ts`), comparisons and spot checks (`comparisons.ts`), the question choice (`multiRun.ts`), results, trace and fixes (`multiResult.ts`, `multiTrace.ts`, `fixes.ts`, `insights.ts`) and bucketing of curves and bars (`bucketing.ts`). The values the requirements settle are in `constants.ts` (the search constants are beside their searches)
- `src/storage/` - Browser persistence: the URL hash format (`urlHash.ts`) and the remembered stakes preference (`stakesPreference.ts`); for tool 2 the stake and yes/no runs, invites and result links (`elicitation.ts`), the runs of several outcomes and numbers (`multiRun.ts`, `continuousRun.ts`), their answers codec with replay (`multiAnswers.ts`), their result links (`multiShare.ts`) and the age of a stored run (`runAge.ts`)
- `src/ui/` - The shared look: page, buttons, fields, faces, sheets, the table. All tools use it
- `src/learn/` - Short lessons on belief and bets (`/learn`), and `Why`, which opens one beside a field
- `src/i18n/` - Languages: the English text is the key (`t`, `plural`, `Trans`), `de.ts` and `de/` have the German ones, `es` and `fr` the same way (their type is that of `de.ts`)
- `src/components/` - React UI components; FAQ content lives in `components/faq.tsx`; the screens of tool 2 are in `components/elicit/` (FAQ in `elicit/faq.tsx`)
- `src/Site.tsx`, `src/routes.ts`, `src/routeTable.ts` - The site shell: path routes (landing page, wager calculator, tool 2); route names live only in `routeTable.ts`
- `src/App.tsx` - Holds the single `Wager` state and wires components to it
- `src/account/` - Screens and API client of the accounts, only in the build with `VITE_ACCOUNTS=true`
- `server/` - Go server for the accounts: serves the app and its API, stores in SQLite, sends mails, scores (packages: see the accounts spec). `make dev` starts it with the app and new demo data, `make dev SEED=no` keeps the data
- `shared/scoring-cases.json` - Test cases for the scoring in TypeScript and in Go
- `playwright.accounts.config.ts`, `e2e-accounts/` - Browser tests of the build with accounts against the Go server
- Headless UI for accessible primitives
- decimal.js for all probability and money arithmetic
- lz-string only to read legacy (v1) share URLs

## E2E Tests (Playwright)

These tests MUST try to imitate real users and not rely on hidden test IDs and similar. Use accessibility information, labels and similar information.

## Important Details

- Probabilities: slider = 1% steps, text input = 2 decimal places
- Auto-distribute: only when total < 100%, only to untouched fields
- Stakes (not "currency"): supports money and fun options (cookies, hugs)
- Payouts must sum to zero; use seeded PRNG for rounding tiebreaks
- Tool 2: the next question is a pure function of the seed and the answers; links are checked by replaying them and accepted only in their canonical spelling; the winning chance of the lottery is never a headline figure (anchoring)

## Autonomous runs

A run follows `.claude/run/PLAN.md` (steps, settled decisions) and records itself in
`.claude/run/PROGRESS.md`. The main session orchestrates and writes no code:

1. Per step: the `implementer` subagent (one instance, reused) implements and commits;
   a fresh `reviewer` reviews the commit; the implementer acts on the findings.
2. One step = one commit, with the step ticked in PLAN.md and a short PROGRESS.md entry
   (only what the diff does not show: decisions, deviations, open problems). A step too
   big for one commit is split into lettered sub-steps in PLAN.md first.
3. Checks per step: `make format lint typecheck test`, plus
   `bun x playwright test --project=firefox <specs>` (`chromium` in the cloud) for the E2E specs the step adds or
   touches. If browsers cannot be installed, say so in PROGRESS.md; CI runs Chromium
   on every PR and the other browsers each night. A full `make precommit` where PLAN.md says so.
4. **Decisions**: one that PLAN.md, the requirements and the code do not settle → take
   the most reversible option, record it under "Decisions" in PROGRESS.md, and list it
   under "For review". Stop only if a wrong guess would cost more than a step to undo:
   then write it under `## Blocked` in PROGRESS.md, commit, push, and end the turn.
5. No new dependency unless the step needs it; justify it in PROGRESS.md.

### Stacked PRs (cloud only)

Locally nothing is pushed (a hook enforces this while a run is active). In the cloud,
every step commit becomes its own PR, stacked on the previous step's PR:

- After the review is resolved, create the step branch at the commit:
  `git branch howsure/<step>-<slug>` (e.g. `howsure/04-log-odds`), push it with
  `git push -u origin <branch>`, and open the PR with the REST API (`gh pr` is blocked):

  ```sh
  gh api repos/omarkohl/howsure.org/pulls -f title='<commit subject>' \
    -f head=<branch> -f base=<previous step branch, or main for the first> -f body='<body>'
  ```

  The body: what and why in 1-3 lines, `Stacked on #<previous PR>`, the session link
  (`https://claude.ai/code/${CLAUDE_CODE_REMOTE_SESSION_ID/#cse_/session_}`), and the
  attribution line. Record branch and PR number in PROGRESS.md.

- If the session was given its own branch name, keep that branch pointing at the top of
  the stack and push it too.
- Before each step: `git fetch`, then check CI of the open stack PRs
  (`gh api repos/omarkohl/howsure.org/commits/<sha>/check-runs`). A red check, or a
  later finding, in an already pushed step is fixed in that step's commit:
  `git commit --fixup=<sha>`, then
  `GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash --update-refs origin/main`, then
  `git push --force-with-lease origin <every moved branch>`.
- If the user merged PRs: `git rebase --update-refs --onto origin/main <merged branch>`
  for the rest of the stack, force-push the moved branches with lease, and make sure the
  lowest open PR has base `main` (`gh api -X PATCH .../pulls/<n> -f base=main`).
- Never push to `main`, merge a PR, or delete a branch.
