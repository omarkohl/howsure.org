import { useId } from 'react'
import { t } from '../i18n'
import { Button } from '../ui'
import { Name } from './claimParts'
import { formatTime, inTimes, peopleOf, type Claim } from './claims'
import { CARD } from './looks'
import { isDisputed, isOwn, ownVote, questionOf, type Proposal } from './proposals'
import { silenceOf } from './silence'
import WhatIsProposed from './WhatIsProposed'

/** On the page of the whole wager: a question to all, whatever it is about, and who has answered. */
export default function ProposalCard({
  claim,
  proposal,
  onAnswer,
  onWithdraw,
}: {
  claim: Claim
  proposal: Proposal
  /** Opens the question. Undefined if the user cannot answer, for example without a connection */
  onAnswer?: () => void
  onWithdraw?: () => void
}) {
  const titleId = useId()
  const votersId = useId()
  const disputed = isDisputed(proposal)
  const own = ownVote(claim, proposal)
  return (
    <section aria-labelledby={titleId} className={`${CARD} space-y-2 text-sm text-gray-700`}>
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {questionOf(claim, proposal)}
      </h2>
      {disputed && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-gray-900">
          <strong>{t('Disputed.')}</strong> {t('It does not count until all agree.')}
        </p>
      )}
      <WhatIsProposed claim={claim} proposal={proposal} />
      <h3 id={votersId} className="pt-1 font-semibold text-gray-900">
        {t('Who agrees')}
      </h3>
      <ul aria-labelledby={votersId} className="space-y-1">
        {proposal.voters.map(({ participant, agrees, silentUntil }) => {
          const person = peopleOf(claim).find(p => p.id === participant)!
          return (
            <li key={participant} className="text-gray-900">
              <Name person={person} />
              <span className="align-middle">: {inWords(agrees, person.isYou)}</span>
              {agrees === null && !disputed && proposal.endsAt === null && (
                <p className="text-gray-700">{silenceOf(silentUntil, person.isYou)}</p>
              )}
            </li>
          )
        })}
      </ul>
      {proposal.endsAt !== null && (
        <p>
          {t('All have to agree until {time}. Silence does not count.', {
            time: formatTime(proposal.endsAt),
          })}
        </p>
      )}
      {proposal.result && claim.result && (
        <p>{t('Until all agree, the present result goes on counting.')}</p>
      )}
      <p>{t('Proposed: {time}', { time: inTimes(proposal.createdAt, proposal.madeAt) })}</p>
      {isOwn(claim, proposal)
        ? onWithdraw && (
            <Button look="quiet" onClick={onWithdraw}>
              {t('Withdraw the proposal')}
            </Button>
          )
        : own &&
          own.agrees !== null &&
          onAnswer && (
            <Button look="quiet" onClick={onAnswer}>
              {t('Change my answer')}
            </Button>
          )}
    </section>
  )
}

function inWords(agrees: boolean | null, isYou: boolean): string {
  if (agrees === null) return t('no answer yet')
  if (isYou) return agrees ? t('agree') : t('do not agree')
  return agrees ? t('agrees') : t('does not agree')
}
