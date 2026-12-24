import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { peopleOf, type Claim } from './claims'
import { listed, missingOf, withoutOne, type RoundAction } from './roundActions'

/** An action on the claim as it was when the user began it, even if the page has a newer state by now. */
export interface AskedAction {
  claim: Claim
  action: RoundAction
}

/** Says what an action does to everybody, as none of them can be undone. */
export default function RoundDialog({
  asked,
  onClose,
  onConfirm,
}: {
  asked: AskedAction | null
  onClose: () => void
  onConfirm: (asked: AskedAction) => void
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
    />
  )
}

const WITHOUT_ONE = {
  waits: 'The wager goes on waiting for the others.',
  starts:
    'Nobody else is missing then, so the wager starts at once, and everybody sees all numbers.',
  ends: 'Nobody else is left then, so it becomes a prediction again.',
}

function textsOf({ claim, action }: AskedAction): {
  title: string
  message: string
  confirm: string
} {
  const missing = missingOf(claim)
  const ready = peopleOf(claim).filter(p =>
    claim.waiting!.people.some(({ participant }) => participant === p.id)
  )
  switch (action.kind) {
    case 'start':
      return {
        title: `Start without ${listed(missing)}?`,
        message: `The wager starts with you, ${listed(ready.filter(p => !p.isYou).map(p => p.name))}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.`,
        confirm: 'Start',
      }
    case 'withdraw':
      return {
        title: 'Withdraw the wager?',
        message:
          'It becomes a prediction again that only you see, with your numbers in the log. What the others have entered is deleted, and all links stop working.',
        confirm: 'Withdraw',
      }
    case 'leave':
      return {
        title: 'Do not take part any more?',
        message:
          'Your numbers are deleted, with your amount and your note, and you do not see this wager any more. Whoever has invited you sees that you do not take part.',
        confirm: 'Do not take part',
      }
    case 'renew':
      return {
        title: `New link for ${action.invitation.label}?`,
        message:
          'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.',
        confirm: 'New link',
      }
    case 'uninvite':
      return {
        title: `Withdraw the invitation of ${action.invitation.label}?`,
        message: `The link stops working. ${WITHOUT_ONE[withoutOne(claim)]}`,
        confirm: 'Withdraw',
      }
  }
}
