import { t } from '../i18n'
import Trans from '../i18n/Trans'
import { useId, useState } from 'react'
import Decimal from 'decimal.js'
import type { Outcome, Participant, Prediction } from '../domain/wager'
import { expectedPayoutIfReporting } from '../domain/expectation'
import { shiftPrediction } from '../domain/predictions'
import { formatPayout } from '../domain/stakes'
import PayoutAmount from './PayoutAmount'
import { PLAIN_FIELD } from '../ui/looks'

interface HonestyExplorerProps {
  participants: Participant[]
  outcomes: Outcome[]
  predictions: Prediction[]
  stakes: string
}

/**
 * Lets the user slide one probability away from the belief they entered and
 * watch the expected payout drop, which is what makes Brier scoring honest.
 */
export default function HonestyExplorer({
  participants,
  outcomes,
  predictions,
  stakes,
}: HonestyExplorerProps) {
  const id = useId()
  const [participantId, setParticipantId] = useState(participants[0].id)
  const [outcomeId, setOutcomeId] = useState(outcomes[0].id)
  // null means "exactly the entered belief"
  const [reported, setReported] = useState<number | null>(null)

  const participant = participants.find(p => p.id === participantId) ?? participants[0]
  const outcome = outcomes.find(o => o.id === outcomeId) ?? outcomes[0]
  const belief =
    predictions.find(p => p.participantId === participant.id && p.outcomeId === outcome.id)
      ?.probability ?? new Decimal(0)
  const reportedValue = reported ?? belief.toNumber()

  const honest = expectedPayoutIfReporting(
    participants,
    predictions,
    outcomes,
    participant.id,
    predictions
  )
  const shaded = expectedPayoutIfReporting(
    participants,
    predictions,
    outcomes,
    participant.id,
    shiftPrediction(predictions, participant.id, outcome.id, new Decimal(reportedValue), outcomes)
  )
  const loss = honest.minus(shaded)
  const isHonest = belief.equals(reportedValue)
  const lossIsInvisible = formatPayout(loss.toNumber(), stakes).roundedAmount === 0

  const name = participant.name || t('This participant')

  return (
    <div className="space-y-3 text-sm text-gray-700">
      <p>
        {t(
          'Brier scoring rewards honesty: the expected payout is highest when you report exactly what you believe. This experiment takes the probabilities entered above as the participant\'s true beliefs and lets you try a "strategic" deviation here, without changing the wager: slide the reported probability away from the belief and watch the expected payout drop. The other outcomes are scaled so the total stays at 100%.'
        )}
      </p>

      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2">
          {t('Participant')}
          <select
            value={participant.id}
            onChange={e => {
              setParticipantId(e.target.value)
              setReported(null)
            }}
            className={PLAIN_FIELD}
          >
            {participants.map(p => (
              <option key={p.id} value={p.id}>
                {p.name || t('Unnamed participant')}
              </option>
            ))}
          </select>
        </label>

        {outcomes.length > 2 && (
          <label className="flex items-center gap-2">
            {t('Outcome')}
            <select
              value={outcome.id}
              onChange={e => {
                setOutcomeId(e.target.value)
                setReported(null)
              }}
              className={PLAIN_FIELD}
            >
              {outcomes.map(o => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-reported`} className="block">
          <Trans
            text="Reported probability for {part}: {part2} {part3}"
            part={<span className="font-medium">{outcome.label}</span>}
            part2={<span className="tabular-nums">{reportedValue}%</span>}
            part3={
              <span className="text-gray-500">
                <Trans text="(true belief: {belief}%)" belief={belief.toString()} />
              </span>
            }
          />
        </label>
        <input
          id={`${id}-reported`}
          type="range"
          min="0"
          max="100"
          step="1"
          value={reportedValue}
          onChange={e => setReported(Number(e.target.value))}
          className="mt-1 h-8 w-full max-w-md cursor-pointer"
        />
      </div>

      <p aria-live="polite">
        {isHonest ? (
          <>
            <Trans
              text="Expected payout for {name}: {part}. That is the best possible, because it is the honest belief."
              name={name}
              part={<PayoutAmount amount={honest.toNumber()} stakes={stakes} signed />}
            />
          </>
        ) : (
          <>
            <Trans
              text="Expected payout for {name}: {part} instead of {part2} when honest, so {signed}."
              name={name}
              part={<PayoutAmount amount={shaded.toNumber()} stakes={stakes} signed />}
              part2={<PayoutAmount amount={honest.toNumber()} stakes={stakes} signed />}
              signed={
                lossIsInvisible ? (
                  <>{t('a hair less (under 0.01)')}</>
                ) : (
                  <>
                    <Trans
                      text="{part} less"
                      part={
                        <PayoutAmount amount={loss.negated().toNumber()} stakes={stakes} signed />
                      }
                    />
                  </>
                )
              }
            />
          </>
        )}
      </p>
    </div>
  )
}
