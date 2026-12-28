# Contributing to HowSure Tools

Thank you for your interest in contributing to HowSure Tools! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- Be respectful and inclusive
- Focus on constructive feedback
- Prioritize user experience
- Help maintain a welcoming environment

## Getting Started

### Prerequisites

- Node.js 24 (what CI runs; 22.19 is the floor — jsdom 30 pulls in undici 8,
  which needs `worker_threads.markAsUncloneable`)
- [Bun](https://bun.sh/) package manager
- GNU Make
- For `make dev`: Go, and Docker for the mails
- For `make precommit`: Go and golangci-lint, see
  [Development](docs/dev/DEVELOPMENT.md#accounts-app-and-server-together)
- Git for version control

### Development Setup

1. Fork the repository
2. Clone your fork: `git clone https://github.com/omarkohl/howsure.org.git`
3. Start app and server, with demo data: `make dev`
4. Run tests: `make test`

Run `make help` for the full list of commands.

### Project Structure

```
src/
├── account/        # Login and account pages, API client (only in the build with accounts)
├── components/     # React UI components (incl. FAQ content)
├── domain/         # Pure wager logic: types, Brier scoring, prediction rules, stakes
├── storage/        # URL hash format and localStorage preference
├── App.tsx         # Single Wager state, wires components together
└── main.tsx        # Entry point
e2e/                # Playwright tests
e2e-accounts/       # Playwright tests with the Go server
server/             # Go server for the accounts
```

## Development Process

### Branching Strategy

Trunk-based development, meaning that `main` should always be deployable.

### Workflow

1. Create a feature branch from `main`
2. Make your changes with tests
3. Ensure all tests pass
4. Submit a pull request to `main`
5. Address review feedback
6. Merge after approval
