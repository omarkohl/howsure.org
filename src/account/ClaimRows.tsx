import Link from '../Link'
import { payoutInWords } from './bets'
import { DELETED, formatDay, inWords, resultInWords, type ClaimSummary } from './claims'

/** Predictions and wagers in a list, each a link to its page. */
export default function ClaimRows({ claims }: { claims: ClaimSummary[] }) {
  return (
    <ul className="space-y-3">
      {claims.map(claim => (
        <li key={claim.id}>
          <Link
            to="claims"
            suffix={`/${claim.id}`}
            className="block rounded-lg border border-gray-200 bg-white p-3 wrap-anywhere hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <Row claim={claim} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Row({ claim }: { claim: ClaimSummary }) {
  const isWager = claim.stakes !== null
  return (
    <>
      <span className="block font-medium text-gray-900">{claim.text}</span>
      <span className="mt-1 block text-sm text-gray-700">
        {isWager && 'You say '}
        {inWords(claim.outcomes, claim.probabilities)}
      </span>
      {isWager && (
        <span className="mt-1 block text-sm text-gray-700">
          With {claim.others.map(name => name ?? DELETED).join(', ')}
        </span>
      )}
      {claim.result ? (
        <span className="mt-1 block text-sm font-medium text-gray-900">
          Result: {resultInWords(claim.outcomes, claim.result)}
          {claim.payout !== null && `. ${payoutInWords(claim.payout, claim.stakes!)}`}
        </span>
      ) : (
        claim.expectedOn && (
          <span className="mt-1 block text-sm text-gray-600">
            Result expected on {formatDay(claim.expectedOn)}
          </span>
        )
      )}
    </>
  )
}
