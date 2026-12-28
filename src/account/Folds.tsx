import { ChevronRightIcon } from '@heroicons/react/20/solid'
import { useId, type ReactNode } from 'react'
import { t } from '../i18n'
import type { Part } from './claimViews'

/** What one needs now and then: closed until somebody wants it, and one at a time. `now` is always there. */
export default function Folds({
  view,
  onShow,
  content,
}: {
  view: Part
  onShow: (view: Part) => void
  content: Record<Part, ReactNode>
}) {
  return (
    <>
      <div className="mt-5 space-y-5">{content.now}</div>
      <div className="mt-8 border-b border-gray-200">
        <Fold
          name={t('Log')}
          isOpen={view === 'log'}
          onToggle={open => onShow(open ? 'log' : 'now')}
        >
          {content.log}
        </Fold>
        <Fold
          name={t('Details')}
          isOpen={view === 'details'}
          onToggle={open => onShow(open ? 'details' : 'now')}
        >
          {content.details}
        </Fold>
      </div>
    </>
  )
}

function Fold({
  name,
  isOpen,
  onToggle,
  children,
}: {
  name: string
  isOpen: boolean
  onToggle: (isOpen: boolean) => void
  children: ReactNode
}) {
  const id = useId()
  return (
    <div className="border-t border-gray-200 py-1">
      <h2>
        <button
          type="button"
          id={id}
          aria-expanded={isOpen}
          onClick={() => onToggle(!isOpen)}
          className="flex min-h-12 w-full items-center gap-2 rounded-lg text-left font-medium text-gray-900 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset"
        >
          <ChevronRightIcon
            aria-hidden="true"
            className={`size-5 shrink-0 text-gray-500 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-90' : ''}`}
          />
          {name}
        </button>
      </h2>
      {isOpen && (
        <section aria-labelledby={id} className="space-y-4 pt-1 pb-6">
          {children}
        </section>
      )}
    </div>
  )
}
