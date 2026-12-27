import { t } from '../i18n'
import { QuestionMarkCircleIcon, ArrowPathIcon, ShareIcon } from '@heroicons/react/24/outline'
import { Button } from '../ui'

interface ActionBarProps {
  /** Rendered once above and once below the form; the label suffix keeps the two apart */
  position: 'top' | 'bottom'
  onOpenFaq: () => void
  onReset: () => void
  onShare: () => void
}

const ICON = 'size-5'

export default function ActionBar({ position, onOpenFaq, onReset, onShare }: ActionBarProps) {
  return (
    <div
      className={`flex flex-wrap justify-end gap-2 sm:gap-3 ${position === 'top' ? 'mb-6' : 'mt-6'}`}
    >
      <Button onClick={onOpenFaq} name={t('Open FAQ ({position})', { position: t(position) })}>
        <span className="flex items-center gap-2">
          <QuestionMarkCircleIcon className={ICON} aria-hidden="true" /> {t('FAQ')}
        </span>
      </Button>
      <Button onClick={onReset} name={t('Reset form ({position})', { position: t(position) })}>
        <span className="flex items-center gap-2">
          <ArrowPathIcon className={ICON} aria-hidden="true" /> {t('Reset')}
        </span>
      </Button>
      <Button
        onClick={onShare}
        name={t('Share wager ({position})', { position: t(position) })}
        look="primary"
      >
        <span className="flex items-center gap-2">
          <ShareIcon className={ICON} aria-hidden="true" /> {t('Share')}
        </span>
      </Button>
    </div>
  )
}
