import { join } from 'path'
import { fileURLToPath } from 'url'

/** Database and mails of the last run stay here, to look into after a failure. */
export const DATA_DIR = fileURLToPath(new URL('../../tmp/e2e-accounts', import.meta.url))
export const MAIL_DIR = join(DATA_DIR, 'mails')
