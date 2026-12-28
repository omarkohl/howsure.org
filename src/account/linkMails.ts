import { listOf, t } from '../i18n'
import { ApiError, call } from './api'
import { cleanName } from './bets'
import type { Claim, GuestBet } from './claims'
import { asUser } from './session'
import { isGuest, type Friend } from './table/people'

/** Whom the user has just typed numbers for, in the history entry of the claim page */
export interface NewGuest {
  name: string
  /** Where the link was sent */
  email?: string
  /** Why it was not */
  problem?: string
}
/** What came of the links for those who were just added, in the history entry too */
export interface Told {
  newGuests: NewGuest[]
  /** Addresses of invited people to which a link went */
  mailedTo: string[]
  /** Why mails to invited people were not sent */
  mailProblems: string[]
}

export const guestLink = (name: string, fresh = false) =>
  asUser(call('post', '/guests/link', { body: { name, fresh } }))

export const mailLink = (token: string, email: string) =>
  asUser(call('post', '/links/mail', { body: { token, email } }))

/** The wager is saved already, so a mail that fails is only something to tell. */
async function mailGuests(guests: { name: string; email?: string }[]): Promise<NewGuest[]> {
  const told: NewGuest[] = []
  for (const guest of guests) {
    const name = cleanName(guest.name)
    const email = guest.email?.trim()
    if (!email) {
      told.push({ name })
      continue
    }
    try {
      await mailLink((await guestLink(name)).token, email)
      told.push({ name, email })
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      told.push({ name, email, problem: error.message })
    }
  }
  return told
}

/** As the server calls whoever is invited with an address, which it does not keep */
export const BY_EMAIL = 'Invited by email'

/** Sends the links of those who were just invited: among those with the same label, the latest ones in the same order. */
async function mailInvited(
  claim: Claim,
  people: { label: string; email: string }[]
): Promise<Pick<Told, 'mailedTo' | 'mailProblems'>> {
  const waiting = (claim.waiting?.invitations ?? [])
    .filter(i => i.state === 'waiting' && i.token)
    .sort((a, b) => a.id - b.id)
  const mailedTo: string[] = []
  const mailProblems: string[] = []
  for (const [i, { label, email }] of people.entries()) {
    const after = people.slice(i + 1).filter(p => p.label === label).length
    const same = waiting.filter(w => w.label === label)
    const token = same[same.length - 1 - after]?.token
    if (!token) continue
    try {
      await mailLink(token, email)
      mailedTo.push(email)
    } catch (error) {
      if (!(error instanceof ApiError)) throw error
      mailProblems.push(error.message)
    }
  }
  return { mailedTo, mailProblems }
}

/**
 * Sends the links of a wager that is saved, whatever comes of it. Of the guests, those count who are new or have an
 * address: for the others, there was a link before.
 */
export async function tellPeople(
  claim: Claim,
  people: Friend[],
  known: Friend[],
  guestBets: Record<string, GuestBet>
): Promise<Told> {
  const guests = people
    .filter(isGuest)
    .map(({ key, name }) => ({ key, name, email: guestBets[key]?.email }))
    .filter(({ key, email }) => email?.trim() || !known.some(k => k.key === key))
  const invited = people.flatMap(({ invite, name, email }) =>
    invite === 'email'
      ? [{ label: BY_EMAIL, email: name }]
      : invite && email
        ? [{ label: cleanName(name), email }]
        : []
  )
  return { newGuests: await mailGuests(guests), ...(await mailInvited(claim, invited)) }
}

/** What the page of the claim says about the mails. Empty: nothing */
export const mailsInWords = ({ mailedTo = [], mailProblems = [] }: Partial<Told>): string =>
  [
    mailedTo.length > 0 && t('A link is on its way to {emails}.', { emails: listOf(mailedTo) }),
    ...mailProblems,
  ]
    .filter(Boolean)
    .join(' ')
