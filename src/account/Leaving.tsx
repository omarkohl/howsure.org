import { t } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { hasLeft } from './roundActions'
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
      <p>{t('You have left this wager. What you bet counts.')}</p>
      {onComeBack && <Button onClick={onComeBack}>{t('Come back')}</Button>}
    </div>
  )
}

export function LeaveButton({ onLeave }: { onLeave: () => void }) {
  const [asked, setAsked] = useState(false)
  return (
    <>
      <Button onClick={() => setAsked(true)}>{t('Leave the wager')}</Button>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={onLeave}
        title={t('Leave the wager?')}
        message={t(
          'It goes from your lists to “Left”, and the others see that. What you bet stays valid, so you are still asked whether you agree to a result. You can come back at any time.'
        )}
        confirmLabel={t('Leave')}
      />
    </>
  )
}
