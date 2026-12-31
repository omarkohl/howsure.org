import { t } from '../i18n'
import { useSyncExternalStore } from 'react'
import { getAccount, getOwner, subscribeToAccount } from './account'
import { addressOf, ApiError, call } from './api'
import { fillInBet } from './bets'
import { problemOf } from './checks'
import { isSavedAs, newKey, toNewClaim, withoutLinks, type Claim, type NewDraft } from './claims'
import { isServerThere, PATIENCE, subscribeToConnection } from './connection'
import { changeDevice, dropNew, keepOnDevice, WAITING_PREFIX } from './drafts'
import {
  claimIdOf,
  dropWaiting,
  earlierAnswers,
  findWaiting,
  isNew,
  putWaiting,
  waitingOf,
  type Change,
  type ClaimChange,
  type Waiting,
} from './outbox'
import { keepCopy, tick } from './keepCopy'
import { rebased } from './rebase'
import { asUser } from './session'
import { forgetTry } from './usePrivateAddress'

/** Sends what is in the outbox: at once if the server is there, else as soon as it is. */

type Result =
  | { kind: 'saved'; claim: Claim; isMerged: boolean }
  /** No connection */
  | { kind: 'offline'; error: ApiError }
  /** Nothing is wrong with it, but it cannot be sent now, for example without a session */
  | { kind: 'later'; error: ApiError }
  /** Changed elsewhere in a way that does not fit together with this */
  | { kind: 'conflict'; error: ApiError }
  | { kind: 'refused'; error: ApiError }

const LATER: ApiError['code'][] = [
  'internal',
  'not_logged_in',
  'other_account',
  'outdated_page',
  'unavailable',
  'username_missing',
]

/** What a wait is. Below that, it is only the way to the server, and the clock of the device does not matter. */
const LEAST_WAIT = 60 // seconds

const stampOf = ({ key, madeAt }: Waiting) => {
  const hasWaited = Date.now() - madeAt >= LEAST_WAIT * 1000
  return { key, ...(hasWaited && { madeAt: Math.floor(madeAt / 1000) }) }
}

const roundIsOver = () =>
  new ApiError('round_over', t('The wager has started or ended in the meantime.'))

const groupIsGone = () =>
  new ApiError(
    'not_found',
    t(
      'The wager has not started: you are not in one of its groups any more, or the prediction is gone.'
    )
  )

function request(stamp: ReturnType<typeof stampOf>, change: ClaimChange): Promise<Claim> {
  const path = { id: change.claim.id }
  const seen = { ...stamp, version: change.claim.version }
  switch (change.kind) {
    case 'numbers':
      return call('post', '/claims/{id}/entries', { path, body: { ...seen, ...change.body } })
    case 'edit':
      return call('patch', '/claims/{id}', { path, body: { ...seen, ...change.body } })
    case 'bet':
      return call('post', '/claims/{id}/rounds', { path, body: { ...seen, ...change.body } }).catch(
        error => {
          if (error instanceof ApiError && error.code === 'not_found' && change.body.groups) {
            throw groupIsGone()
          }
          throw error
        }
      )
    case 'answer':
      if (!change.claim.waiting) return Promise.reject(roundIsOver())
      return call('put', '/claims/{id}/rounds/{round}/answer', {
        path: { ...path, round: change.claim.waiting.number },
        body: { ...seen, ...change.body },
      })
    case 'result':
      return call('put', '/claims/{id}/result', { path, body: { ...seen, ...change.body } })
  }
}

async function send(waiting: Waiting): Promise<{ claim: Claim; isMerged: boolean }> {
  const { change } = waiting
  if (change.kind === 'new') {
    const body = { ...stampOf(waiting), ...toNewClaim(change.draft) }
    return { claim: await asUser(call('post', '/claims', { body })), isMerged: false }
  }
  if (change.kind === 'wager') {
    const body = { ...stampOf(waiting), ...change.body }
    return { claim: await asUser(call('post', '/wagers', { body })), isMerged: false }
  }
  let next: ClaimChange = change
  for (let tries = 1; ; tries++) {
    try {
      const claim = await asUser(request(stampOf(waiting), next))
      return { claim, isMerged: next !== change }
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 'conflict') || tries > 3) throw error
      const now = await asUser(call('get', '/claims/{id}', { path: { id: change.claim.id } }))
      const fitting = rebased(next, now)
      if (!fitting) throw error
      next = fitting
    }
  }
}

/** On their way to the server. The same key in another tab does no harm. */
const sending = new Set<string>()

async function attempt(waiting: Waiting): Promise<Result> {
  sending.add(waiting.key)
  try {
    return { kind: 'saved', ...(await send(waiting)) }
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    const { code } = error
    if (code === 'offline' || code === 'conflict') return { kind: code, error }
    return { kind: LATER.includes(code) ? 'later' : 'refused', error }
  } finally {
    sending.delete(waiting.key)
  }
}

/** Those that a form is sending: they are in no list, unless it takes long. */
const held = new Set<string>()
export const isHeld = (key: string) => held.has(key)
/** The form is gone, or does not wait any longer. */
export function release(key: string): void {
  if (held.has(key)) changeDevice(() => held.delete(key))
}

/** How often something was saved that a page has to load to show it. */
let deliveries = 0
const listeners = /* @__PURE__ */ new Set<() => void>()
export function noteDelivery(): void {
  deliveries++
  listeners.forEach(listener => listener())
}
function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const useDeliveries = () => useSyncExternalStore(subscribe, () => deliveries)

const savedListeners = /* @__PURE__ */ new Set<() => void>()
/** For what has to be up to date with the server, but is not on the page. */
export function subscribeToSaved(listener: () => void): () => void {
  savedListeners.add(listener)
  return () => savedListeners.delete(listener)
}

/** It is out of the outbox, unless the user has saved something else under the same key since then. */
function settle({ key, madeAt, change }: Waiting, { claim, isMerged }: Result & { kind: 'saved' }) {
  if (findWaiting(key)?.madeAt === madeAt) dropWaiting(key)
  savedListeners.forEach(listener => listener())
  if (change.kind === 'new' && change.draft.bet?.people.length) {
    fillInBet(claim, change.draft.bet, change.draft.madeOn)
  }
  if (isNew(change) || isMerged) return
  // The user has made the later changes of this claim after this one, so they know about it
  for (const later of waitingOf(getOwner()!)) {
    if (isNew(later.change) || claimIdOf(later) !== claim.id) continue
    if (
      later.change.kind === 'answer' &&
      later.change.claim.waiting?.number !== claim.waiting?.number
    ) {
      const { code, message } = roundIsOver()
      putWaiting({ ...later, problem: { code, message } })
    } else if (later.change.claim.version === change.claim.version) {
      putWaiting({ ...later, change: { ...later.change, claim: withoutLinks(claim) } })
    }
  }
}

/** Nobody waits for the answer. */
function finish(waiting: Waiting, result: Result): void {
  if (result.kind === 'conflict' || result.kind === 'refused') {
    const { code, message } = result.error
    if (findWaiting(waiting.key)) putWaiting({ ...waiting, problem: { code, message } })
  }
  if (result.kind !== 'saved') return
  const { claim } = result
  void keepCopy(addressOf('/claims/{id}', { path: { id: claim.id } }), claim, tick())
  settle(waiting, result)
  if (waiting.change.kind === 'new') {
    const { key, change } = waiting
    forgetTry(key)
    dropNew<NewDraft>(key, typed => isSavedAs(claim, typed))
    // An earlier try with another text was saved, whose answer was lost
    if (!isSavedAs(claim, change.draft)) {
      keepOnDevice(getOwner()!, { ...change.draft, key: newKey() })
    }
  }
  noteDelivery()
}

export type Saved =
  | { kind: 'saved'; claim: Claim }
  | { kind: 'waiting' }
  /** It is among what could not be saved */
  | { kind: 'conflict' }

/**
 * Saves a change of the user. If the server is not there or lets the user wait, the change stays on the
 * device and is sent later. If the server refuses it, it is an error, and only the form still has it.
 * `onConflict` can deal with a conflict in the form: until it is done, the change is in no list.
 */
export async function save(
  made: Change,
  onConflict?: (key: string) => Promise<void>
): Promise<Saved> {
  const change = isNew(made) ? made : { ...made, claim: withoutLinks(made.claim) }
  const problem = problemOf(change)
  if (problem) throw new ApiError('invalid_input', problem.message, problem.field)
  const key =
    change.kind === 'new' ? change.draft.key : change.kind === 'wager' ? change.body.key : newKey()
  const waiting: Waiting = { key, owner: getOwner()!, madeAt: Date.now(), change }
  const id = claimIdOf(waiting)
  held.add(key)
  const isStored = putWaiting(waiting) // before the request: the app can be closed before the answer comes
  // Only the last answer to a round counts, and an earlier one could start it
  if (isStored) {
    earlierAnswers(waiting)
      .filter(earlier => !sending.has(earlier.key))
      .forEach(earlier => dropWaiting(earlier.key))
  }
  const isNext = !waitingOf(waiting.owner).some(
    w => w.key !== key && id !== undefined && claimIdOf(w) === id && !w.problem
  )
  if (!isNext && isStored) {
    afterForm(() => {
      release(key)
      void deliverAll()
    })
    return { kind: 'waiting' }
  }

  let isAwaited = true
  let timer: ReturnType<typeof setTimeout> | undefined
  const answer = attempt(waiting).then(result => {
    if (!isAwaited) finish(waiting, result)
    return result
  })
  const result = isStored
    ? await Promise.race([
        answer,
        new Promise<null>(resolve => {
          timer = setTimeout(() => resolve(null), PATIENCE)
        }),
      ])
    : await answer
  clearTimeout(timer)
  isAwaited = false
  try {
    if (result === null) return { kind: 'waiting' }
    if (result.kind === 'saved') {
      settle(waiting, result)
      if (isNew(change)) noteDelivery()
      return { kind: 'saved', claim: result.claim }
    }
    if (isStored && result.kind === 'offline') return { kind: 'waiting' }
    if (isStored && result.kind === 'conflict') {
      finish(waiting, result)
      await onConflict?.(key)
      return { kind: 'conflict' }
    }
    dropWaiting(key)
    throw result.error
  } finally {
    afterForm(() => {
      release(key)
      if (isServerThere()) void deliverAll() // it came back while the form had the change
    })
  }
}

/** Once the form has dealt with the answer: what waits can change what is possible, and close it. */
const afterForm = (action: () => void) => void setTimeout(action)

let isRunning = false
let isAsked = false

/** Sends all that waits, one after the other: a later change of a claim builds on an earlier one. */
export async function deliverAll(): Promise<void> {
  const account = getAccount()
  if (account.kind !== 'in' || account.unconfirmed) return
  isAsked = isRunning
  if (isRunning) return
  isRunning = true
  try {
    /** Claims whose earlier change is still here */
    const stuck = new Set<string | undefined>()
    for (const { key } of waitingOf(account.key)) {
      const waiting = findWaiting(key) // the ones before may have changed it
      if (!waiting || getOwner() !== account.key) continue
      const id = claimIdOf(waiting)
      if (waiting.problem || isHeld(key) || (id !== undefined && stuck.has(id))) {
        stuck.add(id)
        continue
      }
      let result: Result
      try {
        result = await attempt(waiting)
      } catch (error) {
        console.error(error)
        stuck.add(id) // it is tried again, and must not keep the others from being sent
        continue
      }
      if (getOwner() !== account.key) return
      finish(waiting, result)
      if (result.kind === 'offline' || getAccount().kind !== 'in') return
      if (result.kind !== 'saved') stuck.add(id)
    }
  } finally {
    isRunning = false
    if (isAsked) void deliverAll()
  }
}

/** The browser does not always notice that a connection is back, and never that a server is. */
const INTERVAL = 30_000

/** Keeps sending while the page is open. Returns how to stop that. */
export function watchOutbox(): () => void {
  const deliver = () => void deliverAll()
  const onConnection = () => {
    if (isServerThere()) deliver()
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') deliver()
  }
  const onStorage = ({ key, newValue }: StorageEvent) => {
    if (!key?.startsWith(WAITING_PREFIX)) return
    changeDevice(() => {})
    if (newValue === null) noteDelivery() // another tab has sent it
  }
  const stops = [subscribeToAccount(deliver), subscribeToConnection(onConnection)]
  document.addEventListener('visibilitychange', onVisible)
  window.addEventListener('storage', onStorage)
  const timer = setInterval(onVisible, INTERVAL)
  deliver()
  return () => {
    stops.forEach(stop => stop())
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('storage', onStorage)
    clearInterval(timer)
  }
}
