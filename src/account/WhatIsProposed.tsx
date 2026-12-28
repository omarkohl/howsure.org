import { t } from '../i18n'
import { formatDay, resultInWords, type Claim } from './claims'
import { inMembers } from './groups'
import type { Proposal, ProposalToShare } from './proposals'
import WhatChanges from './WhatChanges'
import WhatFollows from './WhatFollows'
import WhatIsCancelled from './WhatIsCancelled'
import WhatTheGroupSees from './WhatTheGroupSees'

/** What a yes of all means, for each kind of question: before the answer, and on the page of the wager */
export default function WhatIsProposed({ claim, proposal }: { claim: Claim; proposal: Proposal }) {
  const { kind, result, change, share } = proposal
  const round = claim.rounds.find(r => r.number === proposal.round)
  return (
    <>
      {result && (
        <div className="space-y-1">
          <p className="text-3xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
            {resultInWords(claim.outcomes, result)}
          </p>
          <p>{t('Known since {day}', { day: formatDay(result.knownOn) })}</p>
          <WhatFollows claim={claim} result={result} />
        </div>
      )}
      {change && <WhatChanges claim={claim} change={change} />}
      {share && <WhatIsShared share={share} />}
      {kind === 'cancel' && round && <WhatIsCancelled claim={claim} round={round} />}
    </>
  )
}

function WhatIsShared({ share }: { share: ProposalToShare['share'] }) {
  const { name, members, member, withdraw } = share
  const values = { group: name, members: inMembers(members) }
  return (
    <div className="space-y-2 text-sm wrap-anywhere text-gray-700">
      <p>
        {member
          ? t('{group} has {members}. You are in it.', values)
          : t('{group} has {members}. You are not in it.', values)}
      </p>
      {withdraw ? (
        <p>
          {t(
            'If all agree, the group does not see the wager any more. It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.'
          )}
        </p>
      ) : (
        <>
          <p>{t('If all agree, the group sees:')}</p>
          <WhatTheGroupSees />
        </>
      )}
    </div>
  )
}
