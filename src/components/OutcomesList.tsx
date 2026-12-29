import { t } from '../i18n'
import { useState } from 'react'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import type { Outcome, Prediction } from '../domain/wager'
import ConfirmDialog from './ConfirmDialog'
import RangeSheet from './RangeSheet'
import { DEFAULT_OUTCOME_LABELS } from '../domain/defaults'
import { Button, IconButton } from '../ui'
import { PLAIN_FIELD } from '../ui/looks'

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
  /** Whoever adds an outcome wants to write its label next */
  const [added, setAdded] = useState<string | null>(null)
  const [isMakingRanges, setIsMakingRanges] = useState(false)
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
    setAdded(newOutcome.id)
    onChange([...outcomes, newOutcome])
  }

  const handleRemoveOutcome = (index: number) => {
    const outcome = outcomes[index]
    const hasModifications =
      outcome.touched || predictions.some(p => p.outcomeId === outcome.id && p.touched)

    if (hasModifications) {
      setDeleteConfirm({ index, label: outcome.label || t('this outcome') })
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

  const replaceWithRanges = (labels: string[]) => {
    onChange(labels.map(label => ({ id: crypto.randomUUID(), label, touched: true })))
    onPredictionsChange?.([])
    setIsMakingRanges(false)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {outcomes.map((outcome, index) => (
          <div key={outcome.id} className="flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                autoFocus={outcome.id === added}
                value={outcome.label}
                onChange={e => handleLabelChange(index, e.target.value, outcome.label)}
                onFocus={e => e.target.select()}
                placeholder={t('Outcome label')}
                aria-label={t('Outcome {index}', { index: index + 1 })}
                className={`w-full ${PLAIN_FIELD} ${!outcome.touched ? 'text-gray-500' : ''}`}
              />
            </div>
            {!fixed && (
              <IconButton
                isDanger
                onClick={() => handleRemoveOutcome(index)}
                disabled={outcomes.length <= 2}
                name={t('Remove {label}', { label: outcome.label || t('outcome') })}
              >
                <TrashIcon className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            )}
          </div>
        ))}
      </div>

      {!fixed && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {outcomes.length < 8 && (
            <Button onClick={handleAddOutcome} look="add">
              <PlusIcon className="h-5 w-5" />
              {t('Add Outcome')}
            </Button>
          )}
          <Button look="quiet" onClick={() => setIsMakingRanges(true)}>
            {t('Make ranges…')}
          </Button>
        </div>
      )}

      {isMakingRanges && (
        <RangeSheet
          replacesNumbers={outcomes.some(o => o.touched) || predictions.some(p => p.touched)}
          onDone={replaceWithRanges}
          onClose={() => setIsMakingRanges(false)}
        />
      )}

      {deleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={() => confirmRemoveOutcome(deleteConfirm.index)}
          title={t('Delete Outcome?')}
          message={t(
            'Are you sure you want to delete "{label}"? This will remove all predictions for this outcome.',
            { label: deleteConfirm.label }
          )}
          confirmLabel={t('Delete')}
        />
      )}
    </div>
  )
}
