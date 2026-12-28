import { locale, t } from '../../i18n'
import { useId } from 'react'
import { Button } from '../../ui'

interface StaleRunPromptProps {
  /** When the run was last touched. */
  savedAt: number
  /** The claim of the stored run. */
  claim: string
  /** The run got to its result (or was stopped), rather than being left half-way. */
  finished: boolean
  onContinue: () => void
  onStartNew: () => void
}

/**
 * Shown instead of a stored run that has been left for a while: neither continuing nor starting
 * over happens by itself, since either could throw away what the user came back for.
 */
export default function StaleRunPrompt({
  savedAt,
  claim,
  finished,
  onContinue,
  onStartNew,
}: StaleRunPromptProps) {
  const headingId = useId()
  const date = new Date(savedAt).toLocaleDateString(locale(), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  return (
    <section
      aria-labelledby={headingId}
      className="mt-6 max-w-2xl space-y-4 rounded-lg border-2 border-amber-400 bg-amber-50 p-5"
    >
      <h2 id={headingId} className="text-xl font-semibold text-gray-900">
        {finished
          ? t('You have a finished estimate from {date}', { date })
          : t('You have an unfinished estimate from {date}', { date })}
      </h2>
      <p className="text-gray-800">{t('“{text}”', { text: claim })}</p>
      <p className="text-gray-700">
        {t(
          'It is still saved in this browser tab. Pick up where you left off, or start on a new claim; nothing is deleted until you choose to start a new one.'
        )}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button look="primary" onClick={onContinue}>
          {t('Continue')}
        </Button>
        <Button look="primary" onClick={onStartNew}>
          {t('Start a new claim')}
        </Button>
      </div>
    </section>
  )
}
