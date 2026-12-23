import type { Participant, Outcome, Prediction } from '../domain/wager'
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
        <div key={participant.id} className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            {participant.name || 'Unnamed participant'}
          </h3>
          {provenance && participantIndex === 0 && (
            <p className="-mt-2 mb-3 text-sm text-gray-600">{provenance}</p>
          )}
          <ProbabilityRows
            participantId={participant.id}
            whose={participant.name || 'Participant'}
            outcomes={outcomes}
            predictions={predictions}
            onChange={onChange}
          />
        </div>
      ))}
    </div>
  )
}
