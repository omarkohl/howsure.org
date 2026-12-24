import { fileURLToPath } from 'url'

/** The database of the last run stays here, to look into after a failure. */
export const DATA_DIR = fileURLToPath(new URL('../../tmp/e2e-accounts', import.meta.url))

/** The ports of the server and of its Mailpit, which is another one than for development */
export const PORT = 4174
export const MAILPIT_PORT = 4175
export const SMTP_PORT = 4176
export const MAILPIT_URL = `http://localhost:${MAILPIT_PORT}`
