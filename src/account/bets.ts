import Decimal from 'decimal.js'
import { DEFAULT_STAKES } from '../domain/defaults'
import { formatPayout, isDiscreteStake } from '../domain/stakes'
import type { Outcome, Participant, Prediction } from '../domain/wager'
import { getSavedStakes } from '../storage/stakesPreference'
import type { components } from './api-types'
import { asOutcomes, lastNumbers, peopleOf, toEntry, type Claim, type Entry } from './claims'
import { ME, numbersFor, ownNumber, toHundredths } from './ownNumbers'

/** Bets with people who are all here: one person types everything, with one amount for all. */
export interface BetDraft {
  /** Null: the last ones in the log */
  own: Prediction[] | null
  note: string
  guests: GuestDraft[]
  invited: InvitedDraft[]
  maxBet: Decimal
  /** Null: the same as last time, in the calculator too */
  stakes: string | null
}

export interface GuestDraft {
  id: number
  name: string
  /** Empty: not touched yet */
  numbers: Prediction[]
}

/** Somebody who types their own numbers, on their own device */
export interface InvitedDraft extends NewInvitation {
  id: number
}

export type NewInvitation = components['schemas']['NewInvitation']

/** With the user there are at most 8 people. */
export const MAX_OTHERS = 7

export const newGuest = (id: number): GuestDraft => ({ id, name: '', numbers: [] })
export const newInvitation = (): NewInvitation => ({ kind: 'username', text: '' })

export const newBetDraft = (): BetDraft => ({
  own: null,
  note: '',
  guests: [newGuest(1)],
  invited: [],
  maxBet: new Decimal(0),
  stakes: null,
})

/** The draft as the form shows it: with all numbers, for the outcomes that the claim has now. */
export function completed(claim: Claim, draft: BetDraft, start = lastNumbers(claim)) {
  const outcomes = asOutcomes(claim)
  return {
    ...draft,
    outcomes,
    own: numbersFor(outcomes, draft.own ?? start),
    guests: draft.guests.map(g => ({ ...g, numbers: numbersFor(outcomes, g.numbers) })),
    stakes: draft.stakes ?? getSavedStakes() ?? DEFAULT_STAKES,
  }
}

/** The same letters in the same form, so that equal names are equal for the server too. */
export const cleanName = (name: string) => name.normalize('NFC').trim()

/** Far beyond the limit, it would not be a whole number any more, and the server could not say why. */
export const toAmount = (maxBet: Decimal) => Math.min(maxBet.times(100).round().toNumber(), 1e12)

/** What the server gets. */
export function toRound({
  own,
  note,
  guests,
  invited,
  maxBet,
  stakes,
}: ReturnType<typeof completed>): {
  stakes: string
  own: components['schemas']['Bet'] & { note: string }
  guests: (components['schemas']['Guest'] & { name: string })[]
  invitations?: NewInvitation[]
} {
  const amount = toAmount(maxBet)
  return {
    stakes,
    own: { ...toEntry({ numbers: own, note }), maxBet: amount },
    guests: guests.map(g => ({
      name: cleanName(g.name),
      probabilities: toHundredths(g.numbers),
      maxBet: amount,
    })),
    ...(invited.length > 0 && {
      invitations: invited.map(({ kind, text }) => ({ kind, text: cleanName(text) })),
    }),
  }
}

/**
 * The own numbers in the round that waits, or the last ones for whoever has not answered yet, and those of the
 * guests, which the user has typed too
 */
export interface AnswerDraft {
  own: Prediction[]
  note: string
  guests: { id: number; numbers: Prediction[] }[]
  maxBet: Decimal
}

export function answerOf(claim: Claim): AnswerDraft {
  const { number, people } = claim.waiting!
  const said = (participant: number) =>
    claim.entries.find(e => e.round === number && e.participant === participant)
  const numbers = (participant: number) =>
    claim.outcomes.map((o, i) => ownNumber(String(o.id), said(participant)?.probabilities[i] ?? 0))
  const me = claim.participants.find(p => p.kind === 'you')!.id
  return {
    own: said(me) ? numbers(me) : lastNumbers(claim),
    note: said(me)?.note ?? '',
    guests: claim.participants
      .filter(p => p.kind === 'guest' && said(p.id))
      .map(({ id }) => ({ id, numbers: numbers(id) })),
    maxBet: new Decimal(people.find(p => p.participant === me)?.maxBet ?? 0).div(100),
  }
}

export function toAnswer({ own, note, guests, maxBet }: AnswerDraft) {
  const amount = toAmount(maxBet)
  return {
    own: { ...toEntry({ numbers: own, note }), maxBet: amount },
    guests: guests.map(({ id, numbers }) => ({
      participant: id,
      probabilities: toHundredths(numbers),
      maxBet: amount,
    })),
  }
}

/** One side of a bet, for the calculation in the browser. */
export interface Better {
  id: string
  name: string
  maxBet: Decimal
  numbers: Prediction[]
}

/** As src/domain wants it. In the forms, each list of numbers has only one person: `ME`. */
export function toWager(betters: Better[]): {
  participants: Participant[]
  predictions: Prediction[]
} {
  return {
    participants: betters.map(({ id, name, maxBet }) => ({ id, name, maxBet, touched: true })),
    predictions: betters.flatMap(b => b.numbers.map(n => ({ ...n, participantId: b.id }))),
  }
}

export const draftBetters = ({ own, guests, maxBet }: ReturnType<typeof completed>): Better[] => [
  { id: ME, name: 'You', maxBet, numbers: own },
  ...guests.map(g => ({ id: `guest-${g.id}`, name: g.name.trim(), maxBet, numbers: g.numbers })),
]

type Round = Claim['rounds'][number]

/** The numbers of a person in a round. */
export const entryIn = (claim: Claim, round: Round, participant: number): Entry =>
  claim.entries.find(e => e.round === round.number && e.participant === participant)!

export function bettersOf(claim: Claim, round: Round): Better[] {
  const people = peopleOf(claim)
  const outcomes: Outcome[] = asOutcomes(claim)
  return round.participants.map(p => ({
    id: String(p.participant),
    name: people.find(person => person.id === p.participant)!.name,
    maxBet: new Decimal(p.maxBet).div(100),
    numbers: entryIn(claim, round, p.participant).probabilities.map((n, i) =>
      ownNumber(outcomes[i].id, n)
    ),
  }))
}

/** What each person in a round can lose at most, in hundredths. */
export const stakeOf = (round: Round) => Math.min(...round.participants.map(p => p.maxBet))

/**
 * The scores decide the payouts to the cent, but these must add up to zero. So somebody can lose a bit
 * more than the amount: from half a cent of rounding for each of the others.
 */
export function rounding(people: number, stakes: string): string {
  const cents = Math.floor((people - 1) / 2)
  if (cents === 0 || isDiscreteStake(stakes)) return ''
  return ` Rounding can add up to ${amountInWords(cents, stakes)}.`
}

/** What the user has won or lost, as a sentence. */
export function payoutInWords(payout: number, stakes: string): string {
  if (payout === 0) return 'You win and lose nothing.'
  return `You ${payout > 0 ? 'win' : 'lose'} ${amountInWords(Math.abs(payout), stakes)}.`
}

/** An amount from the server, such as "3.20 €" or "3 cookies (from 3.20)". */
export const amountInWords = (hundredths: number, stakes: string) =>
  formatPayout(hundredths / 100, stakes).settlement
