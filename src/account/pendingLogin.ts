import { routeFromPath } from '../routes'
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
/** As long as the code works on the server */
const LIFE_MS = 15 * 60 * 1000

/**
 * Remembered across a reload: a phone may drop the app from memory while the user reads the mail.
 */
export function readPendingLogin(): PendingLogin | null {
  try {
    const pending = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as PendingLogin | null
    if (pending && Date.now() - pending.sentAt < LIFE_MS) return pending
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode or not ours
  }
  return null
}

export function savePendingLogin(pending: PendingLogin | null): void {
  try {
    if (pending) localStorage.setItem(STORAGE_KEY, JSON.stringify(pending))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode: works until the next reload
  }
}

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
