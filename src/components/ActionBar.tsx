import { t } from '../i18n'
import { ShareIcon } from '@heroicons/react/24/outline'
import { Button } from '../ui'

/** Always within reach, below the form. The link is how one keeps the wager. */
export default function ActionBar({
  onOpenFaq,
  onReset,
  onShare,
}: {
  onOpenFaq: () => void
  onReset: () => void
  onShare: () => void
}) {
  return (
    <div className="flex items-center gap-4">
      <Button onClick={onShare} name={t('Share wager')} look="primary" wide>
        <span className="flex items-center justify-center gap-2">
          <ShareIcon className="size-5" aria-hidden="true" /> {t('Share')}
        </span>
      </Button>
      <div className="flex shrink-0 gap-4">
        <Button look="quiet" onClick={onReset} name={t('Reset form')}>
          {t('Reset')}
        </Button>
        <Button look="quiet" onClick={onOpenFaq} name={t('Open FAQ')}>
          {t('FAQ')}
        </Button>
      </div>
    </div>
  )
}
