import { t } from '../i18n'
import type { Participant, Outcome, Prediction } from '../domain/wager'
import Face from '../ui/Face'
import ProbabilityRows from './ProbabilityRows'

interface PredictionsGridProps {
  participants: Participant[]
  outcomes: Outcome[]
  predictions: Prediction[]
  onChange: (predictions: Prediction[]) => void
  /** Where the first participant's numbers came from ("45–62% from elicitation"). */
  provenance?: string | null
}

export default function PredictionsGrid({
  participants,
  outcomes,
  predictions,
  onChange,
  provenance,
}: PredictionsGridProps) {
  return (
    <div className="space-y-6">
      {participants.map((participant, participantIndex) => (
        <div
          key={participant.id}
          role="group"
          aria-label={participant.name || t('Unnamed participant')}
          className="rounded-2xl border border-gray-200 bg-white p-4"
        >
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-gray-900">
            <Face person={{ key: participant.id, name: participant.name || '?' }} isGuest />
            {participant.name || t('Unnamed participant')}
          </h3>
          {provenance && participantIndex === 0 && (
            <p className="-mt-2 mb-3 text-sm text-gray-600">{provenance}</p>
          )}
          <ProbabilityRows
            participantId={participant.id}
            whose={participant.name || t('Participant')}
            outcomes={outcomes}
            predictions={predictions}
            onChange={onChange}
          />
        </div>
      ))}
    </div>
  )
}
