import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { hasLeft, inRound, withoutMeInWords } from './roundActions'
import { Button } from '../ui'

/** That the user has left the wager, and the way back */
export function YouHaveLeft({
  claim,
  onComeBack,
}: {
  claim: Claim
  /** Missing without a connection */
  onComeBack?: () => void
}) {
  if (!hasLeft(claim)) return null
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-900">
      <p>You have left this wager, so you are not asked to join new rounds. What you bet counts.</p>
      {onComeBack && <Button onClick={onComeBack}>Come back</Button>}
    </div>
  )
}

export function LeaveButton({ claim, onLeave }: { claim: Claim; onLeave: () => void }) {
  const [asked, setAsked] = useState(false)
  const isInRound = claim.waiting && !inRound(claim, 'out').some(p => p.isYou)
  return (
    <>
      <Button onClick={() => setAsked(true)}>Leave the wager</Button>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={onLeave}
        title="Leave the wager?"
        message={[
          'It goes from your lists to “Left”, and you are not asked to join new rounds. The others see that.',
          isInRound && `You do not take part in the round that waits. ${withoutMeInWords(claim)}`,
          'What you bet in earlier rounds stays valid, so you are still asked whether you agree to a result. You can come back at any time.',
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel="Leave"
      />
    </>
  )
}
