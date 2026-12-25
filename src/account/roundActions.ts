import { ApiError, call, type ErrorCode } from './api'
import { MAX_OTHERS } from './bets'
import { peopleOf, type Claim, type Person } from './claims'
import { proposalOf } from './proposals'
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
  'round_held',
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
        now => now ?? null,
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

/** From then on, the user is not asked to join new rounds. */
export const leave = ({ id, version }: Claim) =>
  asUser(call('post', '/claims/{id}/leave', { path: { id }, body: { version } }))

export const comeBack = ({ id }: Claim) =>
  asUser(call('delete', '/claims/{id}/leave', { path: { id } }))

/** Who takes part, for the forms: what the user decides there depends on it. */
export function statesInWords(claim: Claim): string {
  return [
    ...inRound(claim, 'ready').map(p => (p.isYou ? 'you' : `${p.name} (ready)`)),
    ...inRound(claim, 'waiting').map(p => (p.isYou ? 'you' : `${p.name} (no numbers yet)`)),
    ...claim
      .waiting!.invitations.filter(i => i.state === 'waiting')
      .map(i => `${i.label} (no numbers yet)`),
  ].join(', ')
}

/** How many more people can take part */
export const roomIn = ({ participants, waiting }: Claim) =>
  MAX_OTHERS +
  1 -
  participants.length -
  (waiting?.invitations.filter(i => i.state === 'waiting').length ?? 0)

export type Next = 'waits' | 'starts' | 'ends'

/**
 * Whether the round does not start, even if nobody is missing: a result is proposed, or was until a short time ago.
 * Nobody could change their numbers then.
 */
export const isHeld = (claim: Claim) =>
  proposalOf(claim) !== undefined || claim.waiting!.startsAfter !== null

const next = (claim: Claim, missing: number, ready: number): Next =>
  isHeld(claim) || missing > 0 ? 'waits' : ready > 1 ? 'starts' : 'ends'

/** What becomes of the round without one of those that it waits for */
export const withoutOne = (claim: Claim) =>
  next(claim, missingOf(claim).length - 1, inRound(claim, 'ready').length)

/** What becomes of the round without the user, and the guests if the user speaks for them */
export function withoutMe(claim: Claim): Next {
  const isGuest = (id: number) => claim.participants.find(p => p.id === id)!.kind === 'guest'
  const others = (state: AnswerState) =>
    inRound(claim, state).filter(p => !p.isYou && !(claim.may.addGuests && isGuest(p.id))).length
  const invited = claim.waiting!.invitations.filter(i => i.state === 'waiting').length
  return next(claim, others('waiting') + invited, others('ready'))
}

type AnswerState = Invitation['state']

export const inRound = (claim: Claim, state: AnswerState): Person[] =>
  peopleOf(claim).filter(({ id }) =>
    claim.waiting!.people.some(p => p.participant === id && p.state === state)
  )

/** The names of those for whom the round waits */
export const missingOf = (claim: Claim) => [
  ...inRound(claim, 'waiting').map(p => (p.isYou ? 'you' : p.name)),
  ...claim.waiting!.invitations.filter(i => i.state === 'waiting').map(i => i.label),
]

/** "Bob, Chau and Devi" */
export const listed = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`

export const hasAnswered = (claim: Claim) => inRound(claim, 'ready').some(p => p.isYou)

export const answerName = (claim: Claim) =>
  hasAnswered(claim) ? 'Change my numbers' : 'Take part in this round'

export const leaveName = (claim: Claim) =>
  hasAnswered(claim) ? 'Do not take part any more' : 'Do not take part'

/** Whether the user has left the wager */
export const hasLeft = (claim: Claim) =>
  claim.participants.some(p => p.kind === 'you' && p.leftAt !== null)

/** The first round is the wager itself. */
export const roundName = ({ waiting }: Claim) => (waiting!.number > 1 ? 'round' : 'wager')

/** What becomes of the round without somebody */
export const textOf = (claim: Claim, next: Next) =>
  ({
    waits: `The ${roundName(claim)} goes on waiting${isHeld(claim) ? '' : ' for the others'}.`,
    starts: `Nobody else is missing then, so the ${roundName(claim)} starts at once, and everybody who takes part sees all numbers.`,
    ends:
      claim.waiting!.number > 1
        ? 'Too few people are left then, so the round ends. Earlier rounds stay as they are.'
        : 'Nobody else is left then, so it becomes a prediction again.',
  })[next]

/** What becomes of the round without the user */
export const withoutMeInWords = (claim: Claim) =>
  withoutGuests(claim) + textOf(claim, withoutMe(claim))

/** Nobody else can speak for the guests of whoever does not take part. */
function withoutGuests(claim: Claim): string {
  const names = peopleOf(claim)
    .filter(({ id }) => claim.participants.find(p => p.id === id)!.kind === 'guest')
    .filter(({ id }) => claim.waiting!.people.some(p => p.participant === id))
    .map(p => p.name)
  // Only the owner has any, and only the owner sees their amounts
  const areOwn = claim.waiting!.people.some(
    p =>
      p.maxBet !== null &&
      claim.participants.find(({ id }) => id === p.participant)!.kind === 'guest'
  )
  if (!areOwn) return ''
  return `The numbers that you have entered for ${listed(names)} are deleted, as nobody else can speak for them. `
}

/** For somebody who could leave at another time */
export function whyNotLeave(claim: Claim): string {
  return claim.may.manageRound
    ? 'If you want to leave this wager, first start the round that waits, or withdraw it.'
    : 'If you want to leave this wager, first wait for the proposed result: until then, nobody can change who takes part in the round.'
}

/** The names of the others who have left */
export const whoHasLeft = (claim: Claim) =>
  listed(
    peopleOf(claim)
      .filter(({ id, isYou }) => !isYou && claim.participants.find(p => p.id === id)!.leftAt)
      .map(p => p.name)
  )
