import { t } from '../i18n'
import { useEffect } from 'react'
import type { Wager } from '../domain/wager'
import Link from '../Link'
import { hasAccount, useAccount } from './account'
import { encodeWagerToSave } from './calculator'
import { correctCalculatorAddress, fromCalculator, setOpenWager } from './returnAddress'

const LOOK =
  'inline-flex min-h-11 items-center rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-gray-900 hover:bg-gray-50'

/** On the page of the calculator: where the wager is, and how to keep it. */
export default function SaveBar({ wager }: { wager: Wager }) {
  const canSave = hasAccount(useAccount())
  useEffect(() => {
    setOpenWager(wager)
    return () => setOpenWager(null)
  }, [wager])
  return (
    <div className="my-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-700">
      <p>{t('Not saved, only in this link')}</p>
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
    </div>
  )
}
