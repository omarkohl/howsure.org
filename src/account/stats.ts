import { isDiscreteStake } from '../domain/stakes'
import type { components } from './api-types'
import { betOf, matchesQuery, type Query, type Row } from './claimQuery'
import { blindGuess } from './score'

/** What the finished claims say about the user. All probabilities are in hundredths of a percent. */

export type Finished = components['schemas']['FinishedClaim']
export type Scored = Finished & { score: number }

/** Those that a search finds. `rows` know more about each claim, such as the groups that see it. */
export function filtered(claims: Finished[], rows: Row[], query: Query): Finished[] {
  const byId = new Map(rows.map(row => [row.id, row]))
  // Also what the user has left counts
  return claims.filter(claim =>
    matchesQuery({ ...(byId.get(claim.id) ?? rowOf(claim)), left: false }, query)
  )
}

/** As long as the list is not there */
const rowOf = ({ id, text, stakes, knownOn, knownAt, payout, score, duels }: Finished): Row => ({
  ...{ id, text, stakes, payout, score, isWager: stakes !== null, isMine: true },
  people: duels.map(({ name, username }) => ({ name, username })),
  ...{ outcomes: [], numbers: [], expectedOn: null, groups: [], state: null },
  result: { outcome: null, knownOn, knownAt },
  ...{ waiting: false, invited: [], left: false, seenBy: null, isDue: false, bets: [] },
})

/** The finished wagers of somebody else, in the order of their results */
export const finishedBy = (who: string, rows: Row[]): Finished[] =>
  rows.flatMap(row => finishedOf(row, who)).sort((a, b) => a.knownAt - b.knownAt)

/**
 * What somebody else has said in a finished wager. Only this number of theirs is known, not when they changed their mind.
 * Empty: they have no part in it, or it has no valid result.
 */
function finishedOf(row: Row, who: string): Finished[] {
  const bet = betOf(row, who)
  const outcome = row.outcomes.findIndex(o => o.id === row.result?.outcome)
  if (!bet || bet.score === null || !row.result || outcome < 0) return []
  const { score, payout, numbers } = bet
  const { knownOn, knownAt = 1 } = row.result
  return [
    {
      ...{
        id: row.id,
        text: row.text,
        outcome,
        knownOn,
        knownAt,
        stakes: row.stakes,
        payout,
        score,
      },
      numbers: [{ from: knownAt - 1, probabilities: numbers }],
      duels: row.bets.flatMap(other => {
        const name = other.name ?? other.username
        if (other === bet || name === null || other.score === null) return []
        return [{ name, username: other.username, lead: other.score - score }]
      }),
    },
  ]
}

const hasScore = (claim: Finished): claim is Scored => claim.score !== null

interface Part {
  probabilities: number[]
  /** Of the time from the first number until the result was known */
  share: number
}

/** The numbers that were valid for some time. */
function partsOf({ numbers, knownAt }: Finished): Part[] {
  const total = knownAt - (numbers[0]?.from ?? knownAt)
  return numbers
    .map(({ from, probabilities }, i) => {
      const until = Math.min(knownAt, numbers[i + 1]?.from ?? knownAt)
      return { probabilities, share: Math.max(0, until - from) / total }
    })
    .filter(({ share }) => share > 0)
}

const brier = (probabilities: number[], outcome: number) =>
  probabilities.reduce((sum, p, i) => sum + (p / 10_000 - (i === outcome ? 1 : 0)) ** 2, 0)

const lastOf = <T>(list: T[]) => list[list.length - 1]

const average = (numbers: number[]) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length

export interface Group {
  from: number
  to: number
  /** On average */
  said: number
  /** So often */
  happened: number
  claims: number
}

/** One claim can have many outcomes in a group, but says little. */
const LEAST_CLAIMS = 3

/** Whether things happen as often as the user says, by groups of ten percentage points. */
export function calibration(claims: Finished[]): Group[] {
  const groups = Array.from({ length: 10 }, () => ({
    ids: new Set<string>(),
    weight: 0,
    said: 0,
    happened: 0,
  }))
  for (const claim of claims) {
    for (const { probabilities, share } of partsOf(claim)) {
      probabilities.forEach((p, i) => {
        // Of two outcomes, the less likely one is only the mirror image
        if (probabilities.length === 2 && (i === 0) !== probabilities[0] >= probabilities[1]) return
        const group = groups[Math.min(Math.floor(p / 1000), 9)]
        group.ids.add(claim.id)
        group.weight += share
        group.said += share * p
        if (i === claim.outcome) group.happened += share * 10_000
      })
    }
  }
  return groups.flatMap(({ ids, weight, said, happened }, i) =>
    ids.size < LEAST_CLAIMS
      ? []
      : [
          {
            from: i * 1000,
            to: (i + 1) * 1000,
            said: said / weight,
            happened: happened / weight,
            claims: ids.size,
          },
        ]
  )
}

/** So many of the last results are in the average that the chart shows */
export const WINDOW = 10

/** How often the outcome happened that the user thought the most likely in the end. */
function favorites(claims: Scored[]) {
  const found = claims.flatMap(claim => {
    const { probabilities } = lastOf(partsOf(claim))
    const said = Math.max(...probabilities)
    const first = probabilities.indexOf(said)
    if (first !== probabilities.lastIndexOf(said)) return [] // no favorite
    return [{ said, isRight: first === claim.outcome }]
  })
  if (found.length === 0) return null
  return {
    claims: found.length,
    right: found.filter(f => f.isRight).length,
    said: average(found.map(f => f.said)),
  }
}

/** Whether it was good to change the numbers: the scores that the first and the last ones have alone. */
function updates(claims: Scored[]) {
  const changed = claims
    .map(claim => ({ parts: partsOf(claim), outcome: claim.outcome }))
    .filter(({ parts }) => parts.length > 1)
  if (changed.length === 0) return null
  return {
    claims: changed.length,
    first: average(changed.map(c => brier(c.parts[0].probabilities, c.outcome))),
    last: average(changed.map(c => brier(lastOf(c.parts).probabilities, c.outcome))),
  }
}

/** Without the claims whose result was known before the first number. Null if there are no others. */
export function summary(claims: Finished[]) {
  const scored = claims.filter(hasScore)
  if (scored.length === 0) return null
  const score = average(scored.map(c => c.score))
  const guess = average(scored.map(c => blindGuess(c.numbers[0].probabilities.length)))
  return {
    /** In the order of their results */
    scored,
    score,
    guess,
    /** 1 is perfect, 0 as good as a blind guess, less is worse */
    lead: 1 - score / guess,
    favorites: favorites(scored),
    updates: updates(scored),
    averages: scored.map((_, i) =>
      average(scored.slice(Math.max(0, i + 1 - WINDOW), i + 1).map(c => c.score))
    ),
  }
}

/** The claims with the best and with the worst scores, none in both. */
export function extremes(scored: Scored[], most = 3) {
  const sorted = [...scored].sort((a, b) => a.score - b.score)
  const count = Math.min(most, Math.floor(sorted.length / 2))
  return { best: sorted.slice(0, count), worst: sorted.slice(sorted.length - count).reverse() }
}

export interface Rival {
  name: string
  /** Null: a guest */
  username: string | null
  wagers: number
  /** How often the user was closer to what happened, and how often the other one */
  closer: number
  farther: number
}

/** The user against each of the others, those with the most common wagers first. */
export function rivals(claims: Finished[]): Rival[] {
  const all = new Map<string, Rival>()
  for (const { duels } of claims) {
    for (const { name, username, lead } of duels) {
      const key = username === null ? `guest ${name}` : `account ${username}`
      const rival = all.get(key) ?? { name, username, wagers: 0, closer: 0, farther: 0 }
      rival.wagers++
      if (lead > EQUAL) rival.closer++
      if (lead < -EQUAL) rival.farther++
      all.set(key, rival)
    }
  }
  return [...all.values()].sort((a, b) => b.wagers - a.wagers || a.name.localeCompare(b.name))
}

/** The scores are fractions, which are not exact */
const EQUAL = 1e-9

export interface Balance {
  stakes: string
  won: number
  lost: number
  /** In hundredths of the unit */
  total: number
}

/** What the user has won and lost, one for each kind of stakes, the most frequent first. */
export function balances(claims: Finished[]): Balance[] {
  const all = new Map<string, Balance>()
  for (const { stakes, payout } of claims) {
    if (stakes === null || payout === null) continue
    const balance = all.get(stakes) ?? { stakes, won: 0, lost: 0, total: 0 }
    if (payout > 0) balance.won++
    if (payout < 0) balance.lost++
    balance.total += whole(payout, stakes)
    all.set(stakes, balance)
  }
  return [...all.values()].sort((a, b) => b.won + b.lost - (a.won + a.lost))
}

/** Nobody pays half a cookie: as in `formatPayout`, it is at least one. */
function whole(payout: number, stakes: string): number {
  if (!isDiscreteStake(stakes) || payout === 0) return payout
  return Math.sign(payout) * Math.max(1, Math.round(Math.abs(payout) / 100)) * 100
}

/** So close counts as equally sure */
const NEAR = 500

/** How often the user was wrong when they were about as sure as now. `sure` is the number of their favorite. */
export function whenThisSure(claims: Finished[], sure: number): { wrong: number; all: number } {
  const similar = claims.flatMap(({ numbers, outcome }) => {
    if (numbers.length === 0) return []
    const { probabilities } = lastOf(numbers)
    const most = Math.max(...probabilities)
    // Without a favorite, one cannot be wrong
    if (probabilities.filter(p => p === most).length > 1 || Math.abs(most - sure) > NEAR) return []
    return [probabilities[outcome] !== most]
  })
  return { wrong: similar.filter(Boolean).length, all: similar.length }
}
