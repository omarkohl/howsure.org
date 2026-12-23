import { useSyncExternalStore } from 'react'
import { ApiError, call, type Me } from './api'

export type Account =
  | { kind: 'out' }
  /** Logged in for the first time, still without a username */
  | { kind: 'new'; email: string }
  /** The address is missing until the server has answered */
  | { kind: 'in'; username: string; email?: string }
  /** The session has ended, but the user did not log out */
  | { kind: 'expired'; username: string }

/**
 * The username is remembered, so that the right navigation shows before the server has answered,
 * and offline. The session itself is in a cookie that scripts cannot read.
 */
const STORAGE_KEY = 'howsure.account'

let current: Account | undefined
const listeners = /* @__PURE__ */ new Set<() => void>()

function remembered(): Account {
  let username: string | null = null
  try {
    username = localStorage.getItem(STORAGE_KEY)
  } catch {
    // Private mode: as if logged out, until the server says otherwise
  }
  return username ? { kind: 'in', username } : { kind: 'out' }
}

function remember(username: string | null): void {
  try {
    if (username) localStorage.setItem(STORAGE_KEY, username)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode: only this page knows
  }
}

export function getAccount(): Account {
  return (current ??= remembered())
}

function change(account: Account): void {
  current = account
  listeners.forEach(listener => listener())
}

export function useAccount(): Account {
  return useSyncExternalStore(subscribe, getAccount)
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Logged in, as far as the navigation is concerned. */
export function hasAccount(account: Account): account is Extract<Account, { username: string }> {
  return account.kind === 'in' || account.kind === 'expired'
}

/** After an answer with the own account. */
export function setMe({ username, email }: Me): void {
  remember(username)
  change(username ? { kind: 'in', username, email } : { kind: 'new', email })
}

export function forgetAccount(): void {
  remember(null)
  change({ kind: 'out' })
}

/** For requests that need the session: notices when it has ended. */
export async function asUser<T>(request: Promise<T>): Promise<T> {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && error.code === 'not_logged_in') {
      const account = getAccount()
      change(
        hasAccount(account) ? { kind: 'expired', username: account.username } : { kind: 'out' }
      )
    }
    throw error
  }
}

/** Asks the server who is logged in. */
export async function refreshAccount(): Promise<void> {
  const before = getAccount()
  try {
    const me = await asUser(call('get', '/me'))
    // The user may have logged in or out in the meantime
    if (getAccount() === before) setMe(me)
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'not_logged_in')) throw error
  }
}

/** Keeps the account up to date while the page is open. Returns how to stop that. */
export function watchAccount(): () => void {
  // Another tab has logged in or out
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) change(remembered())
  }
  window.addEventListener('storage', onStorage)
  if (hasAccount(getAccount())) {
    refreshAccount().catch(() => {
      // Offline: what is remembered has to do
    })
  }
  return () => window.removeEventListener('storage', onStorage)
}
