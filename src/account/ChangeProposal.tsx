import { useId } from 'react'
import { inTimes, type Claim } from './claims'
import { CARD } from './looks'
import { whoProposes, type ProposalToChange, type VoteAction } from './proposals'
import OwnAnswer from './OwnAnswer'
import { silenceOf, whenItEnds } from './silence'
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
      <Voters claim={claim} proposal={proposal}>
        {(voter, isYou) =>
          proposal.endsAt === null && (
            <p className="text-gray-700">{silenceOf(voter.silentUntil, isYou)}</p>
          )
        }
      </Voters>
      <p className="pt-2">{whenItEnds(proposal.endsAt)}</p>
      <p>Proposed: {inTimes(proposal.createdAt, proposal.madeAt)}</p>
      {canAct && <OwnAnswer claim={claim} proposal={proposal} onAsk={onAsk} />}
    </section>
  )
}
