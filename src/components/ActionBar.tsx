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
      <Button onClick={onOpenFaq} name={`Open FAQ (${position})`}>
        <span className="flex items-center gap-2">
          <QuestionMarkCircleIcon className={ICON} aria-hidden="true" /> FAQ
        </span>
      </Button>
      <Button onClick={onReset} name={`Reset form (${position})`}>
        <span className="flex items-center gap-2">
          <ArrowPathIcon className={ICON} aria-hidden="true" /> Reset
        </span>
      </Button>
      <Button onClick={onShare} name={`Share wager (${position})`} look="primary">
        <span className="flex items-center gap-2">
          <ShareIcon className={ICON} aria-hidden="true" /> Share
        </span>
      </Button>
    </div>
  )
}
