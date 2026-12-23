import {
  checkMe,
  confirmSession,
  endSession,
  followOtherTabs,
  getAccount,
  getOwner,
  hasAccount,
  trustSession,
} from './account'
import { ApiError, call } from './api'
import { readPendingLogin } from './pendingLogin'

/**
 * For requests that need the session: notices when it has ended or belongs to somebody else. If the
 * account of the page has changed in the meantime, the answer is an error: nothing on the page may go on
 * with what was meant for the last one.
 */
export async function asUser<T>(request: Promise<T>): Promise<T> {
  const owner = getOwner()
  const isSame = () => getOwner() === owner
  let answer: T
  try {
    answer = await request
  } catch (error) {
    if (error instanceof ApiError && isSame()) {
      if (error.code === 'not_logged_in') endSession()
      if (error.code === 'other_account') await refreshAccount()
    }
    throw error
  }
  if (!isSame()) {
    throw new ApiError('other_account', 'The account has changed in the meantime.')
  }
  confirmSession()
  return answer
}

/** Asks the server who is logged in. */
export async function refreshAccount(): Promise<void> {
  const owner = getOwner()
  try {
    const me = await call('get', '/me')
    // Somebody may have logged in or out in the meantime
    if (getOwner() === owner) checkMe(me)
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'not_logged_in')) throw error
    if (getOwner() === owner) endSession()
  }
}

/** Keeps the account up to date while the page is open. Returns how to stop that. */
export function watchAccount(): () => void {
  readPendingLogin() // deletes one that is too old, also if nobody opens the login page again
  window.addEventListener('storage', followOtherTabs)
  // A page that was put aside gets no `storage` events
  document.addEventListener('visibilitychange', followOtherTabs)
  window.addEventListener('pageshow', followOtherTabs)
  if (hasAccount(getAccount())) {
    refreshAccount().catch(trustSession)
  }
  return () => {
    window.removeEventListener('storage', followOtherTabs)
    document.removeEventListener('visibilitychange', followOtherTabs)
    window.removeEventListener('pageshow', followOtherTabs)
  }
}
