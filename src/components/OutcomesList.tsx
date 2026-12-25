import { useState } from 'react'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import type { Outcome, Prediction } from '../domain/wager'
import ConfirmDialog from './ConfirmDialog'
import { DEFAULT_OUTCOME_LABELS } from '../domain/defaults'

interface OutcomesListProps {
  outcomes: Outcome[]
  predictions: Prediction[]
  onChange: (outcomes: Outcome[]) => void
  onPredictionsChange?: (predictions: Prediction[]) => void
  /** Proposed labels, which the first character that is typed replaces */
  defaultLabels?: string[]
  /** The outcomes can only be renamed */
  fixed?: boolean
}

export default function OutcomesList({
  outcomes,
  predictions,
  onChange,
  onPredictionsChange,
  defaultLabels = DEFAULT_OUTCOME_LABELS,
  fixed = false,
}: OutcomesListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<{ index: number; label: string } | null>(null)
  const handleLabelChange = (index: number, label: string, previousValue: string) => {
    const updated = [...outcomes]
    const outcome = updated[index]

    // Clear placeholder label on first input - only for untouched default placeholder labels
    if (
      !outcome.touched &&
      defaultLabels.includes(previousValue) &&
      label.length > 0 &&
      label !== previousValue
    ) {
      // User is typing into a placeholder label, replace it with just the new character
      const newChar = label.replace(previousValue, '')
      updated[index] = { ...updated[index], label: newChar, touched: true }
    } else {
      updated[index] = { ...updated[index], label, touched: true }
    }
    onChange(updated)
  }

  const handleAddOutcome = () => {
    const nextIndex = outcomes.length
    const defaultLabel = nextIndex < defaultLabels.length ? defaultLabels[nextIndex] : ''

    const newOutcome: Outcome = {
      id: crypto.randomUUID(),
      label: defaultLabel,
      touched: false, // New outcomes with default labels are untouched
    }
    onChange([...outcomes, newOutcome])
  }

  const handleRemoveOutcome = (index: number) => {
    const outcome = outcomes[index]
    const hasModifications =
      outcome.touched || predictions.some(p => p.outcomeId === outcome.id && p.touched)

    if (hasModifications) {
      setDeleteConfirm({ index, label: outcome.label || 'this outcome' })
    } else {
      confirmRemoveOutcome(index)
    }
  }

  const confirmRemoveOutcome = (index: number) => {
    const outcomeId = outcomes[index].id
    onChange(outcomes.filter((_, i) => i !== index))

    // Clean up predictions for the deleted outcome
    if (onPredictionsChange) {
      onPredictionsChange(predictions.filter(p => p.outcomeId !== outcomeId))
    }

    setDeleteConfirm(null)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {outcomes.map((outcome, index) => (
          <div key={outcome.id} className="flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={outcome.label}
                onChange={e => handleLabelChange(index, e.target.value, outcome.label)}
                onFocus={e => e.target.select()}
                placeholder="Outcome label"
                aria-label={`Outcome ${index + 1}`}
                className={`w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none ${!outcome.touched ? 'text-gray-500' : ''}`}
              />
            </div>
            {!fixed && (
              <button
                type="button"
                onClick={() => handleRemoveOutcome(index)}
                disabled={outcomes.length <= 2}
                className="rounded-md border p-2 focus:ring-2 focus:ring-offset-2 focus:outline-none enabled:border-red-300 enabled:bg-white enabled:text-red-600 enabled:hover:bg-red-50 enabled:focus:ring-red-500 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-white disabled:text-gray-500 disabled:hover:bg-white"
                aria-label={`Remove ${outcome.label || 'outcome'}`}
              >
                <TrashIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
      </div>

      {!fixed && outcomes.length < 8 && (
        <button
          type="button"
          onClick={handleAddOutcome}
          className="inline-flex w-full max-w-xl items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
        >
          <PlusIcon className="h-5 w-5" />
          Add Outcome
        </button>
      )}

      {deleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={() => confirmRemoveOutcome(deleteConfirm.index)}
          title="Delete Outcome?"
          message={`Are you sure you want to delete "${deleteConfirm.label}"? This will remove all predictions for this outcome.`}
          confirmLabel="Delete"
        />
      )}
    </div>
  )
}
