import { t, listOf } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { othersIn, type Round } from './proposals'
import WhatIsCancelled from './WhatIsCancelled'

/** The claim as the user has seen it, with its bet */
export interface AskedCancel {
  claim: Claim
  round: Round
}

export default function CancelDialog({
  asked,
  onClose,
  onConfirm,
}: {
  asked: AskedCancel | null
  onClose: () => void
  onConfirm: (asked: AskedCancel) => void
}) {
  // Its text stays while it fades out
  const [last, setLast] = useState(asked)
  if (asked && asked !== last) setLast(asked)
  const others = last ? othersIn(last.claim, last.round).map(p => p.name) : []
  return (
    <ConfirmDialog
      isOpen={asked !== null}
      onClose={onClose}
      onConfirm={() => asked && onConfirm(asked)}
      title={t('Cancel the wager?')}
      message={
        others.length === 0
          ? t('It is cancelled at once, as nobody else in it has an account. You cannot undo this.')
          : t(
              'This needs a yes of {names} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to change the text.',
              { names: listOf(others) }
            )
      }
      confirmLabel={others.length === 0 ? t('Cancel it for good') : t('Propose it')}
      cancelLabel={t('Back')}
    >
      {last && <WhatIsCancelled {...last} />}
    </ConfirmDialog>
  )
}
