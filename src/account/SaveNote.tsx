import { t } from '../i18n'
import { useEffect } from 'react'
import type { Wager } from '../domain/wager'
import Link from '../Link'
import { hasAccount, useAccount } from './account'
import { encodeWagerToSave } from './calculator'
import { correctCalculatorAddress, fromCalculator, setOpenWager } from './returnAddress'

const LOOK = 'font-medium text-blue-700 underline'

/** In the calculator: where the wager is, and how to keep it. */
export default function SaveNote({ wager }: { wager: Wager }) {
  const canSave = hasAccount(useAccount())
  useEffect(() => {
    setOpenWager(wager)
    return () => setOpenWager(null)
  }, [wager])
  return (
    <p className="mb-2 flex flex-wrap gap-x-3 text-sm text-gray-700">
      <span>{t('Not saved, only in this link')}</span>
      {/* Always there: if it came with the first input, the page would jump under the finger */}
      {canSave ? (
        <Link
          to="save"
          suffix={encodeWagerToSave(wager)}
          state={correctCalculatorAddress}
          className={LOOK}
        >
          {t('Save to my account')}
        </Link>
      ) : (
        <Link to="login" state={fromCalculator} className={LOOK}>
          {t('Log in to save it')}
        </Link>
      )}
    </p>
  )
}
