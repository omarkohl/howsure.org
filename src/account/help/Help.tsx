import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { t } from '../../i18n'
import Link from '../../Link'
import Coaster from '../../ui/Coaster'
import Sheet from '../../ui/Sheet'
import { TOPICS, type TopicId } from './topics'

const ICON =
  'flex size-11 items-center justify-center rounded-full text-gray-600 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset'
const COASTER =
  'size-full -rotate-12 rounded-[15%] transition hover:scale-110 hover:rotate-0 focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-blue-500 motion-reduce:transition-none'

/**
 * A small question mark beside a thing that new users wonder about. At most three on a page: with more, nobody sees them,
 * and they are in the way of all who know the app.
 */
export default function Help({
  topic,
  isCoaster = false,
}: {
  topic: TopicId
  /** Lies on the kitchen table, in place of the small icon */
  isCoaster?: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const { title, Body } = TOPICS[topic]
  return (
    // As high as a line of text, though the button is large enough for a finger
    <span className={isCoaster ? 'flex size-full' : '-my-3 inline-flex align-middle'}>
      <button
        type="button"
        aria-label={t('Help: {title}', { title: t(title) })}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={isCoaster ? COASTER : ICON}
      >
        {isCoaster ? <Coaster /> : <QuestionMarkCircleIcon aria-hidden="true" className="size-5" />}
      </button>
      <Sheet title={t(title)} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className="min-h-0 space-y-3 overflow-y-auto text-gray-900">
          <Body />
        </div>
        <p>
          <Link to="help">{t('All help')}</Link>
        </p>
      </Sheet>
    </span>
  )
}
