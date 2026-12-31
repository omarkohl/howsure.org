import ConfirmDialog from '../components/ConfirmDialog'
import { t } from '../i18n'
import { isWager, type Claim } from './claims'
import { groupsSeeWithdrawal } from './sharing'

export default function DeleteDialog({
  claim,
  isOpen,
  onClose,
  onDelete,
}: {
  claim: Claim
  isOpen: boolean
  onClose: () => void
  onDelete: () => void
}) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onDelete}
      title={isWager(claim) ? t('Delete this wager?') : t('Delete this prediction?')}
      message={[
        isWager(claim)
          ? claim.waiting
            ? t(
                'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.'
              )
            : t('The claim, the numbers of everybody and who pays whom will be gone.')
          : claim.copyOf === null
            ? t('The claim and all your numbers and notes for it will be gone.')
            : t('The claim and all your numbers and notes that you entered here will be gone.'),
        // A copy goes on without the claim that it was made of
        claim.logMovedTo !== null
          ? t('Your own numbers and notes stay in the copy that you have made of it.')
          : claim.copyOf !== null &&
            t(
              'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.'
            ),
        groupsSeeWithdrawal(claim),
        t('You cannot undo this.'),
      ]
        .filter(Boolean)
        .join(' ')}
      confirmLabel={t('Delete')}
    />
  )
}
