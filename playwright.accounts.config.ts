import { mkdirSync, rmSync } from 'fs'
import { defineConfig, devices } from '@playwright/test'
import {
  DATA_DIR,
  MAILPIT_PORT,
  MAILPIT_URL,
  PORT,
  SMTP_PORT,
} from './e2e-accounts/helpers/addresses'

/**
 * The build with accounts, served by the Go server, with Mailpit for its mails (needs Docker). Runs beside
 * playwright.config.ts: its own ports and folders.
 */
const BASE_URL = `http://localhost:${PORT}`

// Only once, not again in the workers
if (process.env.TEST_WORKER_INDEX === undefined) {
  rmSync(DATA_DIR, { recursive: true, force: true })
  mkdirSync(DATA_DIR, { recursive: true })
}

/** Tables, but tabs on the page of a claim. Single tests use a phone, and desktop.spec.ts more room. */
const viewport = { width: 900, height: 720 }

export default defineConfig({
  testDir: './e2e-accounts',
  outputDir: './test-results-accounts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { outputFolder: './playwright-report-accounts' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport } },
    {
      // Without an account, everything works as in the static build
      name: 'calculator',
      testDir: './e2e',
      testIgnore: 'static-build.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        permissions: ['clipboard-write'],
        launchOptions: {
          args: ['--host-resolver-rules=MAP *.zgo.at ~NOTFOUND, MAP *.goatcounter.com ~NOTFOUND'],
        },
      },
    },
  ],

  webServer: [
    {
      command: `scripts/mailpit.sh test ${MAILPIT_PORT} ${SMTP_PORT}`,
      url: `${MAILPIT_URL}/readyz`,
      reuseExistingServer: false,
      timeout: 120_000, // the first time, Docker loads the image
      // Otherwise only the command ends, not the container
      gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
    },
    {
      command: 'bun run build:accounts && go -C server run .',
      url: `${BASE_URL}/api/health`,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        // With analytics, so that the tests see what it sends. They never reach the real address.
        VITE_GOATCOUNTER_SITE: 'e2e',
        HOWSURE_ADDR: `127.0.0.1:${PORT}`,
        HOWSURE_APP_DIR: '../dist-accounts',
        HOWSURE_BASE_URL: BASE_URL,
        HOWSURE_DB: `${DATA_DIR}/db`,
        HOWSURE_SMTP_URL: `smtp://localhost:${SMTP_PORT}`,
        HOWSURE_MAIL_FROM: 'howsure@localhost',
        // Each test is another client, because of the limits for each
        HOWSURE_PROXY_HEADER: 'X-Forwarded-For',
      },
    },
  ],
})
