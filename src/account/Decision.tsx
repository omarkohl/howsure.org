import { t } from '../i18n'
import { formatDay, formatTime, resultInWords, type Claim } from './claims'
import { isLastVote, ownVote, proposeName, questionOf, type Proposal } from './proposals'
import { silenceOf } from './silence'
import { WhatIsShared } from './ShareProposal'
import WhatChanges from './WhatChanges'
import WhatFollows from './WhatFollows'
import WhatIsCancelled from './WhatIsCancelled'
import { Button } from '../ui'

/** Only what somebody proposes and what it means, for a quick answer. The rest of the wager is one step away. */
export default function Decision({
  claim,
  proposal,
  onWhole,
  onPropose,
}: {
  claim: Claim
  proposal: Proposal
  onWhole: () => void
  /** Another result. Undefined if the user cannot */
  onPropose?: () => void
}) {
  const { kind, result, change, share, endsAt } = proposal
  const round = claim.rounds.find(r => r.number === proposal.round)
  return (
    <section
      aria-label={questionOf(claim, proposal)}
      className="mt-4 space-y-4 text-sm text-gray-700"
    >
      {result && (
        <div className="space-y-1">
          <p className="text-3xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
            {resultInWords(claim.outcomes, result)}
          </p>
          <p>Known since {formatDay(result.knownOn)}</p>
          <WhatFollows claim={claim} result={result} />
        </div>
      )}
      {change && <WhatChanges claim={claim} change={change} />}
      {share && <WhatIsShared share={share} />}
      {kind === 'cancel' && round && <WhatIsCancelled claim={claim} round={round} />}
      <p>
        {endsAt === null
          ? silenceOf(ownVote(claim, proposal)!.silentUntil, true)
          : `All have to agree until ${formatTime(endsAt)}. Silence does not count.`}
        {isLastVote(claim, proposal) &&
          ` Nobody else is missing: with your yes, it ${kind === 'cancel' ? 'is cancelled at once, and you cannot undo this' : 'counts at once'}.`}
      </p>
      <div className="flex flex-wrap gap-x-6">
        <Button look="quiet" onClick={onWhole}>
          {t('See the whole wager')}
        </Button>
        {onPropose && (
          <Button look="quiet" onClick={onPropose}>
            {proposeName(claim)}
          </Button>
        )}
      </div>
    </section>
  )
}
