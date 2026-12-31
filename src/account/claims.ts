import { dayInUtc, dayOf, isWholeDay, whenMade } from './days'
import { getDateFormat, writeDay } from './dateFormat'
import { preferredAmount } from '../storage/amountPreference'
import { locale, t } from '../i18n'
import Decimal from 'decimal.js'
import type { Outcome, Prediction, Wager } from '../domain/wager'
import { pathFor } from '../routes'
import type { components } from './api-types'
import { account, EVERYONE, guest, type Friend } from './table/people'
import { BY_EMAIL } from './byEmail'
import { ME, numbersFor, ownNumber, toHundredths } from './ownNumbers'

export type Claim = components['schemas']['Claim']
export type ClaimSummary = components['schemas']['ClaimSummary']
export type Entry = components['schemas']['Entry']
type Labelled = components['schemas']['Outcome']
type Result = components['schemas']['Result']

export const claimPath = (id: string) => `${pathFor('claims', import.meta.env.BASE_URL)}/${id}`

/** Details, which can be empty */
export const orNone = (details: string) => details || t('None')

/** To compare: outcomes can get other names, even those of each other */
export const labelsOf = ({ outcomes }: Claim) => JSON.stringify(outcomes.map(o => o.label))

/** For a form with numbers: those that were typed for “Yes” must not come back for “No”. */
export const draftName = (form: string, claim: Claim) => `${form}.${claim.id}.${labelsOf(claim)}`

export const percent = (hundredths: number) => `${hundredths / 100}%`

/** What happened, in the words of the claim. */
export const resultInWords = (outcomes: Labelled[], result: Pick<Result, 'outcome'>) =>
  outcomes.find(o => o.id === result.outcome)?.label ?? t('no valid result')

/** When the user made it, as their device says, even if the server got it later. */
export const countsFrom = ({ createdAt, madeAt }: Pick<Entry, 'createdAt' | 'madeAt'>) =>
  madeAt ?? createdAt

/**
 * The same in words. If the server got it on another day, the time of day says nothing, and often the user has only given
 * the day.
 */
export const timeOf = ({ createdAt, madeAt }: Pick<Entry, 'createdAt' | 'madeAt'>) => {
  if (madeAt === null) return formatTime(createdAt)
  if (isWholeDay(madeAt)) return formatDay(dayInUtc(madeAt))
  return dayOf(madeAt) === dayOf(createdAt) ? formatTime(madeAt) : formatDay(dayOf(madeAt))
}

/** When a bet began. That is before the server got it if it was made without a connection or is older. */
export const startOf = ({ createdAt, revealedAt }: Claim['rounds'][number]) =>
  timeOf({ createdAt, madeAt: revealedAt < createdAt ? revealedAt : null })

/** Numbers made after the result was known do not count. */
export const countsFor = (claim: Claim, entry: Entry) =>
  !claim.result || countsFrom(entry) < claim.result.knownAt

/** A claim on which people have bet, or will once everybody has answered. */
export const isWager = (claim: Claim) => claim.rounds.length > 0 || claim.waiting !== null

/** In a wager, what only the user sees: an entry outside of its rounds, or in the one that waits. */
export const isPrivate = (claim: Claim, entry: Entry) =>
  isWager(claim) && (entry.round === null || entry.round === claim.waiting?.number)

/** "Open wager" */
export function kindInWords(claim: Claim): string {
  if (isWager(claim)) return claim.result ? t('Finished wager') : t('Open wager')
  return claim.result ? t('Finished prediction') : t('Open prediction')
}

/** Whether somebody besides the user can speak for themselves. */
export const hasOthers = (claim: Claim) => claim.participants.some(p => p.kind === 'account')

/** Of those who take part and have an account */
export const usernamesOf = (claim: Claim) =>
  claim.participants.flatMap(p => (p.username === null ? [] : [p.username]))

/** The user has no bet in it, and has only written down what others bet */
/** Who can still join a wager that waits, by name */
export const namesOfInvited = ({ invited }: ClaimSummary) =>
  invited.map(({ name }) => (name === BY_EMAIL ? t('Invited by email') : name))

export const isOfOthers = (claim: ClaimSummary) =>
  claim.stakes !== null && !claim.hasBet && !claim.waiting

/** The numbers in one line. With two outcomes, the first one says it all. */
export function inWords(outcomes: Labelled[], probabilities: number[]): string {
  if (probabilities.length === 0) return ''
  return outcomes
    .slice(0, outcomes.length === 2 ? 1 : undefined)
    .map((o, i) => `${o.label} ${percent(probabilities[i])}`)
    .join(' · ')
}

const DAY: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }

/** A calendar day such as 2026-12-31, the same one everywhere on earth. */
export function formatDay(day: string): string {
  const format = getDateFormat()
  if (format !== 'auto') return writeDay(day, format)
  return new Date(day).toLocaleDateString(locale(), { ...DAY, timeZone: 'UTC' })
}

export function formatTime(seconds: number): string {
  const date = new Date(seconds * 1000)
  const time = { hour: '2-digit', minute: '2-digit' } as const
  if (getDateFormat() !== 'auto')
    return `${formatDay(dayOf(seconds))}, ${date.toLocaleTimeString(locale(), time)}`
  return date.toLocaleString(locale(), { ...DAY, ...time })
}

/**
 * The claim without what cannot wait for a connection: whatever deletes something, or decides about something
 * that others can change too.
 */
export const withoutServer = (claim: Claim): Claim => ({
  ...claim,
  entries: claim.entries.map(entry => ({ ...entry, mayDelete: false })),
  rounds: claim.rounds.map(round => ({ ...round, mayCancel: false })),
  may: {
    ...claim.may,
    ...{
      copy: false,
      leave: false,
      delete: false,
      leaveRound: false,
      manageRound: false,
      startRound: false,
    },
    shareLog: false,
    proposeResult: false,
    proposeChange: false,
    proposeShare: false,
    proposeLink: false,
  },
})

/** For whatever stays on the device: the links of invitations must not. */
export const withoutLinks = (claim: Claim): Claim =>
  claim.waiting
    ? {
        ...claim,
        waiting: {
          ...claim.waiting,
          invitations: claim.waiting.invitations.map(i => ({ ...i, token: null })),
        },
      }
    : claim

/** When the server got something, and when the user made it if that was before. If it counts, see `Times`. */
export const inTimes = (receivedAt: number, madeAt: number | null) =>
  madeAt === null
    ? formatTime(receivedAt)
    : t('Made {time}, received {time2}', {
        time: timeOf({ createdAt: receivedAt, madeAt }),
        time2: formatTime(receivedAt),
      })

/** What the forms for a new and for an existing claim hold. */
export interface ClaimDraft {
  text: string
  details: string
  /** Empty or a day such as 2026-12-31 */
  expectedOn: string
  outcomes: Outcome[]
  numbers: Prediction[]
  note: string
}

/** The server makes only one claim for a key, in case an answer is lost and the user tries again. */
export interface NewDraft extends ClaimDraft {
  key: string
  /** The day of the numbers, if they are older. Missing: now. Empty: still to say */
  madeOn?: string
  /** The text comes from somebody who shares it with a group */
  isOfGroup?: boolean
  /** It comes from an earlier wager. In it: who took part, but is not filled in */
  again?: { missing: string[] }
  /** With whom it becomes a wager as soon as it is saved. Without people, it stays a prediction */
  bet?: NewBet
}

/** What a guest enters on this device. The user should not see it before the start. */
export interface GuestBet {
  /** In the order of the outcomes */
  numbers: Prediction[]
  maxBet: Decimal
  /** Where a link goes, with which they can join. Not part of the wager */
  email?: string
}

export interface NewBet {
  people: Friend[]
  /** The user has no bet, and only writes down that of guests */
  isOfOthers?: boolean
  /** Where the user sat when they chose them: the id of a group, or `EVERYONE` */
  table: string
  maxBet: Decimal
  /** Null: the same as last time */
  stakes: string | null
  /** Those that see the wager. Null: the user has not chosen */
  groups: { id: string; name: string }[] | null
  /** By the key of each guest who has said something */
  guestBets: Record<string, GuestBet>
}

export const newBet = (people: Friend[] = [], table = EVERYONE): NewBet => ({
  ...{ people, table, stakes: null, groups: null, guestBets: {} },
  maxBet: preferredAmount(),
})

export const newKey = () => crypto.randomUUID()

const DRAFT = '#draft='
/** The hash of "New" for a prediction that waits on this device, see `keepOnDevice` */
export const hashOfDraft = (key: string) => DRAFT + key
export const draftInHash = (hash: string) =>
  hash.startsWith(DRAFT) ? hash.slice(DRAFT.length) : null

const AGAIN = 'again='
/** For "New", to start with the text of a claim that is over, or that somebody else shares */
export const queryOfAgain = ({ id }: Claim) => `?${AGAIN}${id}`
/** The id of that claim. Links from before 2027 have it behind the #. */
export const againIn = (address: string) =>
  new RegExp(`[?&#]${AGAIN}([^&#]+)`).exec(address)?.[1] ?? null

export function newDraft(): NewDraft {
  const outcomes = [t('Yes'), t('No')].map(label => ({ id: label, label, touched: true }))
  return {
    key: newKey(),
    text: '',
    details: '',
    expectedOn: '',
    outcomes,
    numbers: numbersFor(outcomes, []),
    note: '',
  }
}

/** Nothing is written yet, though perhaps a number is chosen. */
export function isEmpty(draft: NewDraft): boolean {
  const written = ({ text, details, note, outcomes, expectedOn, madeOn = '' }: NewDraft) =>
    JSON.stringify(
      [text, details, note, ...outcomes.map(o => o.label), expectedOn, madeOn].map(s => s.trim())
    )
  return written(draft) === written(newDraft())
}

/** Whether the short form above the table has a field for everything that is written. */
export const fitsQuickForm = ({
  outcomes,
  details,
  note,
  bet,
  madeOn,
}: Pick<NewDraft, 'outcomes' | 'details' | 'note' | 'bet' | 'madeOn'>): boolean =>
  !details &&
  !note &&
  madeOn === undefined &&
  !bet?.isOfOthers &&
  outcomes.map(o => o.label).join() === [t('Yes'), t('No')].join()

/** A result of "How sure are you?" as it is handed over to a wager: the first person is the user. */
export function draftOfResult({ claim, details, participants, outcomes, predictions }: Wager) {
  const own = predictions
    .filter(p => p.participantId === participants[0]?.id && p.touched)
    .map(p => ({ ...p, participantId: ME }))
  const draft: NewDraft = {
    ...newDraft(),
    text: claim,
    details,
    outcomes,
    numbers: numbersFor(outcomes, own),
  }
  return draft
}

/**
 * What a claim that is over has for the next time: no day and no numbers, as these are new. From one of somebody else
 * comes nothing but the text.
 */
export function draftOfAgain(claim: Claim): NewDraft {
  const outcomes = asOutcomes(claim)
  const draft: NewDraft = {
    ...newDraft(),
    text: claim.text,
    details: claim.details,
    outcomes,
    numbers: numbersFor(outcomes, []),
  }
  if (!claim.takesPart) return { ...draft, isOfGroup: true }
  if (claim.stakes === null) return draft
  const isAsked = ({ id }: { id: number }) => claim.askAgain?.includes(id) ?? false
  const others = claim.participants.filter(p => p.kind === 'guest' || p.kind === 'account')
  const asked = others.filter(isAsked)
  return {
    ...draft,
    again: { missing: others.filter(p => !isAsked(p)).map(fullName) },
    bet: {
      ...newBet(asked.map(p => (p.username ? account(p.username, p.name) : guest(p.name!)))),
      stakes: claim.stakes,
    },
  }
}

export const lastEntryOf = (claim: Claim, participant: number): Entry | undefined =>
  claim.entries.filter(e => e.participant === participant).pop()

const COLORS = ['#257de0', '#f47230', '#00b894']

/** A person on the page: always the same color and shape, by the order in which they came. */
export interface Person {
  id: number
  /** "You" for the user */
  name: string
  isYou: boolean
  color: string
  /** See `Mark`: nobody should need to tell the colors apart */
  shape: number
}

/** Instead of the name of somebody who has deleted the account */
export const DELETED = 'Deleted account'

/** Several people can have the same name, but not the same username. */
export const fullName = ({ name, username }: { name: string | null; username: string | null }) =>
  username && name !== username ? `${name} (${username})` : (name ?? t(DELETED))

export const peopleOf = (claim: Claim): Person[] =>
  claim.participants.map((p, i) => ({
    id: p.id,
    name:
      p.kind === 'you'
        ? t('You')
        : claim.participants.some(other => other !== p && other.name === p.name)
          ? fullName(p)
          : (p.name ?? t(DELETED)),
    isYou: p.kind === 'you',
    color: COLORS[i % COLORS.length],
    shape: i,
  }))

/** The last own numbers, to start from. */
export function lastNumbers(claim: Claim): Prediction[] {
  const last = ownEntry(claim)
  return last
    ? claim.outcomes.map((o, i) => ownNumber(String(o.id), last.probabilities[i]))
    : numbersFor(asOutcomes(claim), [])
}

export function ownEntry(claim: Claim): Entry | undefined {
  const me = claim.participants.find(p => p.kind === 'you')
  return me && lastEntryOf(claim, me.id)
}

export const asOutcomes = (claim: Claim): Outcome[] =>
  claim.outcomes.map(o => ({ id: String(o.id), label: o.label, touched: true }))

export function draftOf(claim: Claim): ClaimDraft {
  return {
    text: claim.text,
    details: claim.details,
    expectedOn: claim.expectedOn ?? '',
    outcomes: asOutcomes(claim),
    numbers: lastNumbers(claim),
    note: ownEntry(claim)?.note ?? '',
  }
}

/** What an edit is about. New numbers do not make it out of date: see `upToDate`. */
export const basisOfEdit = ({ text, details, expectedOn, outcomes }: ClaimDraft) => ({
  text,
  details,
  expectedOn,
  outcomes,
})

/** An edit, after the user may have updated the numbers elsewhere. */
export function upToDate(claim: Claim, draft: ClaimDraft): ClaimDraft {
  const outcomes = claim.may.changeOutcomes
    ? draft.outcomes
    : asOutcomes(claim).map(o => draft.outcomes.find(d => d.id === o.id) ?? o)
  const next = { ...draft, outcomes }
  if (hasOtherOutcomes(claim, next)) return next
  const { numbers, note } = draftOf(claim)
  return { ...next, numbers, note }
}

/** Numbers and note as the server wants them. */
export const toEntry = ({ numbers, note }: Pick<ClaimDraft, 'numbers' | 'note'>) => ({
  probabilities: toHundredths(numbers),
  note: note.trim(),
})

const toText = (draft: ClaimDraft) => ({
  text: draft.text.trim(),
  details: draft.details.trim(),
  expectedOn: draft.expectedOn || null,
})

/** Whether a claim says the same as the draft. If not, it comes from an earlier try. */
export const isSavedAs = (claim: Claim, { madeOn, ...draft }: NewDraft) =>
  JSON.stringify(toNewClaim({ ...draftOf(claim), key: draft.key })) ===
    JSON.stringify(toNewClaim(draft)) && isFrom(ownEntry(claim), whenMade(madeOn).madeAt)

/** Whether numbers have the day that the user has given, or none if there is none. They can still have waited. */
export const isFrom = (entry: Entry | undefined, madeAt: number | undefined) =>
  madeAt === undefined ? !entry?.madeAt || !isWholeDay(entry.madeAt) : entry?.madeAt === madeAt

export const toNewClaim = (draft: NewDraft) => ({
  key: draft.key,
  ...toText(draft),
  outcomes: draft.outcomes.map(o => o.label.trim()),
  ...toEntry(draft),
  ...whenMade(draft.madeOn),
})

/** Whether outcomes were added or removed, which needs new numbers. */
export function hasOtherOutcomes(claim: Claim, draft: ClaimDraft): boolean {
  const ids = draft.outcomes.map(o => o.id).join()
  return ids !== claim.outcomes.map(o => o.id).join()
}

export function toChange(claim: Claim, draft: ClaimDraft) {
  const known = new Map(claim.outcomes.map(o => [String(o.id), o.id]))
  const text = draft.text.trim()
  return {
    ...toText(draft),
    // Spaces around it stay unless something else changes: the text decides who gets the rest of a payout
    text: text === claim.text.trim() ? claim.text : text,
    outcomes: draft.outcomes.map(o => ({ id: known.get(o.id), label: o.label.trim() })),
    ...(hasOtherOutcomes(claim, draft) && { entry: toEntry(draft) }),
  }
}
