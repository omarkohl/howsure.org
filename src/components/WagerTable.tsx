import type { CalculationResult, Wager } from '../domain/wager'
import { isCompleteTotal, participantTotal } from '../domain/predictions'
import { formatPayout } from '../domain/stakes'
import { t } from '../i18n'
import Bubble from '../ui/Bubble'
import { QUESTION } from '../ui/seats'
import TableOf from '../ui/TableOf'

/** Who bets, at the same table as in an account: what each person says, and after the result what they win or lose. */
export default function WagerTable({
  wager: { claim, stakes, participants, outcomes, predictions },
  result: calculated,
}: {
  wager: Wager
  result: CalculationResult | null
}) {
  // Numbers that do not add up give no payouts, as the resolution says
  const areComplete = participants.every(({ id }) =>
    isCompleteTotal(participantTotal(predictions, id))
  )
  const result = areComplete ? calculated : null
  const payoutOf = (id: string) => result?.payouts.find(p => p.participantId === id)?.amount
  const most = result?.payouts.reduce((most, p) => Math.max(most, p.amount.toNumber()), 0) ?? 0
  const saysOf = (id: string) => {
    const payout = payoutOf(id)
    if (payout) return formatPayout(payout.toNumber(), stakes).verbose
    // With more outcomes, one number would say too little
    if (outcomes.length !== 2) return null
    const first = predictions.find(p => p.participantId === id && p.outcomeId === outcomes[0].id)
    return first && `${first.probability.toDecimalPlaces(0).toString()}%`
  }
  return (
    <TableOf
      label={t('Who takes part')}
      seats={participants.map(({ id, name }, i) => {
        const isBest = most > 0 && payoutOf(id)?.toNumber() === most
        const says = saysOf(id)
        return {
          ...{ id, name: name || '?', isYou: false, isBest },
          person: { key: String(i), name: name || '?' },
          says: says && <Bubble isBest={isBest}>{says}</Bubble>,
        }
      })}
    >
      <p className={QUESTION}>{claim.trim()}</p>
    </TableOf>
  )
}
