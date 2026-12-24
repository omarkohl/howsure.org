import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDay, resultInWords, type Claim } from './claims'
import { isLastVote, whoProposes, type Proposal, type VoteAction } from './proposals'
import WhatFollows from './WhatFollows'

/** On the proposal as the user has seen it, even if the page has another one by now. */
export interface AskedVote {
  claim: Claim
  proposal: Proposal
  action: VoteAction
}

/** Nobody agrees without what it is about in front of them, and what follows. */
export default function VoteDialog({
  asked,
  onClose,
  onConfirm,
}: {
  asked: AskedVote | null
  onClose: () => void
  onConfirm: (asked: AskedVote) => void
}) {
  // Its text stays while it fades out
  const [last, setLast] = useState(asked)
  if (asked && asked !== last) setLast(asked)
  const texts = last && textsOf(last)
  return (
    <ConfirmDialog
      isOpen={asked !== null}
      onClose={onClose}
      onConfirm={() => asked && onConfirm(asked)}
      title={texts?.title ?? ''}
      message={texts?.message ?? ''}
      confirmLabel={texts?.confirm}
      isHarmless={last?.action === 'agree'}
    >
      {last?.action === 'agree' && (
        <div className="space-y-1 text-sm wrap-anywhere text-gray-700">
          <p>Known since {formatDay(last.proposal.result.knownOn)}</p>
          <WhatFollows claim={last.claim} result={last.proposal.result} />
        </div>
      )}
    </ConfirmDialog>
  )
}

function textsOf({ claim, proposal, action }: AskedVote): {
  title: string
  message: string
  confirm: string
} {
  const result = resultInWords(claim.outcomes, proposal.result)
  const present = claim.result ? ' Until then, the present result goes on counting.' : ''
  switch (action) {
    case 'agree':
      return {
        title: `Agree to “${result}”?`,
        message: `${whoProposes(claim, proposal)} this result. ${
          isLastVote(claim, proposal)
            ? 'Nobody else is missing, so it counts at once. After that, it only changes if all agree again.'
            : 'It counts when all have agreed. Until then you can change your answer.'
        }`,
        confirm: 'Agree',
      }
    case 'dispute':
      return {
        title: `You do not agree to “${result}”?`,
        message: `The wager is disputed then, and everybody in it sees that you do not agree. No proposal counts until all agree.${present} You can change your answer, or propose another result.`,
        confirm: 'I do not agree',
      }
    case 'withdraw':
      return {
        title: 'Withdraw the proposal?',
        message:
          'All answers to it are gone. Everybody can propose a result again.' +
          (claim.waiting
            ? ' The round that waits goes on. It does not start in the next two days, so that everybody can change their numbers.'
            : '') +
          (claim.result ? ' The present result stays.' : ''),
        confirm: 'Withdraw',
      }
  }
}
