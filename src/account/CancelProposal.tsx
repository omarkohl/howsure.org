import { useId } from 'react'
import { formatTime, inTimes, type Claim } from './claims'
import { CARD } from './looks'
import {
  nameOfRound,
  ownVote,
  whoProposes,
  type ProposalToCancel,
  type VoteAction,
} from './proposals'
import OwnAnswer from './OwnAnswer'
import Voters from './Voters'
import WhatIsCancelled from './WhatIsCancelled'

/** Somebody wants to cancel a round: what goes with it, and who has agreed. */
export default function CancelProposal({
  claim,
  proposal,
  canAct,
  onAsk,
}: {
  claim: Claim
  proposal: ProposalToCancel
  /** Without a connection nobody can vote */
  canAct: boolean
  onAsk: (action: VoteAction) => void
}) {
  const titleId = useId()
  const own = ownVote(claim, proposal)
  return (
    <section aria-labelledby={titleId} className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {whoProposes(claim, proposal)} to cancel {nameOfRound(claim, proposal.round)}
      </h2>
      <WhatIsCancelled claim={claim} round={claim.rounds.find(r => r.number === proposal.round)!} />
      <Voters claim={claim} proposal={proposal} />
      <p className="pt-2">
        {!own && 'Only those in the round decide. '}All of them have to agree until{' '}
        {formatTime(proposal.endsAt)}. Silence does not count, and one no ends the proposal, as does
        a proposed result.
      </p>
      <p>Proposed: {inTimes(proposal.createdAt, proposal.madeAt)}</p>
      {canAct && <OwnAnswer claim={claim} proposal={proposal} onAsk={onAsk} />}
    </section>
  )
}
