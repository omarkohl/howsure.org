import { getAccount, getOwner, subscribeToAccount } from './account'
import { addressOf, ApiError, call } from './api'
import type { Claim } from './claims'
import { isServerThere, subscribeToConnection } from './connection'
import { keptAddresses, readCopy } from './copies'
import { subscribeToSaved } from './delivery'
import { dropCopy, heardAt, keepCopy, tick } from './keepCopy'
import { asUser } from './session'

/**
 * Keeps everything that is open, and the lists, before the user asks for it: without a connection, they can
 * then read and change also what they have never opened on this device. All other copies are loaded again, so
 * that nothing stays here that others have changed or taken away.
 */

/** Unless something is saved here, this is new enough. In ms */
const FRESH = 5 * 60_000
/** So many requests at once: the user may be waiting for something else. */
const AT_ONCE = 4

let last: { owner: string; at: number } | null = null
let isRunning = false
let isAsked = false

/** Whatever happens: this is only for later, so nobody hears of an error. */
export async function preload(isChanged = true): Promise<void> {
  const account = getAccount()
  if (account.kind !== 'in' || account.unconfirmed || !isServerThere()) return
  if (isRunning) {
    isAsked ||= isChanged
    return
  }
  isRunning = true
  isAsked = false
  const owner = account.key
  try {
    if (isChanged || last?.owner !== owner || Date.now() - last.at >= FRESH) await loadOpen(owner)
    await loadKept(owner)
  } finally {
    isRunning = false
    // For another account, the request to do this came while this was running
    if (isAsked || getOwner() !== owner) void preload()
  }
}

async function loadOpen(owner: string): Promise<void> {
  const now = { owner, at: Date.now() }
  const askedAt = tick()
  try {
    const all = await asUser(call('get', '/me/offline'))
    await Promise.all([
      ...all.open.map(claim => keepCopy(addressOfClaim(claim.id), claim, askedAt)),
      keepCopy(addressOfList('predictions'), { claims: all.predictions }, askedAt),
      keepCopy(addressOfList('wagers'), { claims: all.wagers }, askedAt),
      keepCopy('/tasks', all.tasks, askedAt),
      keepCopy('/payments', all.payments, askedAt),
    ])
    last = now
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    if (error.code !== 'offline') last = now // it would be the same again
  }
}

/**
 * Loads the copies again of which this page of the app has not heard lately. One that fails is tried again
 * the next time.
 */
async function loadKept(owner: string): Promise<void> {
  if (!isLoggedIn(owner) || !isServerThere()) return
  const due = (await keptAddresses(owner)).filter(
    address => Date.now() - heardAt(owner, address) >= FRESH
  )
  const loadNext = async () => {
    for (let address = due.pop(); address; address = due.pop()) {
      if (await isDone(owner, address)) continue
      if (!isLoggedIn(owner)) return
      const askedAt = tick()
      try {
        // Whatever the page is, its answer is only stored
        const data: unknown = await asUser(call('get', address as '/groups'))
        await keepCopy(address, data, askedAt)
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        if (!isLoggedIn(owner)) return
        if (error.code === 'not_found' || error.code === 'not_allowed') {
          await dropCopy(owner, address, askedAt)
        } else if (!isServerThere()) {
          due.length = 0 // the others would fail too
        }
      }
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, loadNext))
}

function isLoggedIn(owner: string): boolean {
  const account = getAccount()
  return account.kind === 'in' && account.key === owner
}

/**
 * Whether the copy is a prediction with a result of the user, with nobody else in it and in no group. They become many over the
 * years, and nobody else can change anything in them.
 */
async function isDone(owner: string, address: string): Promise<boolean> {
  if (!address.startsWith('/claims/')) return false
  const claim = (await readCopy<Claim>(owner, address))?.data
  if (!claim?.result || claim.logGroups.length > 0) return false
  return claim.participants.every(p => p.kind === 'you')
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
