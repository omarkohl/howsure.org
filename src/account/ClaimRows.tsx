import { t, translated } from '../i18n'
import Link from '../Link'
import { payoutInWords } from './bets'
import { isDue } from './claimList'
import { DELETED, formatDay, inWords, resultInWords, type ClaimSummary } from './claims'
import { today } from './days'
import DueBadge from './DueBadge'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
import { stateInList } from './proposals'
import { formatScore } from './score'

/** Predictions and wagers as cards, each a link to its page. */
export default function ClaimRows({
  claims,
  mixed = false,
}: {
  claims: ClaimSummary[]
  /** Both kinds in one list, which says itself what is due */
  mixed?: boolean
}) {
  return (
    <ul className="space-y-3">
      {claims.map(claim => (
        <li key={claim.id}>
          <Link
            to="claims"
            suffix={`/${claim.id}`}
            className="block rounded-lg border border-gray-200 bg-white p-3 wrap-anywhere hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <Row claim={claim} mixed={mixed} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Row({ claim, mixed }: { claim: ClaimSummary; mixed: boolean }) {
  const isWager = claim.stakes !== null
  const state = stateInList(claim)
  return (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className="line-clamp-3 min-w-0 font-medium text-gray-900">{claim.text}</span>
        {mixed && !isWager && (
          <span className="shrink-0">
            <KindBadge isWager={false} />
          </span>
        )}
      </span>
      <span className="mt-1 block text-sm text-gray-700">
        {isWager
          ? t('You say {numbers}', { numbers: inWords(claim.outcomes, claim.probabilities) })
          : inWords(claim.outcomes, claim.probabilities)}
      </span>
      {claim.waiting && (
        <span className="mt-1 block text-sm font-medium text-gray-900">
          {t('Waiting for others to answer')}
        </span>
      )}
      {state && (
        <span className="mt-1 block">
          <ProposalBadge state={state} />
        </span>
      )}
      {claim.others.length > 0 && (
        <span className="mt-1 block text-sm text-gray-700">
          {t('With {names}', {
            names: claim.others.map(name => name ?? translated(DELETED)).join(', '),
          })}
        </span>
      )}
      {claim.result ? (
        <span className="mt-1 block text-sm font-medium text-gray-900">
          {t('Result: {result}', { result: resultInWords(claim.outcomes, claim.result) })}
          {claim.payout !== null && `. ${payoutInWords(claim.payout, claim.stakes!)}`}
        </span>
      ) : (
        claim.expectedOn && (
          <span className="mt-1 block text-sm text-gray-600">
            {t('Result expected on {day}', { day: formatDay(claim.expectedOn) })}{' '}
            {!mixed && isDue(claim, today()) && <DueBadge />}
          </span>
        )
      )}
      {claim.score !== null && !mixed && (
        <span className="mt-1 block text-sm text-gray-700">
          {t('Your score: {score}', { score: formatScore(claim.score) })}
        </span>
      )}
    </>
  )
}
