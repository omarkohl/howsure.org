import { t } from '../i18n'
import { useState } from 'react'
import Decimal from 'decimal.js'
import { PlusIcon, DocumentDuplicateIcon, TrashIcon } from '@heroicons/react/24/outline'
import type { Participant, Prediction } from '../domain/wager'
import { getStakesSymbol, getStakeName } from '../domain/stakes'
import ConfirmDialog from './ConfirmDialog'
import NumberInput from './NumberInput'
import { DEFAULT_PARTICIPANT_NAMES } from '../domain/defaults'
import { Button, IconButton } from '../ui'
import Face from '../ui/Face'
import { PLAIN_FIELD } from '../ui/looks'

interface ParticipantsListProps {
  participants: Participant[]
  predictions: Prediction[]
  onChange: (participants: Participant[]) => void
  onPredictionsChange?: (predictions: Prediction[]) => void
  stakes: string
}

export default function ParticipantsList({
  participants,
  predictions,
  onChange,
  onPredictionsChange,
  stakes,
}: ParticipantsListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<{ index: number; name: string } | null>(null)
  const handleNameChange = (index: number, name: string, previousValue: string) => {
    const updated = [...participants]
    const participant = updated[index]

    // Clear placeholder name on first input - only for untouched default placeholder names
    if (
      !participant.touched &&
      DEFAULT_PARTICIPANT_NAMES.includes(previousValue) &&
      name.length > 0 &&
      name !== previousValue
    ) {
      // User is typing into a placeholder name, replace it with just the new character
      const newChar = name.replace(previousValue, '')
      updated[index] = { ...updated[index], name: newChar, touched: true }
    } else {
      updated[index] = { ...updated[index], name, touched: true }
    }
    onChange(updated)
  }

  const handleMaxBetChange = (index: number, maxBet: Decimal) => {
    const updated = [...participants]
    updated[index] = { ...updated[index], maxBet, touched: true }
    onChange(updated)
  }

  // Everyone usually bets the same amount, so let one max bet be copied to all
  const handleUseMaxBetForEveryone = (index: number) => {
    const maxBet = participants[index].maxBet
    onChange(participants.map(p => ({ ...p, maxBet, touched: true })))
  }

  const canPropagateMaxBet = (participant: Participant): boolean =>
    participant.maxBet.greaterThan(0) &&
    participants.some(other => !other.maxBet.equals(participant.maxBet))

  const someoneHasNoMaxBet = participants.some(p => p.maxBet.equals(0))

  const handleAddParticipant = () => {
    const nextIndex = participants.length
    const defaultName =
      nextIndex < DEFAULT_PARTICIPANT_NAMES.length ? DEFAULT_PARTICIPANT_NAMES[nextIndex] : ''

    const newParticipant: Participant = {
      id: crypto.randomUUID(),
      name: defaultName,
      maxBet: new Decimal(0),
      touched: false, // New participants with default names are untouched
    }
    onChange([...participants, newParticipant])
  }

  const handleRemoveParticipant = (index: number) => {
    const participant = participants[index]
    const hasModifications =
      participant.touched || predictions.some(p => p.participantId === participant.id && p.touched)

    if (hasModifications) {
      setDeleteConfirm({ index, name: participant.name || t('this participant') })
    } else {
      confirmRemoveParticipant(index)
    }
  }

  const confirmRemoveParticipant = (index: number) => {
    const participantId = participants[index].id
    onChange(participants.filter((_, i) => i !== index))

    // Clean up predictions for the deleted participant
    if (onPredictionsChange) {
      onPredictionsChange(predictions.filter(p => p.participantId !== participantId))
    }

    setDeleteConfirm(null)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {participants.map((participant, index) => (
          <div key={participant.id} className="flex max-w-xl items-center gap-1.5 sm:gap-3">
            <Face
              person={{ key: participant.id, name: participant.name || '?' }}
              isGuest
              className="size-10 text-sm max-sm:hidden"
            />
            <div className="min-w-0 flex-1">
              <input
                type="text"
                value={participant.name}
                onChange={e => handleNameChange(index, e.target.value, participant.name)}
                onFocus={e => e.target.select()}
                placeholder={t('Participant name')}
                className={`w-full ${PLAIN_FIELD} ${!participant.touched ? 'text-gray-500' : ''}`}
              />
            </div>
            <div className="flex w-28 shrink-0 items-center gap-1">
              <NumberInput
                value={participant.maxBet}
                onChange={value => handleMaxBetChange(index, value)}
                min={0}
                step={1}
                placeholder="0"
                aria-label={t('Max bet for {name}', { name: participant.name || t('participant') })}
                className={`w-full ${PLAIN_FIELD}`}
              />
              <span
                className="w-8 shrink-0 text-center text-sm text-gray-600"
                title={getStakeName(stakes)}
              >
                {getStakesSymbol(stakes)}
              </span>
            </div>
            {canPropagateMaxBet(participant) ? (
              <IconButton
                onClick={() => handleUseMaxBetForEveryone(index)}
                name={t("Use {name}'s max bet for everyone", {
                  name: participant.name || t('participant'),
                })}
                title={t('Use this max bet for everyone')}
              >
                <DocumentDuplicateIcon className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            ) : (
              // Keep rows aligned whether or not the action applies
              <div className="size-11 shrink-0" />
            )}
            <IconButton
              isDanger
              onClick={() => handleRemoveParticipant(index)}
              disabled={participants.length <= 2}
              name={t('Remove {name}', { name: participant.name || t('participant') })}
            >
              <TrashIcon className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </div>
        ))}
      </div>

      {someoneHasNoMaxBet && (
        <p className="max-w-xl text-sm text-gray-600">
          {t(
            'Enter the most each person is willing to lose. The lowest max bet is the amount everyone plays for.'
          )}
        </p>
      )}

      {participants.length < 8 && (
        <Button onClick={handleAddParticipant} look="add">
          <PlusIcon className="h-5 w-5" />
          {t('Add Participant')}
        </Button>
      )}

      {deleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          onClose={() => setDeleteConfirm(null)}
          onConfirm={() => confirmRemoveParticipant(deleteConfirm.index)}
          title={t('Delete Participant?')}
          message={t(
            'Are you sure you want to delete {name}? This will remove all their predictions.',
            { name: deleteConfirm.name }
          )}
          confirmLabel={t('Delete')}
        />
      )}
    </div>
  )
}
