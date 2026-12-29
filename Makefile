.PHONY: help dev dev-app dev-dir dev-server dev-seed mailpit mailpit-stop build build-accounts image test-image preview lint typecheck lint-watch test test-watch test-ui test-coverage test-e2e test-e2e-headed test-e2e-ui test-e2e-accounts format format-check server-test server-lint server-format scoring-cases api-types precommit install install-playwright clean clean-all

SHELL := /usr/bin/env bash

help:
	@printf "Available commands:\n"
	@printf "\nDevelopment:\n"
	@printf "  %-28s %s\n" "make dev"                "Start app and Go server, with new demo data (SEED=no: keep the data)"
	@printf "  %-28s %s\n" "make dev-seed"           "Add demo accounts with data, and print links to log in"
	@printf "  %-28s %s\n" "make mailpit"            "Start Mailpit in Docker: it shows the mails of the Go server"
	@printf "  %-28s %s\n" "make mailpit-stop"       "End it, with all mails in it"
	@printf "  %-28s %s\n" "make precommit"          "Format, lint, typecheck, and run all tests (incl. e2e)"
	@printf "\nBuilding:\n"
	@printf "  %-28s %s\n" "make build"              "Build for production"
	@printf "  %-28s %s\n" "make build-accounts"     "Build with the account features, for the Go server"
	@printf "  %-28s %s\n" "make preview"            "Serve the production build locally"
	@printf "\nTesting:\n"
	@printf "  %-28s %s\n" "make test"               "Run all unit and integration tests"
	@printf "  %-28s %s\n" "make test-watch"         "Run tests in watch mode"
	@printf "  %-28s %s\n" "make test-ui"            "Open the Vitest UI"
	@printf "  %-28s %s\n" "make test-coverage"      "Run tests with coverage"
	@printf "  %-28s %s\n" "make test-e2e"           "Run E2E tests in Firefox (BROWSER=chromium, webkit or all)"
	@printf "  %-28s %s\n" "make test-e2e-headed"    "Run E2E tests (headed, for local dev)"
	@printf "  %-28s %s\n" "make test-e2e-ui"        "Open the Playwright UI"
	@printf "  %-28s %s\n" "make test-e2e-accounts"  "Run E2E tests of the accounts, with the Go server (BROWSER too)"
	@printf "\nGo server (server/):\n"
	@printf "  %-28s %s\n" "make dev-server"         "Run only the Go server, data in tmp/dev"
	@printf "  %-28s %s\n" "make server-test"        "Run the Go tests"
	@printf "  %-28s %s\n" "make server-lint"        "Vet, lint and check the format of the Go code"
	@printf "  %-28s %s\n" "make server-format"      "Format the Go code"
	@printf "  %-28s %s\n" "make scoring-cases"      "Write the shared test cases from the TypeScript scoring"
	@printf "  %-28s %s\n" "make image"              "Build the Docker image of app and server as howsure:dev"
	@printf "  %-28s %s\n" "make test-image"         "Start this image and try it out"
	@printf "  %-28s %s\n" "make api-types"          "Write the TypeScript types from server/openapi.yaml"
	@printf "\nLinting & Formatting:\n"
	@printf "  %-28s %s\n" "make lint"               "Run linter"
	@printf "  %-28s %s\n" "make lint-watch"         "Run linter in watch mode"
	@printf "  %-28s %s\n" "make typecheck"          "Run TypeScript type checking"
	@printf "  %-28s %s\n" "make format"             "Format code"
	@printf "  %-28s %s\n" "make format-check"       "Check code formatting"
	@printf "\nDependencies:\n"
	@printf "  %-28s %s\n" "make install"            "Install dependencies"
	@printf "  %-28s %s\n" "make install-playwright" "Install Playwright browsers"
	@printf "\nCleanup:\n"
	@printf "  %-28s %s\n" "make clean"              "Remove build artifacts and test output"
	@printf "  %-28s %s\n" "make clean-all"          "Clean + remove node_modules"

install: node_modules/.install-stamp

# Reinstall only when the manifest or lockfile changes. Cloud sessions install
# with a fallback (see .claude/hooks/session-start.sh) and touch the stamp.
node_modules/.install-stamp: package.json bun.lock
	bun install --frozen-lockfile
	touch $@

# The browser of the E2E tests: only one, to save time. The CI runs the others. Another one, several or all:
# `make test-e2e BROWSER=chromium`, BROWSER="chromium webkit", BROWSER=all. Not with ?=, as desktops set a variable
# of this name in the environment.
BROWSER = firefox
BROWSERS = $(if $(filter all,$(BROWSER)),chromium firefox webkit,$(BROWSER))
PROJECTS = $(BROWSERS:%=--project=%)

install-playwright: install
	bun x playwright install $(BROWSERS)

# The demo data replaces what the demo accounts had. `make dev SEED=no` keeps it. Only yes does it, so that nothing is
# lost with SEED=false or 0. Not with ?=, as the environment may have a variable of this name.
SEED = yes

# Vite serves the app and hands /api/ to the Go server
dev: install $(if $(filter yes,$(SEED)),dev-seed)
	$(MAKE) -j2 dev-server dev-app

dev-app: install
	bun run dev

# Holds the db. HOWSURE_DB from the environment has no effect on purpose: it may be a real one.
export DEV_DIR ?= $(CURDIR)/tmp/dev
# The links in the mails open the app of Vite
dev-server dev-seed: export HOWSURE_BASE_URL ?= http://localhost:5173

dev-dir:
	@[[ "$$DEV_DIR" == /* ]] || { echo "DEV_DIR must be an absolute path, not $$DEV_DIR" >&2; exit 1; }
	@mkdir -p "$$DEV_DIR"

# A web page with all mails, on http://localhost:8025. Nothing leaves this computer.
mailpit:
	@scripts/mailpit.sh start

mailpit-stop:
	@scripts/mailpit.sh stop

dev-server: dev-dir mailpit
	HOWSURE_DB="$$DEV_DIR/db" HOWSURE_SMTP_HOST=localhost HOWSURE_SMTP_PORT=1025 HOWSURE_SMTP_SECURITY=none \
	HOWSURE_ADDR=127.0.0.1:8087 HOWSURE_MAIL_FROM=howsure@localhost \
	HOWSURE_ADMINS=mia@demo.example go -C server run .

dev-seed: dev-dir
	@go -C server run ./cmd/dev-seed

build: install
	bun run build

build-accounts: install
	bun run build:accounts

VITE_GITHUB_REPO_URL ?= https://github.com/omarkohl/howsure.org
IMAGE ?= howsure:dev
# release.yml sets it: 1.2.3
VERSION ?= dev
# Also where the image goes to: release.yml pushes it
IMAGE_FLAGS ?= --load --tag $(IMAGE)

image:
	docker buildx build $(IMAGE_FLAGS) \
		--build-arg VERSION="$(VERSION)" \
		--build-arg COMMIT="$$(git rev-parse HEAD)" \
		--build-arg COMMIT_DATE="$$(git log -1 --format=%cd --date=format:%Y-%m-%d)" \
		--build-arg VITE_GITHUB_REPO_URL="$(VITE_GITHUB_REPO_URL)" .

test-image:
	scripts/test-image.sh "$(IMAGE)"

preview: build
	bun x vite preview

lint: install
	bun x eslint --max-warnings 0 .

typecheck: install
	bun x tsc --noEmit
	bun x tsc --noEmit -p tsconfig.node.json

lint-watch: install
	watchexec -c -w src -w e2e "bun x eslint --fix ."

test: install
	bun x vitest run

test-watch: install
	bun x vitest

test-ui: install
	bun x vitest --ui

test-coverage: install
	bun x vitest run --coverage

# Playwright builds and serves the app itself (see webServer in
# playwright.config.ts), so these need no separate build step.
test-e2e: install-playwright
	bun x playwright test $(PROJECTS)

test-e2e-headed: install-playwright
	bun x playwright test --headed $(PROJECTS)

test-e2e-ui: install-playwright
	bun x playwright test --ui $(PROJECTS)

# The same, with the build with accounts and the Go server. There, e2e/ runs only in Chromium
test-e2e-accounts: install-playwright
	bun run test:e2e:accounts $(PROJECTS) $(if $(filter chromium,$(BROWSERS)),--project=calculator)

format: install
	bun x prettier --write .

format-check: install
	bun x prettier --check .

# -count=1: Go does not notice changes in shared/ and would repeat an old result.
# checkptr=0: -race also switches on a check of pointers, which takes half of the time in the SQLite package and has
# nothing to do with races. This code has no unsafe pointers.
server-test:
	go -C server test -race -gcflags=all=-d=checkptr=0 -count=1 ./...

# Includes go vet and gofmt
server-lint:
	cd server && golangci-lint run

server-format:
	gofmt -w server

scoring-cases: install
	bun scripts/write-scoring-cases.ts
	bun x prettier --write shared/scoring-cases.json

api-types: install
	bun scripts/write-api-types.ts

precommit: format server-format lint typecheck server-lint test-coverage server-test test-e2e test-e2e-accounts

clean:
	rm -rf dist dist-accounts dev-dist
	rm -rf coverage
	rm -rf playwright-report test-results
	rm -rf playwright-report-accounts test-results-accounts tmp/e2e-accounts
	rm -f tsconfig.tsbuildinfo

clean-all: clean
	rm -rf node_modules
