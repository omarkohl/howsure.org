import { t } from '../i18n'
import Decimal from 'decimal.js'
import { DEFAULT_STAKES } from '../domain/defaults'
import { formatPayout, isDiscreteStake } from '../domain/stakes'
import type { Outcome, Participant, Prediction } from '../domain/wager'
import { getSavedStakes } from '../storage/stakesPreference'
import { getOwner } from './account'
import type { components } from './api-types'
import {
  asOutcomes,
  lastEntryOf,
  lastNumbers,
  peopleOf,
  toEntry,
  ownEntry,
  type Claim,
  type Entry,
  type NewBet,
} from './claims'
import { writeDraft } from './drafts'
import { ME, numbersFor, ownNumber, toHundredths } from './ownNumbers'
import { isGuest } from './table/people'
import type { Chosen } from './useOwnGroups'

/** Bets with people who are all here: one person types everything, with one amount for all. */
export interface BetDraft {
  /** Null: the last ones in the log */
  own: Prediction[] | null
  note: string
  guests: GuestDraft[]
  invited: InvitedDraft[]
  /** Those that see the wager */
  groups: Chosen[]
  maxBet: Decimal
  /** Null: the same as last time, in the calculator too */
  stakes: string | null
}

export interface GuestDraft {
  id: number
  name: string
  /** Empty: not touched yet */
  numbers: Prediction[]
  /** Not there: the same amount as the user */
  maxBet?: Decimal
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
  groups: [],
  maxBet: new Decimal(0),
  stakes: null,
})

export const betDraftName = ({ id }: Claim) => `bet.${id}`

/** Drafts of an earlier version of the app do not have `invited` and `groups` */
export const basisOfBet = ({ guests, maxBet, note, own, stakes }: BetDraft) => ({
  ...{ own, note, guests, maxBet, stakes },
})

/** What the user has said about the bet before the claim was saved, whose outcomes have ids now */
export function betDraftOf(claim: Claim, bet: NewBet): BetDraft {
  const outcomes = asOutcomes(claim)
  const guests = bet.people.filter(isGuest)
  const start = newBetDraft()
  return {
    ...start,
    ...{ stakes: bet.stakes, maxBet: bet.maxBet, groups: bet.groups ?? [] },
    note: ownEntry(claim)?.note ?? '',
    guests:
      bet.people.length === 0
        ? start.guests
        : guests.map(({ key, name }, i) => ({
            ...{ ...newGuest(i + 1), name },
            numbers: (bet.guestBets[key]?.numbers ?? []).map((n, k) => ({
              ...n,
              outcomeId: outcomes[k].id,
            })),
            maxBet: bet.guestBets[key]?.maxBet,
          })),
    invited: bet.people
      .filter(p => !isGuest(p))
      .map(({ username, name, invite = 'username' as const }, i) => ({
        id: guests.length + i + 1,
        kind: invite,
        text: username ?? name,
      })),
  }
}

/** So that the form for the bet starts with it, if it could not be sent with the claim. */
export function fillInBet(claim: Claim, bet: NewBet): void {
  const start = basisOfBet(newBetDraft())
  writeDraft<BetDraft>(betDraftName(claim), getOwner(), start, betDraftOf(claim, bet))
}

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
  groups,
  maxBet,
  stakes,
}: ReturnType<typeof completed>): {
  stakes: string
  own: components['schemas']['Bet'] & { note: string }
  guests: (components['schemas']['Guest'] & { name: string })[]
  invitations?: NewInvitation[]
  groups?: string[]
} {
  const amount = toAmount(maxBet)
  return {
    stakes,
    own: { ...toEntry({ numbers: own, note }), maxBet: amount },
    guests: guests.map(g => ({
      name: cleanName(g.name),
      probabilities: toHundredths(g.numbers),
      maxBet: g.maxBet ? toAmount(g.maxBet) : amount,
    })),
    ...(invited.length > 0 && {
      invitations: invited.map(({ kind, text }) => ({ kind, text: cleanName(text) })),
    }),
    ...(groups.length > 0 && { groups: groups.map(g => g.id) }),
  }
}

/** Somebody without an account who takes part already */
interface KnownGuest {
  id: number
  numbers: Prediction[]
  /** Not there: the same amount as the user */
  maxBet?: Decimal
}

/** The own part in a later round, or in any round that waits, and that of the guests, which the user types too */
export interface AnswerDraft {
  own: Prediction[]
  note: string
  guests: KnownGuest[]
  /** Who take part for the first time */
  newGuests: GuestDraft[]
  maxBet: Decimal
}

/** With the numbers in the round that waits, or the last ones for whoever has not answered yet */
export function answerOf(claim: Claim): AnswerDraft {
  const { number, people } = claim.waiting!
  const said = (participant: number) =>
    claim.entries.find(e => e.round === number && e.participant === participant)
  const me = claim.participants.find(p => p.kind === 'you')!.id
  const amountOf = (participant: number) =>
    people.find(p => p.participant === participant)?.maxBet ?? 0
  return {
    own: said(me) ? numbersIn(claim, said(me)) : lastNumbers(claim),
    note: said(me)?.note ?? '',
    guests: guestsOf(claim)
      .filter(p => said(p.id))
      .map(({ id }) => ({
        id,
        numbers: numbersIn(claim, said(id)),
        ...(amountOf(id) !== amountOf(me) && { maxBet: new Decimal(amountOf(id)).div(100) }),
      })),
    newGuests: [],
    maxBet: new Decimal(amountOf(me)).div(100),
  }
}

export const guestsOf = (claim: Claim) => claim.participants.filter(p => p.kind === 'guest')

/** A guest with their last numbers, to start from */
export const knownGuest = (claim: Claim, id: number): KnownGuest => ({
  id,
  numbers: numbersIn(claim, lastEntryOf(claim, id)),
})

const numbersIn = (claim: Claim, entry: Entry | undefined) =>
  claim.outcomes.map((o, i) => ownNumber(String(o.id), entry?.probabilities[i] ?? 0))

const guestsForServer = (
  claim: Claim,
  { guests, newGuests }: AnswerDraft,
  maxBet: number
): components['schemas']['Guest'][] => [
  ...guests.map(({ id, numbers, maxBet: own }) => ({
    participant: id,
    probabilities: toHundredths(numbers),
    maxBet: own ? toAmount(own) : maxBet,
  })),
  ...newGuests.map(({ name, numbers }) => ({
    name: cleanName(name),
    probabilities: toHundredths(numbersFor(asOutcomes(claim), numbers)),
    maxBet,
  })),
]

export function toAnswer(
  claim: Claim,
  draft: AnswerDraft
): {
  own: components['schemas']['Bet'] & { note: string }
  guests: components['schemas']['Guest'][]
  without?: number[]
} {
  const maxBet = toAmount(draft.maxBet)
  const without = answerOf(claim)
    .guests.map(g => g.id)
    .filter(id => !draft.guests.some(g => g.id === id))
  return {
    own: { ...toEntry({ numbers: draft.own, note: draft.note }), maxBet },
    guests: guestsForServer(claim, draft, maxBet),
    ...(without.length > 0 && { without }),
  }
}

/** The other way round, for an answer that is not sent yet */
export function draftOfAnswer(claim: Claim, body: ReturnType<typeof toAnswer>): AnswerDraft {
  const numbersOf = (bet: { probabilities: number[] }) =>
    claim.outcomes.map((o, i) => ownNumber(String(o.id), bet.probabilities[i]))
  return {
    own: numbersOf(body.own),
    note: body.own.note,
    guests: body.guests.flatMap(g =>
      g.participant === undefined
        ? []
        : [
            {
              id: g.participant,
              numbers: numbersOf(g),
              ...(g.maxBet !== body.own.maxBet && { maxBet: new Decimal(g.maxBet).div(100) }),
            },
          ]
    ),
    newGuests: body.guests.flatMap((g, i) =>
      g.name === undefined ? [] : [{ id: i + 1, name: g.name, numbers: numbersOf(g) }]
    ),
    maxBet: new Decimal(body.own.maxBet).div(100),
  }
}

/** A round after the first one */
export interface LaterRoundDraft extends AnswerDraft {
  /** Its number. After it was made, the next one is something else */
  number: number
  invited: InvitedDraft[]
}

/** Those who took part last take part again, unless the user changes it. */
export function newLaterRound(claim: Claim, own: Prediction[]): LaterRoundDraft {
  const { number, participants } = claim.rounds[claim.rounds.length - 1]
  const guests = claim.may.addGuests ? guestsOf(claim) : []
  return {
    number: number + 1,
    own,
    note: '',
    guests: guests
      .filter(({ id }) => participants.some(p => p.participant === id))
      .map(({ id }) => knownGuest(claim, id)),
    ...{ newGuests: [], invited: [], maxBet: new Decimal(0) },
  }
}

export function toLaterRound(claim: Claim, draft: LaterRoundDraft) {
  const maxBet = toAmount(draft.maxBet)
  return {
    own: { ...toEntry({ numbers: draft.own, note: draft.note }), maxBet },
    guests: guestsForServer(claim, draft, maxBet),
    invitations: draft.invited.map(({ kind, text }) => ({ kind, text: cleanName(text) })),
  }
}

/** What the user risks in the rounds that have started, in hundredths */
export function riskBefore({ atRisk, participants, waiting }: Claim): number {
  const me = participants.find(p => p.kind === 'you')!.id
  return atRisk - (waiting?.people.find(p => p.participant === me)?.maxBet ?? 0)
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
  ...guests.map(g => ({
    id: `guest-${g.id}`,
    name: g.name.trim(),
    maxBet: g.maxBet ?? maxBet,
    numbers: g.numbers,
  })),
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
  if (payout === 0) return t('You win and lose nothing.')
  const amount = amountInWords(Math.abs(payout), stakes)
  return payout > 0 ? t('You win {amount}.', { amount }) : t('You lose {amount}.', { amount })
}

/** An amount from the server, such as "3.20 €" or "3 cookies (from 3.20)". */
export const amountInWords = (hundredths: number, stakes: string) =>
  formatPayout(hundredths / 100, stakes).settlement
