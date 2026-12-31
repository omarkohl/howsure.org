import { useId, type ReactNode } from 'react'
import { amountInWords, guestsOf } from './bets'
import { Name, Numbers } from './claimParts'
import { formatTime, peopleOf, type Claim } from './claims'
import { BY_EMAIL } from './byEmail'
import InviteLink from './InviteLink'
import { t, listOf } from '../i18n'
import GuestLink from './table/GuestLink'
import { useKnown } from './table/useKnown'
import { CARD, NOTE } from './looks'
import { missingOf, roomIn, type RoundAction } from './roundActions'
import { whenItStarts } from './startRule'
import { Button } from '../ui'

type Round = NonNullable<Claim['waiting']>

/** Who has answered. Of the others, the server says no more than that, so nobody can adapt to them. */
export default function WaitingRound({
  claim,
  isCopy,
  hasUnsent,
  withLink,
  onInvite,
  onAnswerFor,
  onAction,
}: {
  claim: Claim
  /** Without a connection nothing can be decided here, and there are no links */
  isCopy: boolean
  /** The user has changed their numbers, but the server does not have them: it would start with the old ones */
  hasUnsent: boolean
  /** Guests whose link is on the page already */
  withLink: string[]
  onInvite: () => void
  /** The user types the numbers of somebody who was invited */
  onAnswerFor: (invitation: Round['invitations'][number]) => void
  onAction: (action: RoundAction) => void
}) {
  const titleId = useId()
  const { may } = claim
  const { people, invitations } = claim.waiting!
  const missing = missingOf(claim)
  const open = invitations.filter(i => i.state === 'waiting')
  const room = roomIn(claim)
  const { known } = useKnown()
  const cardOf = (invitation: Round['invitations'][number]) => (
    <li key={invitation.id} className={CARD}>
      <p className="text-sm wrap-anywhere text-gray-900">{invitation.name}</p>
      <Invited
        invitation={invitation}
        hasAccount={known.some(friend => friend.username === invitation.label)}
        isInviter={may.manageRound || (isCopy && invitation.expiresAt !== null)}
        canAct={may.manageRound}
        canWithdraw={!hasUnsent}
        hasRoom={room > 0}
        onAnswerFor={onAnswerFor}
        onAction={onAction}
      />
    </li>
  )
  return (
    <section aria-labelledby={titleId} className="space-y-3">
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {missing.length > 0
          ? t('Waiting for {names}', { names: listOf(missing) })
          : t('Nobody is missing')}
      </h2>
      <p className="text-sm text-gray-700">
        {t('All numbers stay hidden until everybody is ready.')}
      </p>
      <details className="text-sm text-gray-700">
        <summary className="min-h-8 cursor-pointer content-center text-blue-700">
          {t('When does it start?')}
        </summary>
        <div className="space-y-2">
          <p>
            {t('Nobody sees the numbers, amounts and notes of the others before the start.')}{' '}
            {whenItStarts()}
          </p>
          <p>
            {t(
              'You can change your own numbers until then. New private numbers are possible again after the start, so that nobody takes them for the answer.'
            )}
          </p>
        </div>
      </details>
      {may.manageRound && hasUnsent && (
        <p className="text-sm text-gray-900">
          {t(
            'Your last numbers are not sent yet. Until they are, you cannot start the wager or withdraw an invitation, as it would start with the old ones.'
          )}
        </p>
      )}
      {may.manageRound && open.length > 0 && (
        <p className="text-sm text-gray-700">
          {t(
            'Whoever has an account sees the invitation in the app, so you need not send a link. For everybody else, there is one: it is for one person and works once. With it, they also take over your wagers with a guest of the same name.'
          )}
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
                {may.addGuests &&
                  !isCopy &&
                  !withLink.includes(person.name) &&
                  guestsOf(claim).some(g => g.id === person.id) && (
                    <GuestLink name={person.name} isShort />
                  )}
              </li>
            )
          )
        })}
        {invitations.filter(i => i.state !== 'waiting').map(cardOf)}
      </ul>
      <div className="flex flex-wrap gap-3">
        {may.manageRound && room > 0 && (
          <Button onClick={onInvite}>{t('Invite someone else')}</Button>
        )}
        {may.manageRound && (
          <Button onClick={() => onAction({ kind: 'withdraw' })}>{t('Withdraw the wager')}</Button>
        )}
        {may.leaveRound && (
          <Button onClick={() => onAction({ kind: 'leave' })}>
            {t('Do not take part any more')}
          </Button>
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
  if (!entry || answer.maxBet === null) {
    return <p className="text-sm text-gray-900">{t('Ready, numbers hidden')}</p>
  }
  const { color, isYou } = peopleOf(claim).find(p => p.id === participant)!
  return (
    <>
      <Numbers claim={claim} probabilities={entry.probabilities} color={color} />
      <p className="text-sm text-gray-700">
        {t('Bets up to {amount}', { amount: amountInWords(answer.maxBet, claim.stakes!) })}
      </p>
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <p className="mt-1 text-sm text-gray-700">
        {isYou
          ? t('Ready. Only you see this.')
          : t('Ready. Only you see this, as you have typed it.')}
      </p>
    </>
  )
}

/** A link that nobody needs is only a shortcut, for a chat for example. */
function MaybeFolded({ isFolded, children }: { isFolded: boolean; children: ReactNode }) {
  if (!isFolded) return children
  return (
    <details>
      <summary className="min-h-8 cursor-pointer content-center text-blue-700">
        {t('Send a link as well')}
      </summary>
      <div className="space-y-2">{children}</div>
    </details>
  )
}

function Invited({
  invitation,
  hasAccount,
  isInviter,
  canAct,
  canWithdraw,
  hasRoom,
  onAnswerFor,
  onAction,
}: {
  invitation: Round['invitations'][number]
  /** The user knows that: the server does not say it */
  hasAccount: boolean
  isInviter: boolean
  canAct: boolean
  canWithdraw: boolean
  hasRoom: boolean
  onAnswerFor: (invitation: Round['invitations'][number]) => void
  onAction: (action: RoundAction) => void
}) {
  const { name, label, byUsername, state, token, expiresAt } = invitation
  const isOpen = state === 'waiting'
  return (
    <div className="space-y-2 text-sm text-gray-700">
      <p className="text-gray-900">{isOpen ? t('No numbers yet') : t('Not taking part')}</p>
      {hasAccount && isOpen && <p>{t('{name} sees the invitation in the app.', { name })}</p>}
      {isInviter && isOpen && token && (
        <MaybeFolded isFolded={hasAccount}>
          <InviteLink label={name} token={token} />
          <p>{t('The link works until {time}.', { time: formatTime(expiresAt!) })}</p>
        </MaybeFolded>
      )}
      {isInviter && isOpen && !token && <p>{t('You see the link when there is a connection.')}</p>}
      {canAct && (
        <div className="flex flex-wrap gap-x-6">
          {!byUsername && label !== BY_EMAIL && (isOpen || hasRoom) && canWithdraw && (
            <Button
              look="quiet"
              name={t('Enter their numbers myself: {label}', { label: name })}
              onClick={() => onAnswerFor(invitation)}
            >
              {t('Enter their numbers myself')}
            </Button>
          )}
          {(isOpen || hasRoom) && (
            <Button
              look="quiet"
              name={t('New invitation link for {label}', { label: name })}
              onClick={() => onAction({ kind: 'renew', invitation })}
            >
              {t('New invitation link')}
            </Button>
          )}
          {isOpen && canWithdraw && (
            <Button
              look="quiet"
              name={t('Withdraw the invitation of {label}', { label: name })}
              onClick={() => onAction({ kind: 'uninvite', invitation })}
            >
              {t('Withdraw')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
