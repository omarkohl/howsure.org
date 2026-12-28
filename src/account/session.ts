import { t } from '../i18n'
import { onChoice } from '../storage/choices'
import {
  checkMe,
  confirmSession,
  endSession,
  followOtherTabs,
  getAccount,
  getOwner,
  hasAccount,
  setMe,
  trustSession,
} from './account'
import { ApiError, call, type Me } from './api'
import { noteAnswer, noteSilence, PATIENCE } from './connection'
import { countOfSent, sendChoices, syncPreferences } from './preferences'
import { readPendingCode } from './pendingCode'
import { readPendingLogin } from './pendingLogin'

/**
 * Requests are numbered in the order in which they were sent: what a late answer says about the session is
 * out of date. These are the last ones that found the session, and that found none.
 */
let sent = 0
let found = 0
let missed = 0

/** After a login on this page */
export function startSession(me: Me): void {
  found = ++sent // newer than all that is still open
  setMe(me)
  void syncPreferences(me)
}

/** Returns whether that ends the session. */
function noteNoSession(request: number): boolean {
  if (request < found) return false
  missed = request
  endSession()
  return true
}

/**
 * For requests that need the session: notices when it has ended or belongs to somebody else. If the
 * account of the page has changed in the meantime, the answer is an error: nothing on the page may go on
 * with what was meant for the last one.
 */
export async function asUser<T>(request: Promise<T>): Promise<T> {
  const number = ++sent
  const owner = getOwner()
  const isSame = () => getOwner() === owner
  let answer: T
  try {
    answer = await request
  } catch (error) {
    if (error instanceof ApiError && isSame()) {
      if (error.code === 'not_logged_in') noteNoSession(number)
      if (error.code === 'other_account') await refreshAccount()
    }
    throw error
  }
  if (!isSame()) {
    throw new ApiError('other_account', t('The account has changed in the meantime.'))
  }
  if (found < missed && number < missed) {
    throw new ApiError('not_logged_in', t('You are not logged in.'))
  }
  found = Math.max(found, number)
  confirmSession()
  return answer
}

/** Asks the server who is logged in. */
export async function refreshAccount(): Promise<void> {
  const number = ++sent
  const owner = getOwner()
  const asked = countOfSent()
  try {
    const me = await call('get', '/me')
    // Somebody may have logged in or out in the meantime
    if (getOwner() !== owner || (found < missed && number < missed)) return
    found = Math.max(found, number)
    checkMe(me)
    void syncPreferences(me, asked)
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'not_logged_in')) throw error
    if (getOwner() === owner) noteNoSession(number)
  }
}

/** Keeps the account up to date while the page is open. Returns how to stop that. */
export function watchAccount(): () => void {
  // Deletes what is too old, also if nobody opens the page with the code again
  readPendingLogin()
  readPendingCode()
  window.addEventListener('storage', followOtherTabs)
  // A page that was put aside gets no `storage` events
  document.addEventListener('visibilitychange', followOtherTabs)
  window.addEventListener('pageshow', followOtherTabs)
  const check = () => {
    if (hasAccount(getAccount())) refreshAccount().catch(trustSession)
  }
  const stopChoices = onChoice(() => {
    if (getAccount().kind === 'in') void sendChoices()
  })
  const onOnline = () => {
    noteAnswer() // as far as one can tell; a request will show
    check()
  }
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', noteSilence)
  check()
  const timer = setTimeout(trustSession, PATIENCE)
  return () => {
    clearTimeout(timer)
    stopChoices()
    window.removeEventListener('online', onOnline)
    window.removeEventListener('offline', noteSilence)
    window.removeEventListener('storage', followOtherTabs)
    document.removeEventListener('visibilitychange', followOtherTabs)
    window.removeEventListener('pageshow', followOtherTabs)
  }
}
