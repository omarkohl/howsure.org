import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { formatDay, resultInWords, type Claim } from './claims'
import { isLastVote, nameOfRound, whoProposes, type Proposal, type VoteAction } from './proposals'
import { WhatIsShared } from './ShareProposal'
import WhatChanges from './WhatChanges'
import WhatFollows from './WhatFollows'
import WhatIsCancelled from './WhatIsCancelled'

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
  const texts = last && TEXTS[last.proposal.kind](last)
  const { result, change, share } = last?.proposal ?? {}
  const round = last?.claim.rounds.find(r => r.number === last.proposal.round)
  return (
    <ConfirmDialog
      isOpen={asked !== null}
      onClose={onClose}
      onConfirm={() => asked && onConfirm(asked)}
      title={texts?.title ?? ''}
      message={texts?.message ?? ''}
      confirmLabel={texts?.confirm}
      cancelLabel={round ? 'Back' : undefined}
      isHarmless={last?.action === 'agree' && !round}
    >
      {last?.action === 'agree' && round && <WhatIsCancelled claim={last.claim} round={round} />}
      {last?.action === 'agree' && change && <WhatChanges claim={last.claim} change={change} />}
      {last?.action === 'agree' && share && <WhatIsShared share={share} />}
      {last?.action === 'agree' && result && (
        <div className="space-y-1 text-sm wrap-anywhere text-gray-700">
          <p>Known since {formatDay(result.knownOn)}</p>
          <WhatFollows claim={last.claim} result={result} />
        </div>
      )}
    </ConfirmDialog>
  )
}

interface Texts {
  title: string
  message: string
  confirm: string
}

function textsToCancel({ claim, proposal, action }: AskedVote): Texts {
  const round = nameOfRound(claim, proposal.round!)
  switch (action) {
    case 'agree':
      return {
        title: `Agree to cancel ${round}?`,
        message: `${whoProposes(claim, proposal)} it. ${
          isLastVote(claim, proposal)
            ? 'Nobody else is missing, so it is cancelled at once. You cannot undo this.'
            : 'It is cancelled when all in it have agreed. Until then you can change your answer.'
        }`,
        confirm: 'Agree',
      }
    case 'dispute':
      return {
        title: `Keep ${round}?`,
        message: `Your no ends the proposal, and ${round} counts as before.`,
        confirm: 'I do not agree',
      }
    case 'withdraw':
      return {
        title: 'Withdraw the proposal?',
        message: `All answers to it are gone, and ${round} counts as before. Everybody in it can propose the same again.`,
        confirm: 'Withdraw',
      }
  }
}

function textsToChange({ claim, proposal, action }: AskedVote): Texts {
  switch (action) {
    case 'agree':
      return {
        title: 'Agree to the new text?',
        message: `${whoProposes(claim, proposal)} it. ${
          isLastVote(claim, proposal)
            ? 'Nobody else is missing, so the text changes at once. After that, it only changes if all agree again.'
            : 'It changes when all have agreed. Until then you can change your answer.'
        }`,
        confirm: 'Agree',
      }
    case 'dispute':
      return {
        title: 'Keep the present text?',
        message: 'Your no ends the proposal, and the text stays as it is.',
        confirm: 'I do not agree',
      }
    case 'withdraw':
      return {
        title: 'Withdraw the proposal?',
        message:
          'All answers to it are gone, and the text stays as it is. Everybody can propose a change again.',
        confirm: 'Withdraw',
      }
  }
}

function textsOf({ claim, proposal, action }: AskedVote): Texts {
  const result = resultInWords(claim.outcomes, proposal.result!)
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

function textsToShare({ claim, proposal, action }: AskedVote): Texts {
  const { name, withdraw } = proposal.share!
  switch (action) {
    case 'agree':
      return {
        title: withdraw
          ? `Do not show this wager to ${name} any more?`
          : `Show this wager to ${name}?`,
        message: `${whoProposes(claim, proposal)} it. ${
          isLastVote(claim, proposal)
            ? 'Nobody else is missing, so it counts at once. After that, it only changes if all agree again.'
            : 'It counts when all have agreed. Until then you can change your answer.'
        }`,
        confirm: 'Agree',
      }
    case 'dispute':
      return {
        title: withdraw ? `Go on showing it to ${name}?` : `Do not show it to ${name}?`,
        message: `Your no ends the proposal, and nothing changes about who sees the wager.`,
        confirm: 'I do not agree',
      }
    case 'withdraw':
      return {
        title: 'Withdraw the proposal?',
        message:
          'All answers to it are gone, and nothing changes about who sees the wager. It can be proposed again.',
        confirm: 'Withdraw',
      }
  }
}

const TEXTS: Record<Proposal['kind'], (asked: AskedVote) => Texts> = {
  result: textsOf,
  cancel: textsToCancel,
  change: textsToChange,
  share: textsToShare,
}
