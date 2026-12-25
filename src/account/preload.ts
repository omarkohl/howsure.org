import { getAccount, subscribeToAccount } from './account'
import { addressOf, ApiError, call } from './api'
import { isServerThere, subscribeToConnection } from './connection'
import { subscribeToSaved } from './delivery'
import { forgetUnshared, keepCopy, tick } from './keepCopy'
import { asUser } from './session'

/**
 * Keeps everything that is open, and the lists, before the user asks for it: without a connection, they can
 * then read and change also what they have never opened on this device.
 */

/** Unless something is saved here, this is new enough. In ms */
const FRESH = 5 * 60_000

let last: { owner: string; at: number } | null = null
let isRunning = false
let isAsked = false

/** Whatever happens: this is only for later, so nobody hears of an error. */
export async function preload(isChanged = true): Promise<void> {
  const account = getAccount()
  if (account.kind !== 'in' || account.unconfirmed || !isServerThere()) return
  if (!isChanged && last?.owner === account.key && Date.now() - last.at < FRESH) return
  isAsked = isRunning && isChanged
  if (isRunning) return
  isRunning = true
  const now = { owner: account.key, at: Date.now() }
  const askedAt = tick()
  try {
    const all = await asUser(call('get', '/me/offline'))
    last = now
    await Promise.all([
      ...all.open.map(claim => keepCopy(addressOfClaim(claim.id), claim, askedAt)),
      keepCopy(addressOfList('predictions'), { claims: all.predictions }, askedAt),
      keepCopy(addressOfList('wagers'), { claims: all.wagers }, askedAt),
      keepCopy('/tasks', all.tasks, askedAt),
      keepCopy('/payments', all.payments, askedAt),
      forgetUnshared(all.inGroups, askedAt),
    ])
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    if (error.code !== 'offline') last = now // it would be the same again
  } finally {
    isRunning = false
    if (isAsked) void preload()
  }
}

/** As `useLoad` asks for them */
const addressOfClaim = (id: string) => addressOf('/claims/{id}', { path: { id } })
const addressOfList = (kind: 'predictions' | 'wagers') => addressOf('/claims', { query: { kind } })

/** Keeps the copies up to date while the page is open. Returns how to stop that. */
export function watchCopies(): () => void {
  const ifOld = () => void preload(false)
  const onVisible = () => {
    if (document.visibilityState === 'visible') ifOld()
  }
  const stops = [
    subscribeToAccount(ifOld),
    subscribeToConnection(ifOld),
    subscribeToSaved(() => void preload()),
  ]
  document.addEventListener('visibilitychange', onVisible)
  ifOld()
  return () => {
    stops.forEach(stop => stop())
    document.removeEventListener('visibilitychange', onVisible)
  }
}
