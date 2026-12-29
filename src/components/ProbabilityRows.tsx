import { t } from '../i18n'
import Decimal from 'decimal.js'
import {
  isCompleteTotal,
  normalizePredictions,
  participantTotal,
  setPrediction,
} from '../domain/predictions'
import type { Outcome, Prediction } from '../domain/wager'
import NumberInput from './NumberInput'
import { Button } from '../ui'

interface ProbabilityRowsProps {
  participantId: string
  /** Start of the accessible names: "<whose> probability for <outcome>" */
  whose: string
  outcomes: Outcome[]
  predictions: Prediction[]
  onChange: (predictions: Prediction[]) => void
}

/** One participant's probabilities: a slider and a field per outcome, the total and a way to fix it. */
export default function ProbabilityRows({
  participantId,
  whose,
  outcomes,
  predictions,
  onChange,
}: ProbabilityRowsProps) {
  const getPrediction = (outcomeId: string): Prediction => {
    return (
      predictions.find(p => p.participantId === participantId && p.outcomeId === outcomeId) || {
        participantId,
        outcomeId,
        probability: new Decimal(0),
        touched: false,
      }
    )
  }

  const handleChange = (outcomeId: string, probability: Decimal) => {
    onChange(setPrediction(predictions, participantId, outcomeId, probability))
  }

  const total = participantTotal(predictions, participantId)
  const showWarning = !isCompleteTotal(total)

  return (
    <>
      <div className="space-y-3">
        {outcomes.map(outcome => {
          const prediction = getPrediction(outcome.id)

          return (
            <div key={outcome.id} className="flex min-w-0 items-center gap-1.5 sm:gap-4">
              <label className="w-20 shrink-0 text-xs leading-tight break-words text-gray-700 sm:w-32 sm:text-sm">
                {outcome.label}
              </label>

              <input
                type="range"
                min="0"
                max="100"
                step="1"
                tabIndex={-1} // the field beside it does the same
                value={prediction.probability.toNumber()}
                onChange={e => handleChange(outcome.id, new Decimal(e.target.value))}
                aria-label={t('{whose} probability for {label}', { whose, label: outcome.label })}
                className={`h-8 min-w-0 flex-1 cursor-pointer ${!prediction.touched ? 'opacity-40' : ''}`}
              />

              <div className="flex shrink-0 items-center gap-0.5">
                <NumberInput
                  value={prediction.probability}
                  onChange={value => handleChange(outcome.id, value)}
                  min={0}
                  max={100}
                  step={1}
                  aria-label={t('{whose} probability for {label}', { whose, label: outcome.label })}
                  // On a phone there is no room for the arrows beside "33.33"
                  className={`w-12 rounded-md border border-gray-300 px-1 py-1 text-sm placeholder:text-gray-600 focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-1 data-[focus]:ring-blue-500 max-sm:[appearance:textfield] sm:w-24 sm:px-2 max-sm:[&::-webkit-inner-spin-button]:appearance-none ${!prediction.touched ? 'text-gray-500' : ''}`}
                />
                <span className="text-xs text-gray-600 sm:text-sm">%</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm">
          <span className="font-medium text-gray-700">{t('Total:')} </span>
          <span className={showWarning ? 'font-semibold text-amber-600' : 'text-gray-900'}>
            {total.toDecimalPlaces(2).toString()}%
          </span>
        </div>

        {showWarning && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-amber-600">{t('Probabilities must sum to 100%')}</span>
            <Button
              onClick={() => onChange(normalizePredictions(predictions, participantId, outcomes))}
              look="primary"
            >
              {t('Normalize')}
            </Button>
          </div>
        )}
      </div>
    </>
  )
}
