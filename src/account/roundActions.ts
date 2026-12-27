import { ApiError, call, type ErrorCode } from './api'
import { MAX_OTHERS } from './bets'
import { peopleOf, type Claim, type Person } from './claims'
import { asUser } from './session'

type Invitation = NonNullable<Claim['waiting']>['invitations'][number]

/** What somebody can decide about a round that waits. None of it waits for a connection. */
export type RoundAction =
  { kind: 'start' | 'withdraw' | 'leave' } | { kind: 'renew' | 'uninvite'; invitation: Invitation }

/** For the page of the claim, in its history entry: the user has just taken an invitation */
export interface Joined {
  /** `earlier`: with the numbers of an earlier try, whose answer was lost. The form has those of now */
  joined?: 'now' | 'earlier'
}

export const HAS_CHANGED = 'The wager has changed in the meantime.'

/** What tells that the user has not seen the present state */
const OUT_OF_DATE: (ErrorCode | 'offline')[] = [
  'cancel_proposed',
  'change_proposed',
  'conflict',
  'has_result',
  'invitation_over',
  'log_moved',
  'payment_over',
  'proposal_over',
  'result_proposed',
  'round_over',
  'round_waits',
  'share_proposed',
  'too_few',
  'wager_not_shared',
]

export const loadClaim = ({ id }: Claim) => asUser(call('get', '/claims/{id}', { path: { id } }))

/** It does not say that nothing was done: the answer to an earlier try can have been lost. */
export const hasChanged = (code: ApiError['code']) =>
  new ApiError(code, `${HAS_CHANGED} This is how it is now: decide again.`)

/**
 * If the claim has changed, shows how it is now. The request is not sent again: what others have done can
 * change what the user wants, for example whether to start without somebody.
 */
export async function orPresentState<T>(
  claim: Claim,
  request: Promise<T>,
  onReload: (claim: Claim) => void
): Promise<T> {
  try {
    return await request
  } catch (error) {
    if (!(error instanceof ApiError && OUT_OF_DATE.includes(error.code))) throw error
    onReload(await loadClaim(claim))
    throw hasChanged(error.code)
  }
}

/** `claim` is what the user has seen. Returns how it is now, or null for somebody who has left the claim. */
export function request(claim: Claim, action: RoundAction): Promise<Claim | null> {
  const { id, version } = claim
  const path = { id, round: claim.waiting!.number }
  switch (action.kind) {
    case 'start':
      return asUser(call('post', '/claims/{id}/rounds/{round}/start', { path, body: { version } }))
    case 'withdraw':
      return asUser(call('delete', '/claims/{id}/rounds/{round}', { path, query: { version } }))
    case 'leave':
      return asUser(
        call('delete', '/claims/{id}/rounds/{round}/answer', { path, query: { version } })
      ).then(
        () => null,
        error => {
          // Perhaps an earlier try whose answer was lost
          if (error instanceof ApiError && error.code === 'not_found') return null
          throw error
        }
      )
    case 'renew':
      return asUser(
        call('post', '/claims/{id}/invitations/{invitation}', {
          path: { id, invitation: action.invitation.id },
          body: { version },
        })
      )
    case 'uninvite':
      return asUser(
        call('delete', '/claims/{id}/invitations/{invitation}', {
          path: { id, invitation: action.invitation.id },
          query: { version, then: withoutOne(claim) },
        })
      )
  }
}

/** It goes from the lists of the user, but the bet stays valid. */
export const leave = ({ id, version }: Claim) =>
  asUser(call('post', '/claims/{id}/leave', { path: { id }, body: { version } }))

export const comeBack = ({ id }: Claim) =>
  asUser(call('delete', '/claims/{id}/leave', { path: { id } }))

/** Who takes part, for the forms: what the user decides there depends on it. */
export function statesInWords(claim: Claim): string {
  return [
    ...readyOf(claim).map(p => (p.isYou ? 'you' : `${p.name} (ready)`)),
    ...missingOf(claim).map(name => `${name} (no numbers yet)`),
  ].join(', ')
}

/** How many more people can take part */
export const roomIn = ({ participants, waiting }: Claim) =>
  MAX_OTHERS +
  1 -
  participants.length -
  (waiting?.invitations.filter(i => i.state === 'waiting').length ?? 0)

/** Those who have answered */
export const readyOf = (claim: Claim): Person[] =>
  peopleOf(claim).filter(({ id }) => claim.waiting!.people.some(p => p.participant === id))

/** The names of those for whom the round waits */
export const missingOf = (claim: Claim) =>
  claim.waiting!.invitations.filter(i => i.state === 'waiting').map(i => i.label)

/** What becomes of the round without one of those that it waits for */
export function withoutOne(claim: Claim): 'waits' | 'starts' | 'ends' {
  if (missingOf(claim).length > 1) return 'waits'
  return readyOf(claim).length > 1 ? 'starts' : 'ends'
}

export const withoutOneInWords = (claim: Claim) =>
  ({
    waits: 'The wager goes on waiting for the others.',
    starts:
      'Nobody else is missing then, so the wager starts at once, and everybody who takes part sees all numbers.',
    ends: 'Nobody else is left then, so it becomes a prediction again.',
  })[withoutOne(claim)]

/** "Bob, Chau and Devi" */
export const listed = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`

/** For the own numbers in a round that waits */
export const ANSWER = 'Change my numbers'

/** Whether the user has left the wager */
export const hasLeft = (claim: Claim) =>
  claim.participants.some(p => p.kind === 'you' && p.leftAt !== null)

/** The names of the others who have left */
export const whoHasLeft = (claim: Claim) =>
  listed(
    peopleOf(claim)
      .filter(({ id, isYou }) => !isYou && claim.participants.find(p => p.id === id)!.leftAt)
      .map(p => p.name)
  )
