import { useId } from 'react'
import { inTimes, type Claim } from './claims'
import { inMembers } from './groups'
import { CARD } from './looks'
import OwnAnswer from './OwnAnswer'
import { whatIsProposed, type ProposalToShare, type VoteAction } from './proposals'
import { silenceOf, whenItEnds } from './silence'
import Voters from './Voters'
import WhatTheGroupSees from './WhatTheGroupSees'

/** Somebody wants a group to see the wager, or not to see it any more. */
export default function ShareProposal({
  claim,
  proposal,
  canAct,
  onAsk,
}: {
  claim: Claim
  proposal: ProposalToShare
  /** Without a connection nobody can vote */
  canAct: boolean
  onAsk: (action: VoteAction) => void
}) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId} className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {whatIsProposed(claim, proposal)}
      </h2>
      <WhatIsShared share={proposal.share} />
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

/** The group, and what a yes of all means. Also for the question before the own yes */
export function WhatIsShared({ share }: { share: ProposalToShare['share'] }) {
  const { name, members, member, withdraw } = share
  return (
    <div className="space-y-2 text-sm wrap-anywhere text-gray-700">
      <p>
        {name} has {inMembers(members)}. {member ? 'You are in it.' : 'You are not in it.'}
      </p>
      {withdraw ? (
        <p>
          If all agree, the group does not see the wager any more. It also stops seeing the numbers
          that people in this wager share with it themselves, and sees that each of them has
          withdrawn a prediction.
        </p>
      ) : (
        <>
          <p>If all agree, the group sees:</p>
          <WhatTheGroupSees />
        </>
      )}
    </div>
  )
}
