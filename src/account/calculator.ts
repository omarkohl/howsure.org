import { t } from '../i18n'
import Decimal from 'decimal.js'
import { calculateResults } from '../domain/brier'
import {
  fillMissingPredictions,
  isCompleteTotal,
  participantTotal,
  roundToHundredths,
} from '../domain/predictions'
import { getStakeOption } from '../domain/stakes'
import type { Participant, Wager } from '../domain/wager'
import { decodeWagerFromHash, encodeWagerToHash } from '../storage/urlHash'
import type { paths } from './api-types'
import { cleanName, entryIn } from './bets'
import { isFrom, type Claim } from './claims'
import { today, whenKnown, whenMade } from './days'
import { toHundredths } from './ownNumbers'

/** The rules for a wager that comes from the calculator, which allows more than the server. */

const MAX_BET = '99999999.99'

const CLEARED = 'cleared'

/**
 * The hash for the page that saves a wager. The links put the default in the place of a name that was
 * cleared; that page has to say that the name is missing.
 */
export function encodeWagerToSave(wager: Wager): string {
  const cleared = [
    ...wager.participants.flatMap((p, i) => (p.touched && !p.name ? [`p${i}`] : [])),
    ...wager.outcomes.flatMap((o, i) => (o.touched && !o.label ? [`o${i}`] : [])),
  ]
  return encodeWagerToHash(wager) + (cleared.length > 0 ? `&${CLEARED}=${cleared.join()}` : '')
}

export function decodeWagerToSave(hash: string): Wager | null {
  const wager = decodeWagerFromHash(hash)
  const cleared = new URLSearchParams(hash.slice(1)).get(CLEARED)?.split(',') ?? []
  return (
    wager && {
      ...wager,
      participants: wager.participants.map((p, i) =>
        cleared.includes(`p${i}`) ? { ...p, name: '' } : p
      ),
      outcomes: wager.outcomes.map((o, i) => (cleared.includes(`o${i}`) ? { ...o, label: '' } : o)),
    }
  )
}

/**
 * All numbers in whole hundredths, as the server stores them; nobody risks more than they said. The order
 * of the people stays.
 */
export function rounded(wager: Wager): Wager {
  const { participants, outcomes } = wager
  const filled = fillMissingPredictions(wager.predictions, participants, outcomes)
  return {
    ...wager,
    participants: participants.map(p => ({
      ...p,
      maxBet: p.maxBet.toDecimalPlaces(2, Decimal.ROUND_DOWN),
    })),
    predictions: participants.reduce((all, p) => roundToHundredths(all, p.id), filled),
  }
}

/** The numbers of one person, in the order of the outcomes. */
export const numbersOf = ({ outcomes, predictions }: Wager, person: Participant) =>
  toHundredths(
    outcomes.map(o => predictions.find(p => p.participantId === person.id && p.outcomeId === o.id)!)
  )

/** What rounding does to a wager. */
export function changesBy(before: Wager, after: Wager) {
  const filled = {
    ...before,
    predictions: fillMissingPredictions(before.predictions, before.participants, before.outcomes),
  }
  const people = after.participants.filter((p, i) => {
    const same = after.predictions.every(
      (n, j) => n.participantId !== p.id || n.probability.equals(filled.predictions[j].probability)
    )
    return !same || !p.maxBet.equals(before.participants[i].maxBet)
  })
  if (people.length === 0) return null

  const outcomes = after.outcomes.filter(
    o => after.resolvedOutcomeId === null || o.id === after.resolvedOutcomeId
  )
  const payouts = (wager: Wager) =>
    outcomes.flatMap(o =>
      calculateResults(
        wager.participants,
        wager.predictions,
        wager.outcomes,
        o.id,
        wager.claim
      ).payouts.map(p => p.amount)
    )
  const old = payouts(filled)
  const mostMoney = Decimal.max(0, ...payouts(after).map((amount, i) => amount.minus(old[i]).abs()))
  return { people, mostMoney }
}

const length = (text: string) => [...text].length

/** Two of a kind, whatever the server would compare. */
const firstTwin = (texts: string[]) => texts.find((text, i) => texts.indexOf(text) !== i)

export const nameOf = (wager: Wager, person: Participant) =>
  person.name.trim() || t('Person {value}', { value: wager.participants.indexOf(person) + 1 })

/** Why the server would refuse the wager, in the words of the calculator. `wager` is rounded. */
export function problemsOf(wager: Wager): string[] {
  const problems: string[] = []
  const tooLong = (what: string, text: string, most: number) => {
    if (length(text) > most)
      problems.push(
        t('{what} has {length} characters. At most {most} are possible.', {
          what,
          length: length(text),
          most,
        })
      )
  }

  if (!wager.claim.trim()) problems.push(t('The claim is empty.'))
  tooLong(t('The claim'), wager.claim, 500)
  tooLong(t('The text in “Details”'), wager.details, 5000)
  if (!getStakeOption(wager.stakes))
    problems.push(t('Choose the stakes: the present ones are not known.'))

  const { participants, outcomes } = wager
  if (participants.length < 2 || participants.length > 8)
    problems.push(t('A wager needs 2 to 8 participants.'))
  for (const person of participants) {
    const name = nameOf(wager, person)
    if (!person.maxBet.gte(0.01))
      problems.push(t('{name} needs a max bet of at least 0.01.', { name }))
    if (person.maxBet.gt(MAX_BET))
      problems.push(t('The max bet of {name} is more than 99,999,999.99.', { name }))
    const numbers = wager.predictions.filter(p => p.participantId === person.id)
    const total = participantTotal(wager.predictions, person.id)
    if (numbers.some(p => p.probability.lt(0) || p.probability.gt(100)))
      problems.push(t('The predictions of {name} must be between 0% and 100%.', { name }))
    else if (!isCompleteTotal(total))
      problems.push(
        t('The predictions of {name} add up to {value}%, not to 100%.', {
          name,
          value: total.toDecimalPlaces(4).toNumber(),
        })
      )
  }

  if (outcomes.length < 2 || outcomes.length > 8) problems.push(t('A wager needs 2 to 8 outcomes.'))
  const labels = outcomes.map(o => o.label.trim())
  labels.forEach((label, i) => {
    if (!label) problems.push(t('Outcome {value} has no name.', { value: i + 1 }))
    tooLong(t('The name of outcome {value}', { value: i + 1 }), label, 100)
  })
  const twin = firstTwin(labels.filter(Boolean))
  if (twin) problems.push(t('Two outcomes are called “{twin}”.', { twin }))
  return problems
}

/** Upper and lower case or more spaces do not tell people apart. */
export const asKnown = (name: string) => cleanName(name).replace(/\s+/g, ' ').toLowerCase()

/** The same for the names of the guests, which depend on who the user is: null for nobody. */
export function problemsOfGuests(
  wager: Wager,
  you: Participant | null,
  username: string
): string[] {
  const guests = wager.participants.filter(p => p !== you)
  const problems: string[] = []
  for (const guest of guests) {
    const name = cleanName(guest.name)
    if (['you', username].includes(asKnown(name)))
      problems.push(t('{name} would be a guest, but that is what you are called.', { name }))
    if (!name) problems.push(t('{nameOf} has no name.', { nameOf: nameOf(wager, guest) }))
    if (length(name) > 50)
      problems.push(
        t('The name {name} has {length} characters. At most 50 are possible.', {
          name,
          length: length(name),
        })
      )
  }
  const twin = firstTwin(guests.map(g => asKnown(g.name)).filter(Boolean))
  if (twin) {
    const { name } = guests.find(g => asKnown(g.name) === twin)!
    problems.push(
      t('Two guests are called {value}. Nobody could tell who has to pay.', { value: name.trim() })
    )
  }
  return problems
}

export type NewWager = paths['/wagers']['post']['requestBody']['content']['application/json']

export interface Days {
  /** Of the wager. Missing: today */
  madeOn?: string
  /** Since when the result is known. The same */
  knownOn?: string
}

/** Whether the numbers come too late for a score. On the same day they do not, unless both are from now. */
export const isKnownBefore = ({ madeOn = today(), knownOn = today() }: Days) =>
  madeOn > knownOn || (madeOn === today() && knownOn === today())

/** What the server gets. Without `you`, the user only writes it down for others. The claim keeps spaces around it, as it decides who gets a rest. */
export function toNewWager(wager: Wager, you: Participant | null, days: Days = {}): NewWager {
  const happened = wager.outcomes.findIndex(o => o.id === wager.resolvedOutcomeId)
  return {
    text: wager.claim,
    details: wager.details,
    outcomes: wager.outcomes.map(o => o.label.trim()),
    stakes: wager.stakes,
    participants: wager.participants.map(p => ({
      name: p === you ? null : cleanName(p.name),
      probabilities: numbersOf(wager, p),
      maxBet: p.maxBet.times(100).toNumber(),
    })),
    ...whenMade(days.madeOn),
    ...(happened >= 0 && {
      // If it is known since today, that is now, also if it has to wait for a connection
      result: {
        outcome: happened,
        knownAt: Math.floor(Date.now() / 1000),
        ...whenKnown(days.knownOn ?? today()),
      },
    }),
  }
}

/** The server removes more from a name than the browser: everything that nobody sees. */
const visible = (name: string | null) => name?.replace(/[\s\p{C}\p{DI}]/gu, '')

/** Whether a claim says the same as the wager. If not, it comes from an earlier try. */
export function isWagerSavedAs(claim: Claim, wager: NewWager): boolean {
  const [round] = claim.rounds
  const saved: NewWager = {
    text: claim.text,
    details: claim.details,
    outcomes: claim.outcomes.map(o => o.label),
    stakes: claim.stakes!,
    // Not those of the claim: whoever only writes it down is in it without a bet
    participants: round.participants.map(({ participant, maxBet }) => {
      const { kind, name } = claim.participants.find(p => p.id === participant)!
      return {
        name: kind === 'you' ? null : name,
        probabilities: entryIn(claim, round, participant).probabilities,
        maxBet,
      }
    }),
  }
  const outcome = claim.result
    ? claim.outcomes.findIndex(o => o.id === claim.result!.outcome)
    : null
  const compared = ({ text, details, outcomes, stakes, participants }: NewWager) =>
    JSON.stringify([
      [text, details, outcomes, stakes],
      participants.map(p => [visible(p.name), p.probabilities, p.maxBet]),
    ])
  return (
    compared(saved) === compared(wager) &&
    outcome === (wager.result?.outcome ?? null) &&
    (claim.result?.knownOn ?? null) === (wager.result?.knownOn ?? null) &&
    isFrom(claim.entries[0], wager.madeAt)
  )
}
