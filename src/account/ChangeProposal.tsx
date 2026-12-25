import { useId } from 'react'
import { formatTime, inTimes, type Claim } from './claims'
import { CARD } from './looks'
import { whoProposes, type ProposalToChange, type VoteAction } from './proposals'
import OwnAnswer from './OwnAnswer'
import Voters from './Voters'
import WhatChanges from './WhatChanges'

/** Somebody wants another text: both texts, and who has agreed. */
export default function ChangeProposal({
  claim,
  proposal,
  canAct,
  onAsk,
}: {
  claim: Claim
  proposal: ProposalToChange
  /** Without a connection nobody can vote */
  canAct: boolean
  onAsk: (action: VoteAction) => void
}) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {whoProposes(claim, proposal)} to change the text
      </h2>
      <WhatChanges claim={claim} change={proposal.change} />
      <Voters claim={claim} proposal={proposal} />
      <p className="pt-2">
        All of them have to agree until {formatTime(proposal.endsAt)}. Silence does not count, and
        one no ends the proposal, as does a proposed result.
      </p>
      <p>Proposed: {inTimes(proposal.createdAt, proposal.madeAt)}</p>
      {canAct && <OwnAnswer claim={claim} proposal={proposal} onAsk={onAsk} />}
    </section>
  )
}
