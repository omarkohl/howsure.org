import { useId } from 'react'
import { amountInWords } from './bets'
import { Name, Numbers } from './claimParts'
import { formatTime, peopleOf, type Claim } from './claims'
import InviteLink from './InviteLink'
import { CARD, NOTE } from './looks'
import {
  hasAnswered,
  leaveName,
  listed,
  missingOf,
  roomIn,
  roundName,
  type RoundAction,
} from './roundActions'
import { proposalOf } from './proposals'
import { whenItStarts } from './startRule'
import { Button } from '../ui'

type Round = NonNullable<Claim['waiting']>

/** Who has answered. Of the others, the server says no more than that, so nobody can adapt to them. */
export default function WaitingRound({
  claim,
  isCopy,
  hasUnsent,
  onInvite,
  onAction,
}: {
  claim: Claim
  /** Without a connection nothing can be decided here, and there are no links */
  isCopy: boolean
  /** The user has changed their numbers, but the server does not have them: it would start with the old ones */
  hasUnsent: boolean
  onInvite: () => void
  onAction: (action: RoundAction) => void
}) {
  const titleId = useId()
  const { may } = claim
  const { number, people, invitations, startsAfter } = claim.waiting!
  const isFrozen = proposalOf(claim) !== undefined
  const proposer = peopleOf(claim).find(p => p.id === claim.waiting!.proposer)
  const missing = missingOf(claim)
  const open = invitations.filter(i => i.state === 'waiting')
  const room = roomIn(claim)
  const isAsked = missingOf(claim).includes('you')
  const cardOf = (invitation: Round['invitations'][number]) => (
    <li key={invitation.id} className={CARD}>
      <p className="text-sm wrap-anywhere text-gray-900">{invitation.label}</p>
      <Invited
        invitation={invitation}
        isInviter={may.manageRound || (isCopy && invitation.expiresAt !== null)}
        canAct={may.manageRound}
        canWithdraw={!hasUnsent}
        hasRoom={room > 0}
        canRenew={!isFrozen}
        onAction={onAction}
      />
    </li>
  )
  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {missing.length > 0 ? `Waiting for ${listed(missing)}` : 'Nobody is missing'}
      </h2>
      {number > 1 && claim.rounds.length > 0 && (
        <p className="text-sm wrap-anywhere text-gray-900">
          {proposer?.isYou
            ? 'You have'
            : `${proposer?.name ?? 'Somebody with a deleted account'} has`}{' '}
          proposed round {number}. It adds to the earlier ones, which stay as they are.
          {isAsked &&
            !isFrozen &&
            ' If you do not want to take part, you can still change your mind until it starts.'}
        </p>
      )}
      <p className="text-sm text-gray-700">
        Nobody sees the numbers, amounts and notes of the others before the start.{' '}
        {whenItStarts(number, open.length > 0)}
      </p>
      {number > 1 && claim.rounds.length === 0 && (
        <p className="text-sm text-gray-700">
          {number === 2 ? 'There was a round before' : `There were ${number - 1} rounds before`}{' '}
          this one. You see {number === 2 ? 'it' : 'them'} after the start.
        </p>
      )}
      {isFrozen && (
        <p className="text-sm text-gray-900">
          A result is proposed. Until that is decided, nobody can answer or join, and the links do
          not get older. If all agree to the result, this round ends.
        </p>
      )}
      {startsAfter !== null && (
        <p className="text-sm text-gray-900">
          A result was proposed and withdrawn. So that everybody can change their numbers, this
          round does not start before {formatTime(startsAfter)}.
        </p>
      )}
      {number > 1 && !may.manageRound && !isFrozen && (
        <p className="text-sm text-gray-700">
          If it still waits 7 days after it was proposed, or after the last invitation, everybody in
          an earlier round can withdraw it.
        </p>
      )}
      {hasAnswered(claim) && !isFrozen && (
        <p className="text-sm text-gray-700">
          You can change your own numbers until then. New private numbers are possible again after
          the start, so that nobody takes them for the answer.
        </p>
      )}
      {may.manageRound && hasUnsent && (
        <p className="text-sm text-gray-900">
          Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw
          an invitation, as it would start with the old ones.
        </p>
      )}
      {may.manageRound && open.length > 0 && (
        <p className="text-sm text-gray-700">
          Whom you have invited by username or email address: if they have an account they will see
          it. Otherwise send them their link. Each one is for one person and works once.
        </p>
      )}
      <ul className="space-y-3">
        {/* First those for whom the round waits, with their links */}
        {open.map(cardOf)}
        {peopleOf(claim).map(person => {
          const answer = people.find(p => p.participant === person.id)
          return (
            answer && (
              <li key={person.id} className={CARD}>
                <p className="text-sm text-gray-700">
                  <Name person={person} />
                </p>
                <Answer claim={claim} participant={person.id} answer={answer} />
              </li>
            )
          )
        })}
        {invitations.filter(i => i.state !== 'waiting').map(cardOf)}
      </ul>
      <div className="flex flex-wrap gap-3">
        {may.manageRound && room > 0 && !isFrozen && (
          <Button onClick={onInvite}>Invite someone else</Button>
        )}
        {may.withdrawRound && (
          <Button onClick={() => onAction({ kind: 'withdraw' })}>
            Withdraw the {roundName(claim)}
          </Button>
        )}
        {may.leaveRound && (
          <Button onClick={() => onAction({ kind: 'leave' })}>{leaveName(claim)}</Button>
        )}
      </div>
    </section>
  )
}

function Answer({
  claim,
  participant,
  answer,
}: {
  claim: Claim
  participant: number
  answer: Round['people'][number]
}) {
  const entry = claim.entries.find(
    e => e.round === claim.waiting!.number && e.participant === participant
  )
  if (answer.state !== 'ready') {
    return (
      <p className="text-sm text-gray-900">
        {answer.state === 'waiting' ? 'No numbers yet' : 'Not taking part'}
      </p>
    )
  }
  if (!entry || answer.maxBet === null) {
    return <p className="text-sm text-gray-900">Ready, numbers hidden</p>
  }
  const { color, isYou } = peopleOf(claim).find(p => p.id === participant)!
  return (
    <>
      <Numbers claim={claim} probabilities={entry.probabilities} color={color} />
      <p className="text-sm text-gray-700">
        Bets up to {amountInWords(answer.maxBet, claim.stakes!)}
      </p>
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <p className="mt-1 text-sm text-gray-700">
        {isYou ? 'Ready. Only you see this.' : 'Ready. Only you see this, as you have typed it.'}
      </p>
    </>
  )
}

function Invited({
  invitation,
  isInviter,
  canAct,
  canWithdraw,
  hasRoom,
  canRenew,
  onAction,
}: {
  invitation: Round['invitations'][number]
  isInviter: boolean
  canAct: boolean
  canWithdraw: boolean
  hasRoom: boolean
  canRenew: boolean
  onAction: (action: RoundAction) => void
}) {
  const { label, state, token, expiresAt } = invitation
  const isOpen = state === 'waiting'
  return (
    <div className="space-y-2 text-sm text-gray-700">
      <p className="text-gray-900">{isOpen ? 'No numbers yet' : 'Not taking part'}</p>
      {isInviter && isOpen && token && (
        <>
          <InviteLink label={label} token={token} />
          <p>The link works until {formatTime(expiresAt!)}.</p>
        </>
      )}
      {isInviter && isOpen && !token && <p>You see the link when there is a connection.</p>}
      {canAct && (
        <div className="flex flex-wrap gap-x-6">
          {canRenew && (isOpen || hasRoom) && (
            <Button
              look="quiet"
              name={`New link for ${label}`}
              onClick={() => onAction({ kind: 'renew', invitation })}
            >
              New link
            </Button>
          )}
          {isOpen && canWithdraw && (
            <Button
              look="quiet"
              name={`Withdraw the invitation of ${label}`}
              onClick={() => onAction({ kind: 'uninvite', invitation })}
            >
              Withdraw
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
