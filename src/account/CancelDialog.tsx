import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Claim } from './claims'
import { nameOfRound, othersIn, type Round } from './proposals'
import { listed } from './roundActions'
import WhatIsCancelled from './WhatIsCancelled'

/** The claim as the user has seen it, with one of its rounds */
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
      title={last ? `Cancel ${nameOfRound(last.claim, last.round.number)}?` : ''}
      message={
        others.length === 0
          ? 'It is cancelled at once, as nobody else in it has an account. You cannot undo this.'
          : `This needs a yes of ${listed(others)} within 7 days. One no, or a proposed result, ends the proposal. As long as it is open, nobody can propose to cancel another round or to change the text.`
      }
      confirmLabel={others.length === 0 ? 'Cancel it for good' : 'Propose it'}
      cancelLabel="Back"
    >
      {last && <WhatIsCancelled {...last} />}
    </ConfirmDialog>
  )
}
