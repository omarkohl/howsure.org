import { fileURLToPath } from 'url'

/** The databases of the last run stay here, to look into after a failure. */
export const DATA_DIR = fileURLToPath(new URL('../../tmp/e2e-accounts', import.meta.url))

/**
 * Each browser has a server and a database of its own: together, the tests send more than the 500 mails that a server
 * sends in a day.
 */
export const PORTS = { chromium: 4174, firefox: 4177, webkit: 4178 }

/** Mailpit is one for all of them, but another one than for development. */
export const MAILPIT_PORT = 4175
export const SMTP_PORT = 4176
export const MAILPIT_URL = `http://localhost:${MAILPIT_PORT}`
