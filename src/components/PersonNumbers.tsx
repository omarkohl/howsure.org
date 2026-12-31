import { t } from '../i18n'
import type { Outcome, Participant, Prediction } from '../domain/wager'
import NumbersField from './NumbersField'

/** How likely one person finds the outcomes. */
export default function PersonNumbers({
  participant,
  outcomes,
  predictions,
  onChange,
  provenance,
}: {
  participant: Participant
  outcomes: Outcome[]
  /** Of everybody */
  predictions: Prediction[]
  onChange: (predictions: Prediction[]) => void
  /** Where the numbers came from ("45–62% from elicitation") */
  provenance?: string | null
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-900">{t('How likely is it?')}</h3>
      {provenance && <p className="text-sm text-gray-600">{provenance}</p>}
      <NumbersField
        participantId={participant.id}
        whose={participant.name || t('Participant')}
        {...{ outcomes, predictions, onChange }}
      />
    </div>
  )
}
