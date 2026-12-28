import { t } from '../i18n'
import { useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { formatTime, hashOfDraft } from './claims'
import { dropNew, type UnsavedDraft } from './drafts'
import { Button } from '../ui'
import { useUnsaved } from './useUnsaved'

/** New predictions that are only on this device. `children` say what that means here. */
export default function Unsaved({
  except,
  children,
}: {
  /** The key of the one that is open */
  except?: string
  children: ReactNode
}) {
  const [asked, setAsked] = useState<UnsavedDraft | null>(null)
  const [isDiscarded, setIsDiscarded] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const unsaved = useUnsaved().filter(({ key }) => key !== except)
  const discard = ({ key }: UnsavedDraft) => {
    dropNew(key)
    setIsDiscarded(true)
    ref.current?.focus() // the button is gone
  }
  return (
    <div ref={ref} tabIndex={-1} className="text-sm text-gray-900 focus:outline-none">
      {unsaved.length > 0 && (
        <section
          aria-labelledby="unsaved"
          className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <h2 id="unsaved" className="font-semibold">
            {t('Not saved yet')}
          </h2>
          <p>{children}</p>
          <ul>
            {unsaved.map(draft => (
              <li key={draft.key} className="flex items-center justify-between gap-4 pt-2">
                <div className="min-w-0 wrap-anywhere">
                  <Link to="new" suffix={hashOfDraft(draft.key)}>
                    {titleOf(draft)}
                  </Link>
                  <p className="text-gray-600">{formatTime(draft.changedAt / 1000)}</p>
                </div>
                <div className="shrink-0">
                  <Button
                    look="quiet"
                    name={t('Discard “{titleOf}”', { titleOf: titleOf(draft) })}
                    onClick={() => setAsked(draft)}
                  >
                    {t('Discard')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p role="status">{isDiscarded && t('It is discarded.')}</p>
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && discard(asked)}
        title={t('Discard this prediction?')}
        message={
          asked
            ? t('“{titleOf}” was never saved. You cannot undo this.', { titleOf: titleOf(asked) })
            : ''
        }
        confirmLabel={t('Discard')}
      />
    </div>
  )
}

const titleOf = ({ text }: UnsavedDraft) => text.trim() || t('A prediction without a text')
