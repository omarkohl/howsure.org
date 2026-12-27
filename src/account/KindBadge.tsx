import { t } from '../i18n'
import { LightBulbIcon, ScaleIcon } from '@heroicons/react/16/solid'
import type { ReactNode } from 'react'

const LOOKS = {
  prediction: { Icon: LightBulbIcon, color: 'bg-blue-100 text-blue-900' },
  wager: { Icon: ScaleIcon, color: 'bg-amber-100 text-amber-900' },
}

/** Tells predictions from wagers, the same way everywhere. `children` can say more than the kind. */
export default function KindBadge({
  isWager,
  children = isWager ? t('Wager') : t('Prediction'),
}: {
  isWager: boolean
  children?: ReactNode
}) {
  const { Icon, color } = LOOKS[isWager ? 'wager' : 'prediction']
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded px-1.5 py-0.5 align-middle text-xs font-medium ${color}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </span>
  )
}
