import { useState } from 'react'
import Decimal from 'decimal.js'
import { t } from '../i18n'
import { isCompleteTotal, participantTotal, setFirstOfTwo } from '../domain/predictions'
import type { Outcome, Prediction } from '../domain/wager'
import NumberInput from './NumberInput'
import ProbabilityRows from './ProbabilityRows'

export interface PercentProps {
  /** For screen readers */
  name: string
  value: Decimal
  onChange: (value: Decimal) => void
}

/** Beside a field for the same number, so Tab leaves it out. */
export function Slider({ name, value, onChange, className }: PercentProps & { className: string }) {
  return (
    <input
      type="range"
      min="0"
      max="100"
      step="1"
      tabIndex={-1}
      value={value.toNumber()}
      onChange={event => onChange(new Decimal(event.target.value))}
      aria-label={name}
      className={`h-11 cursor-pointer ${className}`}
    />
  )
}

export function PercentInput({ name, value, onChange }: PercentProps) {
  return (
    <>
      <NumberInput
        value={value}
        onChange={onChange}
        min={0}
        max={100}
        step={1}
        aria-label={name}
        className="min-h-11 w-20 rounded-md border border-gray-400 bg-white px-2 text-base font-semibold focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500"
      />
      %
    </>
  )
}

/** The numbers of one person. With two outcomes one slider is enough, unless an old link has numbers that do not add up. */
export default function NumbersField({
  participantId,
  whose,
  outcomes,
  predictions,
  onChange,
}: {
  participantId: string
  whose: string
  outcomes: Outcome[]
  /** Can have those of others too */
  predictions: Prediction[]
  onChange: (predictions: Prediction[]) => void
}) {
  // The rows stay while somebody types in them: the field would go away as soon as the total is right
  const [isInRows, setIsInRows] = useState(false)
  const [first, second] = outcomes.map(
    o =>
      predictions.find(p => p.participantId === participantId && p.outcomeId === o.id)
        ?.probability ?? new Decimal(0)
  )
  const isComplete = isCompleteTotal(participantTotal(predictions, participantId))
  if (outcomes.length !== 2 || !isComplete || isInRows) {
    return (
      <div
        className="rounded-lg border border-gray-200 bg-white p-4"
        onFocus={() => setIsInRows(true)}
        onBlur={e => setIsInRows(e.currentTarget.contains(e.relatedTarget))}
      >
        <ProbabilityRows {...{ participantId, whose, outcomes, predictions, onChange }} />
      </div>
    )
  }
  const name = t('{whose} probability for {label}', { whose, label: outcomes[0].label })
  const set = (value: Decimal) =>
    onChange(setFirstOfTwo(predictions, participantId, outcomes, value))
  return (
    <div>
      <Slider value={first} onChange={set} name={name} className="w-full" />
      <div className="flex items-center justify-between gap-6 text-sm text-gray-900">
        <span className="flex min-w-0 items-center gap-2">
          <span className="wrap-anywhere">{outcomes[0].label}</span>
          <span className="flex shrink-0 items-center gap-1">
            <PercentInput value={first} onChange={set} name={name} />
          </span>
        </span>
        <span className="min-w-0 text-right wrap-anywhere">
          {outcomes[1].label} <strong>{second.toDecimalPlaces(2).toString()}%</strong>
        </span>
      </div>
    </div>
  )
}
