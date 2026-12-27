import type { Claim } from './claims'
import { isOwn, ownVote, type Proposal, type VoteAction } from './proposals'
import { Button } from '../ui'

/** What the user can still do about a proposal that needs a yes of all, after their own answer */
export default function OwnAnswer({
  claim,
  proposal,
  onAsk,
}: {
  claim: Claim
  proposal: Proposal
  onAsk: (action: VoteAction) => void
}) {
  if (isOwn(claim, proposal)) {
    return (
      <Button look="quiet" onClick={() => onAsk('withdraw')}>
        Withdraw the proposal
      </Button>
    )
  }
  return (
    ownVote(claim, proposal)?.agrees && (
      <Button look="quiet" onClick={() => onAsk('dispute')}>
        I do not agree any more
      </Button>
    )
  )
}
