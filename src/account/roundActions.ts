import { ApiError, call, type ErrorCode } from './api'
import { peopleOf, type Claim } from './claims'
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
  'conflict',
  'invitation_over',
  'proposal_over',
  'result_proposed',
  'round_over',
  'too_few',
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

/** `claim` is what the user has seen. Returns how it is now, or null for somebody who has left. */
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

/** Who takes part, for the forms: what the user decides there depends on it. */
export function statesInWords(claim: Claim): string {
  const { people, invitations } = claim.waiting!
  return [
    ...peopleOf(claim)
      .filter(p => people.some(({ participant }) => participant === p.id))
      .map(p => (p.isYou ? 'you' : `${p.name} (ready)`)),
    ...invitations.filter(i => i.state === 'waiting').map(i => `${i.label} (no numbers yet)`),
  ].join(', ')
}

/** What becomes of the round without one of those that it waits for */
export function withoutOne(claim: Claim): 'waits' | 'starts' | 'ends' {
  if (missingOf(claim).length > 1) return 'waits'
  return claim.waiting!.people.length > 1 ? 'starts' : 'ends'
}

/** The labels of those for whom the round waits */
export const missingOf = ({ waiting }: Claim) =>
  waiting!.invitations.filter(i => i.state === 'waiting').map(i => i.label)

/** "Bob, Chau and Devi" */
export const listed = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
