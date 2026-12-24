import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { peopleOf, type Claim } from './claims'
import {
  inRound,
  leaveName,
  isHeld,
  listed,
  missingOf,
  roundName,
  withoutMe,
  withoutOne,
  type Next,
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

/** What becomes of the round without somebody */
const textOf = (claim: Claim, next: Next) =>
  ({
    waits: `The ${roundName(claim)} goes on waiting${isHeld(claim) ? '' : ' for the others'}.`,
    starts: `Nobody else is missing then, so the ${roundName(claim)} starts at once, and everybody who takes part sees all numbers.`,
    ends:
      claim.waiting!.number > 1
        ? 'Too few people are left then, so the round ends. Earlier rounds stay as they are.'
        : 'Nobody else is left then, so it becomes a prediction again.',
  })[next]

/** Nobody else can speak for the guests of whoever does not take part. */
function withoutGuests(claim: Claim): string {
  const names = peopleOf(claim)
    .filter(({ id }) => claim.participants.find(p => p.id === id)!.kind === 'guest')
    .filter(({ id }) => claim.waiting!.people.some(p => p.participant === id))
    .map(p => p.name)
  // Only the owner has any, and only the owner sees their amounts
  const areOwn = claim.waiting!.people.some(
    p =>
      p.maxBet !== null &&
      claim.participants.find(({ id }) => id === p.participant)!.kind === 'guest'
  )
  if (!areOwn) return ''
  return `The numbers that you have entered for ${listed(names)} are deleted, as nobody else can speak for them. `
}

function textsOf({ claim, action }: AskedAction): {
  title: string
  message: string
  confirm: string
} {
  const round = roundName(claim)
  const isLater = claim.waiting!.number > 1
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
          ? 'Earlier rounds stay as they are. Everybody who takes part in one keeps their new numbers, as a private entry in the log. Those who have joined for this round leave, and all links stop working.'
          : 'It becomes a prediction again that only you see, with your numbers in the log. What the others have entered is deleted, and all links stop working.',
        confirm: 'Withdraw',
      }
    case 'leave':
      return {
        title: `${leaveName(claim)}?`,
        message:
          claim.rounds.length > 0
            ? `Earlier rounds stay as they are. The others see that you do not take part in this one. ${withoutGuests(claim)}${textOf(claim, withoutMe(claim))}`
            : 'Your numbers are deleted, with your amount and your note, and you do not see this wager any more. Whoever has invited you sees that you do not take part.',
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
