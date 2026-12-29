import { useSyncExternalStore } from 'react'
import type { Me } from './api'
import { dropCopies } from './copies'
import { clearDrafts, dropDraftsOfOthers, hasDrafts, keysOf } from './drafts'
import { handRunsTo } from './elicitRuns'
import { savePendingCode } from './pendingCode'

/** Who the page belongs to. session.ts asks the server. */
export type Account =
  | {
      kind: 'out'
      /** On this page a moment ago, until the user has read it */
      isDeleted?: boolean
    }
  /** Logged in for the first time, still without a username */
  | { kind: 'new'; key: string; email: string }
  | ({ kind: 'in' } & Named)
  /** The session has ended, but the user did not log out */
  | ({ kind: 'expired' } & Named)

/** What the browser remembers. */
interface Remembered {
  /** Tells accounts apart, for the server too */
  key: string
  username: string
  /** Shown instead of the username */
  displayName?: string | null
}

interface Named extends Remembered {
  /** Missing until the server has answered, like the next one */
  email?: string
  /** Wants a mail when the day of an expected result has come */
  remindResult?: boolean
  /** Wants a mail when somebody invites them */
  mailInvitation?: boolean
  /** Wants a mail when somebody proposes a result */
  mailResult?: boolean
  /** Is an admin of the site */
  admin?: boolean
  /** Who was logged in on this page before somebody else logged in in another tab, until the user has read it */
  insteadOf?: string
  /**
   * The page was opened with drafts from before. They must not show if the session has ended in the
   * meantime, for example with "Log out on all devices", and the server has not said that yet.
   */
  unconfirmed?: boolean
}

/**
 * The account is remembered, so that the right navigation shows before the server has answered,
 * and offline. The session itself is in a cookie that scripts cannot read.
 */
const STORAGE_KEY = 'howsure.account'

let current: Account | undefined
const listeners = /* @__PURE__ */ new Set<() => void>()

/** Undefined if the browser does not let us know, as in some private modes. */
function remembered(): Remembered | null | undefined {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Remembered | null
  } catch {
    return undefined
  }
}

function remember({ key, username, displayName }: Me): void {
  try {
    if (username) localStorage.setItem(STORAGE_KEY, JSON.stringify({ key, username, displayName }))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode: only this page knows
  }
}

/** Whose browser this is at the moment: another tab may have logged in or out. */
export const rememberedKey = () => remembered()?.key ?? null

const accountOf = (found: Remembered | null | undefined): Account =>
  found ? { kind: 'in', ...found } : { kind: 'out' }

export function getAccount(): Account {
  if (!current) {
    current = accountOf(remembered())
    if (current.kind === 'in') current = { ...current, unconfirmed: hasDrafts() }
    handRunsTo(getOwner())
    dropDraftsOfOthers(getOwner())
    void dropCopies(getOwner())
  }
  return current
}

/** Logged in, as far as the navigation is concerned. */
export function hasAccount(account: Account): account is Extract<Account, Named> {
  return account.kind === 'in' || account.kind === 'expired'
}

/** What the user is called on the pages. */
export const nameOf = ({ username, displayName }: Remembered) => displayName || username

/** The key of the account that the page belongs to. */
export function getOwner(): string | null {
  const account = getAccount()
  return account.kind === 'out' ? null : account.key
}

function change(account: Account): void {
  const before = getOwner()
  current = account
  // What one user has written is not for the next one
  if (getOwner() !== before) {
    clearDrafts()
    savePendingCode(null)
    void dropCopies(getOwner())
  }
  // A new account is not remembered yet: after a reload it would seem to be nobody
  if (account.kind !== 'new') handRunsTo(getOwner())
  listeners.forEach(listener => listener())
}

export function useAccount(): Account {
  return useSyncExternalStore(subscribeToAccount, getAccount)
}

export function subscribeToAccount(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const accountOfMe = ({
  key,
  username,
  displayName,
  email,
  remindResult,
  mailInvitation,
  mailResult,
  admin,
}: Me): Account =>
  username
    ? {
        kind: 'in',
        key,
        username,
        displayName,
        email,
        remindResult,
        mailInvitation,
        mailResult,
        admin,
      }
    : { kind: 'new', key, email }

/** After a login on this page */
export function setMe(me: Me): void {
  remember(me)
  change(accountOfMe(me))
}

/** After the server has said whose session it is */
export function checkMe(me: Me): void {
  remember(me)
  change(notedHere(accountOfMe(me)))
}

/** Another tab may have logged in or out, or changed the names. */
export function followOtherTabs(): void {
  const found = remembered()
  const account = getAccount()
  const shown = hasAccount(account) ? account.key : null // a new account is not remembered
  if (found !== undefined && (found?.key ?? null) !== shown) change(notedHere(accountOf(found)))
  else if (
    found &&
    hasAccount(account) &&
    (found.username !== account.username || found.displayName !== account.displayName)
  )
    change({ ...account, username: found.username, displayName: found.displayName })
}

/** If somebody else has logged in, but not on this page, the user must read that. */
function notedHere(account: Account): Account {
  const before = getAccount()
  if (account.kind !== 'in' || !hasAccount(before)) return account
  const isSame = account.key === before.key
  return { ...account, insteadOf: isSame ? before.insteadOf : before.username }
}

/** The user has read who is logged in, or that the account is deleted. */
export function dismissNotice(): void {
  const account = getAccount()
  if (account.kind === 'in') change({ ...account, insteadOf: undefined })
  if (account.kind === 'out') change({ kind: 'out' })
}

export function endSession(): void {
  const account = getAccount()
  change(hasAccount(account) ? { ...account, kind: 'expired' } : { kind: 'out' })
  void dropCopies(null)
}

/** The server has accepted a request of this account. */
export function confirmSession(): void {
  const account = getAccount()
  if (account.kind === 'expired') change({ ...account, kind: 'in', unconfirmed: false })
  else trustSession()
}

/** Without an answer of the server, what is remembered has to do. */
export function trustSession(): void {
  const account = getAccount()
  if (account.kind === 'in' && account.unconfirmed) change({ ...account, unconfirmed: false })
}

export function forgetAccount(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private mode: nothing was stored
  }
  change({ kind: 'out' })
}

/** Nothing of a deleted account stays in this browser, not even the settings of the tools. */
export function forgetDeletedAccount(): void {
  try {
    for (const storage of [localStorage, sessionStorage]) {
      keysOf(storage, 'howsure.').forEach(key => storage.removeItem(key))
    }
  } catch {
    // Private mode: nothing was stored
  }
  change({ kind: 'out', isDeleted: true })
}
