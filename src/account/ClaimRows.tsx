import { listOf, t, translated } from '../i18n'
import Link from '../Link'
import { payoutInWords } from './bets'
import { isDue } from './claimList'
import {
  DELETED,
  formatDay,
  inWords,
  isOfOthers,
  namesOfInvited,
  resultInWords,
  type ClaimSummary,
} from './claims'
import { today } from './days'
import DueBadge from './DueBadge'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
import { SeenByIcon } from './SeenBy'
import { stateInList } from './proposals'
import { formatScore } from './score'
import { friendsIn } from './table/people'
import { Faces } from '../ui/Face'
import { ROW } from './looks'
import WithoutYou from './WithoutYou'

/** Predictions and wagers with the faces of who takes part, each a link to its page. */
export default function ClaimRows({
  claims,
  mixed = false,
  isHot = false,
}: {
  claims: ClaimSummary[]
  /** Both kinds in one list, which says itself what is due */
  mixed?: boolean
  /** They wait for the user */
  isHot?: boolean
}) {
  return (
    <ul className={isHot ? 'space-y-2' : '-mx-3'}>
      {claims.map(claim => (
        <li key={claim.id}>
          <ClaimRow {...{ claim, mixed, isHot }} />
        </li>
      ))}
    </ul>
  )
}

/** One of them */
export function ClaimRow({
  claim,
  mixed = false,
  isHot = false,
  hasKind = false,
}: {
  claim: ClaimSummary
  mixed?: boolean
  isHot?: boolean
  /** Predictions and wagers are not apart */
  hasKind?: boolean
}) {
  return (
    <Link
      to="claims"
      suffix={`/${claim.id}`}
      className={`${ROW} ${isHot ? 'bg-glow hover:brightness-95' : 'hover:bg-gray-50'}`}
    >
      <Faces people={isOfOthers(claim) ? friendsIn(claim) : [null, ...friendsIn(claim)]} />
      <span className="min-w-0 flex-1">
        {hasKind && isOfOthers(claim) && (
          <span className="float-right ml-3">
            <WithoutYou />
          </span>
        )}
        {(claim.seenBy || (hasKind && claim.stakes === null)) && (
          <span className="float-right ml-3 flex items-center gap-1.5">
            <SeenByIcon by={claim.seenBy} />
            {hasKind && claim.stakes === null && <KindBadge isWager={false} />}
          </span>
        )}
        <Row claim={claim} mixed={mixed} hasKind={hasKind} />
      </span>
    </Link>
  )
}

function Row({ claim, mixed, hasKind }: { claim: ClaimSummary; mixed: boolean; hasKind: boolean }) {
  const isWager = claim.stakes !== null
  const state = stateInList(claim)
  const numbers = inWords(claim.outcomes, claim.probabilities)
  return (
    <>
      <span className="line-clamp-3 leading-snug font-medium text-gray-900">{claim.text}</span>
      {mixed && !hasKind && !isWager && <span className="sr-only">{t('Prediction')}</span>}
      <span className="block text-sm text-gray-700">
        {[
          claim.others.length > 0 &&
            t(isOfOthers(claim) ? 'Between {names}' : 'With {names}', {
              names: claim.others.map(name => name ?? translated(DELETED)).join(', '),
            }),
          isWager && numbers ? t('You say {numbers}', { numbers }) : numbers,
        ]
          .filter(Boolean)
          .join(' · ')}
      </span>
      {claim.waiting && (
        <span className="block text-sm font-medium text-gray-900">
          {claim.invited.length > 0
            ? t('Waiting for {names}', { names: listOf(namesOfInvited(claim)) })
            : t('Waiting for others to answer')}
        </span>
      )}
      {state && (
        <span className="mt-1 block">
          <ProposalBadge state={state} />
        </span>
      )}
      {claim.result ? (
        <span className="block text-sm font-medium text-gray-900">
          {t('Result: {result}', { result: resultInWords(claim.outcomes, claim.result) })}
          {claim.payout !== null && `. ${payoutInWords(claim.payout, claim.stakes!)}`}
        </span>
      ) : (
        claim.expectedOn && (
          <span className="block text-sm text-gray-700">
            {t('Result expected on {day}', { day: formatDay(claim.expectedOn) })}{' '}
            {!mixed && isDue(claim, today()) && <DueBadge />}
          </span>
        )
      )}
      {claim.score !== null && !mixed && (
        <span className="block text-sm text-gray-700">
          {t('Your score: {score}', { score: formatScore(claim.score) })}
        </span>
      )}
    </>
  )
}
