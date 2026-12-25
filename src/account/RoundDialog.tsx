import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { groupsSee, namesSee, youSeeIt } from './sharing'
import {
  inRound,
  leaveName,
  listed,
  missingOf,
  roundName,
  textOf,
  withoutMeInWords,
  withoutOne,
  type RoundAction,
} from './roundActions'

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

function textsOf({ claim, action }: AskedAction): {
  title: string
  message: string
  confirm: string
} {
  const round = roundName(claim)
  const isLater = claim.waiting!.number > 1
  const see = groupsSee(claim)
  const ofWager = claim.groups
  switch (action.kind) {
    case 'start':
      return {
        title: `Start without ${listed(missingOf(claim))}?`,
        message: `The ${round} starts with ${listed(inRound(claim, 'ready').map(p => (p.isYou ? 'you' : p.name)))}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.`,
        confirm: 'Start',
      }
    case 'withdraw':
      return {
        title: `Withdraw the ${round}?`,
        message: isLater
          ? `Earlier rounds stay as they are. Everybody who takes part in one keeps their new numbers, as ${see ? 'an' : 'a private'} entry in the log.${see ? ` ${see} yours there.` : ''} Those who have joined for this round leave, and all links stop working.`
          : `It becomes a prediction again, with your numbers in the log: only ${youSeeIt(claim)}. What the others have entered is deleted, and all links stop working.${ofWager.length > 0 ? ` ${namesSee(ofWager)} nothing of the wager any more.` : ''}`,
        confirm: 'Withdraw',
      }
    case 'leave':
      return {
        title: `${leaveName(claim)}?`,
        message:
          claim.rounds.length > 0
            ? `Earlier rounds stay as they are. The others see that you do not take part in this one. ${withoutMeInWords(claim)}`
            : `Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.${see ? ` ${see} that you have withdrawn a prediction.` : ''}`,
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
        message: `The link stops working. ${textOf(claim, withoutOne(claim))}`,
        confirm: 'Withdraw',
      }
  }
}
