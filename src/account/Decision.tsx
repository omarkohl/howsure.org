import { t } from '../i18n'
import { Button } from '../ui'
import MoreAbout from '../ui/MoreAbout'
import { formatTime, type Claim } from './claims'
import { isLastVote, ownVote, questionOf, type Proposal } from './proposals'
import { silenceOf } from './silence'
import WhatIsProposed from './WhatIsProposed'

/** Only what somebody proposes and what it means, for a quick answer. The rest of the wager is one step away. */
export default function Decision({
  claim,
  proposal,
  onWhole,
}: {
  claim: Claim
  proposal: Proposal
  onWhole: () => void
}) {
  const { kind, endsAt } = proposal
  const { agrees, silentUntil } = ownVote(claim, proposal)!
  const isLast = isLastVote(claim, proposal)
  return (
    <section
      aria-label={questionOf(claim, proposal)}
      className="mt-4 space-y-4 text-sm text-gray-700"
    >
      <WhatIsProposed claim={claim} proposal={proposal} />
      <p>
        {agrees !== null
          ? agrees
            ? t('Until now, you agree.')
            : t('Until now, you do not agree.')
          : endsAt === null
            ? silenceOf(silentUntil, true)
            : t('All have to agree until {time}. Silence does not count.', {
                time: formatTime(endsAt),
              })}{' '}
        {isLast &&
          kind === 'cancel' &&
          t('With your yes, the wager is cancelled at once, and you cannot undo this.')}
      </p>
      <MoreAbout title={t('What happens then?')}>
        <p>
          {isLast && kind !== 'cancel' && `${t('With your yes, it counts at once.')} `}
          {kind === 'result'
            ? t('If you do not agree, it does not count, and all see that.')
            : t('If you do not agree, everything stays as it is.')}
        </p>
      </MoreAbout>
      <Button look="quiet" onClick={onWhole}>
        {t('See the whole wager')}
      </Button>
    </section>
  )
}
