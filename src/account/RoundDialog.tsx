import { t, listOf, plural } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { groupsSeeWithdrawal, onlyYouSeeIt } from './sharing'
import { missingOf, readyOf, withoutOneInWords, type RoundAction } from './roundActions'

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
  const ofWager = claim.groups
  switch (action.kind) {
    case 'start':
      return {
        title: t('Start without {names}?', { names: listOf(missingOf(claim)) }),
        message: t(
          'The wager starts with {names}. Everybody sees all numbers then, and nobody can change theirs. Whoever has not answered cannot join any more.',
          { names: listOf(readyOf(claim).map(p => (p.isYou ? t('you') : p.name))) }
        ),
        confirm: t('Start'),
      }
    case 'withdraw':
      return {
        title: t('Withdraw the wager?'),
        message: [
          t('It becomes a prediction again, with your numbers in the log. {who}.', {
            who: onlyYouSeeIt(claim),
          }),
          t('What the others have entered is deleted, and all links stop working.'),
          ofWager.length > 0 &&
            plural(
              ofWager.length,
              '{groups} sees nothing of the wager any more.',
              '{groups} see nothing of the wager any more.',
              { groups: listOf(ofWager.map(g => g.name)) }
            ),
        ]
          .filter(Boolean)
          .join(' '),
        confirm: t('Withdraw'),
      }
    case 'leave':
      return {
        title: t('Do not take part any more?'),
        message: [
          t(
            'Your numbers are deleted, with your amount and your note, and you do not take part in this wager any more. Whoever has invited you sees that you do not take part.'
          ),
          groupsSeeWithdrawal(claim),
        ]
          .filter(Boolean)
          .join(' '),
        confirm: t('Do not take part'),
      }
    case 'renew':
      return {
        title: t('New link for {label}?', { label: action.invitation.label }),
        message: t(
          'It works for 7 days. The old link stops working, so send the new one if you have sent the old one already.'
        ),
        confirm: t('New link'),
      }
    case 'uninvite':
      return {
        title: t('Withdraw the invitation of {label}?', { label: action.invitation.label }),
        message: t('The link stops working. {withoutOneInWords}', {
          withoutOneInWords: withoutOneInWords(claim),
        }),
        confirm: t('Withdraw'),
      }
  }
}
