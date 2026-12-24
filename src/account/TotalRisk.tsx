import type Decimal from 'decimal.js'
import { amountInWords, riskBefore, toAmount } from './bets'
import type { Claim } from './claims'

/** Rounds add up, which one can forget while thinking about one of them. */
export default function TotalRisk({ claim, maxBet }: { claim: Claim; maxBet: Decimal }) {
  const before = riskBefore(claim)
  const stakes = claim.stakes!
  if (before === 0) return null
  const now = amountInWords(before, stakes)
  return (
    <p className="text-sm text-gray-900">
      {maxBet.isZero() ? (
        <>
          You risk at most <strong className="whitespace-nowrap">{now}</strong> already, in earlier
          rounds. This one comes on top.
        </>
      ) : (
        <>
          With this round, you risk at most{' '}
          <strong className="whitespace-nowrap">
            {amountInWords(before + toAmount(maxBet), stakes)}
          </strong>{' '}
          in total: <span className="whitespace-nowrap">{now}</span> of it in earlier rounds.
        </>
      )}
    </p>
  )
}
