import { t } from '../i18n'
import { getAccount, hasAccount } from './account'
import type { NewInvitation } from './bets'
import type { Days } from './calculator'
import { toNewClaim, type Claim } from './claims'
import { today, whenMade } from './days'
import type { Change } from './outbox'

/**
 * What the server would refuse. The browser has to say it before something waits for a connection, as the
 * user may have forgotten about it by then. The server says the rest: see valid.go.
 */
export function problemOf(change: Change): string | null {
  switch (change.kind) {
    case 'new': {
      const body = toNewClaim(change.draft)
      return (
        problemOfText(body) ??
        problemOfLabels(body.outcomes) ??
        problemOfNumbers(body) ??
        problemOfDay(body)
      )
    }
    case 'numbers':
      return problemOfNumbers(change.body) ?? problemOfDay(change.body)
    case 'edit': {
      const { body } = change
      return (
        problemOfText(body) ??
        problemOfLabels(body.outcomes.map(o => o.label)) ??
        (body.entry ? problemOfNumbers(body.entry) : null)
      )
    }
    case 'bet':
      return problemOfBet(change.body) ?? problemOfDay(change.body)
    case 'answer':
      return problemOfRound(change.claim, change.body)
    case 'wager': {
      const { participants } = change.body
      const you = participants.find(p => p.name === null)
      const own = you && { note: '', ...you }
      const guests = participants.flatMap(({ name, ...bet }) =>
        name === null ? [] : { name, ...bet }
      )
      return (
        problemOfText(change.body) ?? problemOfBet({ own, guests }) ?? problemOfDay(change.body)
      )
    }
    case 'result':
      return null
  }
}

/** Of somebody whom the user invites. */
export function problemOfInvitation({ kind, text, name }: NewInvitation): string | null {
  const account = getAccount()
  const typed = text.trim().toLowerCase()
  if (!typed) return t('Say whom you want to invite.')
  switch (kind) {
    case 'username':
      if (hasAccount(account) && typed === account.username) return t('You cannot invite yourself.')
      return /^[a-z0-9_-]{3,20}$/.test(typed)
        ? null
        : t(
            '{typed} is not a username. If you do not know it, use the email address, or add them as a guest.',
            { typed }
          )
    case 'email':
      return isAddress(typed)
        ? problemOfName(name ?? '')
        : t('{typed} is not an email address.', { typed })
    case 'link':
      return problemOfName(text)
  }
}

const isAddress = (typed: string) => /^[^\s@]+@[^\s@]+$/.test(typed)

/** All who take part see the name. */
function problemOfName(name: string): string | null {
  if (!name.trim()) return t('Say what you call this person.')
  if (isAddress(name.trim())) {
    return t('The others would see this address. Say what you call this person.')
  }
  return length(name.trim()) > 50 ? t('A name is longer than 50 characters.') : null
}

/** What the user says and risks themselves. */
export function problemOfOwn(own: {
  maxBet: number
  probabilities: number[]
  note: string
}): string | null {
  if (own.maxBet < 1 || own.maxBet > MOST) {
    return t('The amount must be between 0.01 and 99,999,999.99.')
  }
  return problemOfNumbers(own)
}

const problemOfAll = (people: { probabilities: number[] }[]) =>
  people.map(p => problemOfNumbers({ ...p, note: '' })).find(Boolean) ?? null

/** Of the answer to a round that waits */
export const problemOfRound = (
  claim: Claim,
  round: Omit<Parameters<typeof problemOfBet>[0], 'taken'>
) =>
  problemOfBet({
    ...round,
    taken: claim.participants.flatMap(p => (p.kind === 'you' ? [] : [p.name, p.username])),
  })

function problemOfBet({
  own,
  guests,
  invitations = [],
  taken = [],
}: {
  /** Not there if the user only writes down a bet of others */
  own?: Parameters<typeof problemOfOwn>[0]
  /** Without a name: who takes part already */
  guests: { name?: string; probabilities: number[] }[]
  invitations?: NewInvitation[]
  /** The names of those who take part already */
  taken?: (string | null)[]
}): string | null {
  const names = guests.flatMap(g => (g.name === undefined ? [] : [g.name.toLowerCase()]))
  const nobody =
    names.length === 1 ? t('The other person needs a name.') : t('Each of the others needs a name.')
  if (names.includes('')) return nobody
  const isTaken = (name: string) => taken.some(other => other?.toLowerCase() === name)
  if (names.some((name, i) => names.indexOf(name) < i || isTaken(name))) {
    return t('Two people have the same name. Nobody could tell who has to pay.')
  }
  if (names.some(name => length(name) > 50)) return t('A name is longer than 50 characters.')
  const account = getAccount()
  const username = hasAccount(account) ? account.username.toLowerCase() : ''
  if (names.some(name => name === 'you' || name === username)) {
    return t('Another person cannot have your name.')
  }
  const invited = invitations.map(i => (i.name ?? i.text).toLowerCase())
  const addresses = invitations.flatMap(i => (i.kind === 'email' ? [i.text.toLowerCase()] : []))
  return (
    invitations.map(problemOfInvitation).find(Boolean) ??
    (invited.some((name, i) => names.includes(name) || invited.indexOf(name) < i) ||
    addresses.some((address, i) => addresses.indexOf(address) < i)
      ? t('You have the same person twice.')
      : null) ??
    (own ? problemOfOwn(own) : null) ??
    problemOfAll(guests)
  )
}

const MOST = 99_999_999_99
const length = (text: string) => [...text].length

function problemOfText({ text, details = '' }: { text: string; details?: string }): string | null {
  if (!text.trim()) return t('The claim is empty.')
  if (length(text) > 500) return t('The claim is longer than 500 characters.')
  if (length(details) > 5000) return t('The details are longer than 5000 characters.')
  return null
}

function problemOfLabels(labels: string[]): string | null {
  if (labels.includes('')) return t('An outcome has no name.')
  if (labels.some(label => length(label) > 100)) {
    return t('The name of an outcome is longer than 100 characters.')
  }
  if (new Set(labels).size < labels.length) return t('Two outcomes have the same name.')
  return null
}

/** Of a wager that is saved with its result */
export function problemOfDays({ madeOn, knownOn = today() }: Days): string | null {
  if (!knownOn) return t('Say since which day the result is known.')
  if (knownOn > today()) return t('The day of the result is in the future.')
  return problemOfDay(whenMade(madeOn))
}

/** One can type a day beyond the last one of the calendar. */
function problemOfDay({ madeAt = 0 }: { madeAt?: number }): string | null {
  if (isNaN(madeAt)) return t('Say from which day it is.')
  if (madeAt > Date.now() / 1000) return t('This was made in the future.')
  return madeAt < 0 ? t('This was made before 1970.') : null
}

function problemOfNumbers({ probabilities, note }: { probabilities: number[]; note: string }) {
  if (probabilities.reduce((sum, p) => sum + p, 0) !== 10_000) {
    return t('The numbers must add up to 100%.')
  }
  if (length(note) > 2000) return t('The note is longer than 2000 characters.')
  return null
}
