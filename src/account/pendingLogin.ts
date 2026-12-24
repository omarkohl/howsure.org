import { routeFromPath } from '../routes'
import { readMailed, writeMailed } from './mailed'
import type { Return } from './returnAddress'

/** A mail is on its way. The code in it works only together with the id. */
export interface PendingLogin {
  confirmation: string
  email: string
  sentAt: number
  /** Where to go on after the login, also if the link from the mail opens in another tab */
  next?: Return
}

const STORAGE_KEY = 'howsure.login'

export const readPendingLogin = () => readMailed<PendingLogin>(STORAGE_KEY)
export const savePendingLogin = (pending: PendingLogin | null) => writeMailed(STORAGE_KEY, pending)

let token: string | null = null

/**
 * The token of a `/login#<token>` link from a mail. It is taken out of the
 * address bar at once, so that it stays out of the history, screenshots and analytics.
 */
export function takeLoginToken(): string | null {
  const { pathname, search, hash } = window.location
  if (hash.length > 1 && routeFromPath(pathname, import.meta.env.BASE_URL) === 'login') {
    token = hash.slice(1)
    window.history.replaceState(null, '', pathname + search)
  }
  return token
}

export function dropLoginToken(): void {
  token = null
}
