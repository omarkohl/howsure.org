import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { t } from '../../i18n'
import Link from '../../Link'
import Sheet from '../../ui/Sheet'
import { TOPICS, type TopicId } from './topics'

/**
 * A small question mark beside a thing that new users wonder about. At most three on a page: with more, nobody sees them,
 * and they are in the way of all who know the app.
 */
export default function Help({ topic }: { topic: TopicId }) {
  const [isOpen, setIsOpen] = useState(false)
  const { title, Body } = TOPICS[topic]
  return (
    // As high as a line of text, though the button is large enough for a finger
    <span className="-my-3 inline-flex align-middle">
      <button
        type="button"
        aria-label={t('Help: {title}', { title: t(title) })}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="flex size-11 items-center justify-center rounded-full text-gray-600 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
      >
        <QuestionMarkCircleIcon aria-hidden="true" className="size-5" />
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
