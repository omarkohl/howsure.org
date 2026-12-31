import type { toAnswer, toRound } from './bets'
import type { ErrorCode } from './api'
import type { NewWager } from './calculator'
import {
  countsFrom,
  type Claim,
  type ClaimSummary,
  type Entry,
  type NewDraft,
  type toChange,
  type toEntry,
} from './claims'
import { changeDevice, keysOf, parse, WAITING_PREFIX } from './drafts'

/**
 * What the user has saved and the server does not have yet, in localStorage, until it is sent (delivery.ts)
 * or discarded. If one of these types changes, what waits on a device already must still be sent.
 */
export interface Waiting {
  /** A second request with it saves nothing twice. Of a new prediction it is the one of its draft. */
  key: string
  owner: string
  /** In ms, by the clock of the device */
  madeAt: number
  change: Change
  /** Why the server does not take it. It is not sent again: the user has to decide. */
  problem?: Problem
}

export interface Problem {
  code: ErrorCode | 'offline'
  message: string
}

export type Change = NewChange | ClaimChange

/** Something that is no claim yet. Only a prediction can go back into a form. */
type NewChange =
  { kind: 'new'; draft: NewDraft } | { kind: 'wager'; body: NewWager & { key: string } }

export const isNew = (change: Change): change is NewChange =>
  change.kind === 'new' || change.kind === 'wager'

/** `claim` is what the user has seen while making the change. */
export type ClaimChange = { claim: Claim } & (
  | { kind: 'numbers'; body: ReturnType<typeof toEntry> & { madeAt?: number } }
  | { kind: 'edit'; body: ReturnType<typeof toChange> }
  /** `groups`: the names of those in the body */
  | { kind: 'bet'; body: ReturnType<typeof toRound> & { madeAt?: number }; groups?: string[] }
  /** Other numbers for a round that waits */
  | { kind: 'answer'; body: ReturnType<typeof toAnswer> }
  | { kind: 'result'; body: { outcome: number | null; knownOn: string; knownAt?: number } }
)

/** Undefined for something that is no claim yet */
export const claimIdOf = ({ change }: Waiting) => (isNew(change) ? undefined : change.claim.id)

/** What the user wants first, the oldest first. */
export function waitingOf(owner: string): Waiting[] {
  try {
    return keysOf(localStorage, WAITING_PREFIX)
      .map(name => parse<Waiting>(localStorage.getItem(name))!)
      .filter(found => found.owner === owner)
      .sort((a, b) => a.madeAt - b.madeAt)
  } catch {
    return [] // Private mode
  }
}

export function findWaiting(key: string): Waiting | null {
  try {
    return parse<Waiting>(localStorage.getItem(WAITING_PREFIX + key))
  } catch {
    return null // Private mode
  }
}

/** Returns false if the browser does not store it. */
export function putWaiting(waiting: Waiting): boolean {
  try {
    changeDevice(() => localStorage.setItem(WAITING_PREFIX + waiting.key, JSON.stringify(waiting)))
    return true
  } catch {
    return false // Private mode or full
  }
}

export function dropWaiting(key: string): void {
  if (findWaiting(key)) changeDevice(() => localStorage.removeItem(WAITING_PREFIX + key))
}

/** Own answers to the same round that still wait */
export function earlierAnswers({ key, owner, change }: Waiting): Waiting[] {
  if (change.kind !== 'answer') return []
  return waitingOf(owner).filter(w => w.key !== key && !w.problem && isAnswerTo(w, change.claim))
}

export const isAnswerTo = ({ change }: Waiting, { id, waiting }: Claim) =>
  change.kind === 'answer' &&
  change.claim.id === id &&
  change.claim.waiting?.number === waiting?.number

/** After a claim is deleted */
export function dropWaitingFor(owner: string, claimId: string): void {
  waitingOf(owner)
    .filter(w => claimIdOf(w) === claimId)
    .forEach(w => dropWaiting(w.key))
}

/** Whether it is only on this device, see `withNumbers` */
export const isUnsent = (entry: Entry) => entry.id < 0

/** The claim with the numbers that still wait: to the user, they are the present ones. Only to be shown. */
export function withNumbers(claim: Claim, waiting: Waiting[]): Claim {
  const me = claim.participants.find(p => p.kind === 'you')
  if (!me) return claim
  const entries = waiting.flatMap(({ change, madeAt, problem }, i): Entry[] =>
    change.kind !== 'numbers' || problem
      ? []
      : [
          {
            ...change.body,
            id: -1 - i,
            participant: me.id,
            round: null,
            createdAt: Math.floor(madeAt / 1000),
            madeAt: change.body.madeAt ?? null,
            mayDelete: false,
          },
        ]
  )
  const all = [...claim.entries, ...entries].sort((a, b) => countsFrom(a) - countsFrom(b))
  return { ...claim, entries: all }
}

/** Whether these are numbers from before that moment */
export const isOlder = (change: Change, seconds: number) =>
  change.kind === 'numbers' && (change.body.madeAt ?? Infinity) < seconds

/** The same for a list, whose wagers show the numbers of the bet. */
export function withNumbersInList(claims: ClaimSummary[], waiting: Waiting[]): ClaimSummary[] {
  return claims.map(claim => {
    const last = waiting
      .filter(({ change }) => change.kind === 'numbers' && change.claim.id === claim.id)
      .filter(({ change }) => !isOlder(change, claim.updatedAt))
      .pop()
    if (claim.stakes !== null || last?.change.kind !== 'numbers' || last.problem) return claim
    const { probabilities } = last.change.body
    return { ...claim, probabilities, updatedAt: Math.floor(last.madeAt / 1000) }
  })
}

/** The claim without what cannot follow on a change that still waits. */
export function withWaiting(claim: Claim, waiting: Waiting[]): Claim {
  const kinds = waiting.map(w => w.change.kind)
  const otherOutcomes = waiting.some(w => w.change.kind === 'edit' && 'entry' in w.change.body)
  const isOver = kinds.includes('result') || otherOutcomes || waiting.some(w => w.problem)
  const { may } = claim
  return {
    ...claim,
    may: {
      ...may,
      addEntry: may.addEntry && !isOver,
      // What waits would not be in it
      copy: may.copy && kinds.length === 0,
      addRound: may.addRound && !isOver && !kinds.includes('bet'),
      setResult: may.setResult && !isOver,
      proposeResult: may.proposeResult && !isOver,
      edit: may.edit && !kinds.includes('edit') && !waiting.some(w => w.problem),
      changeOutcomes: may.changeOutcomes && kinds.length === 0,
      answer: may.answer && !isOver,
      // With the numbers that the server has, not with those that wait
      startRound: may.startRound && !kinds.includes('answer'),
    },
  }
}
