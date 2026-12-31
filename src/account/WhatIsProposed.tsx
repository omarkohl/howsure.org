import { t } from '../i18n'
import { formatDay, resultInWords, type Claim } from './claims'
import { inMembers } from './groups'
import type { Proposal, ProposalToShare } from './proposals'
import MoreAbout from '../ui/MoreAbout'
import WhatChanges from './WhatChanges'
import WhatFollows from './WhatFollows'
import WhatIsCancelled from './WhatIsCancelled'
import WhatTheGroupSees from './WhatTheGroupSees'
import WhatThePublicSees from './WhatThePublicSees'

/** What a yes of all means, for each kind of question: before the answer, and on the page of the wager */
export default function WhatIsProposed({ claim, proposal }: { claim: Claim; proposal: Proposal }) {
  const { kind, result, change, share, link } = proposal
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
      {link && (
        <div className="space-y-2">
          <p className="text-base text-gray-900">
            {t('Anybody with the link can then read this wager without an account:')}
          </p>
          <WhatThePublicSees isWager notes={link.notes} />
          <p>{t('Each of you can end the link at any time.')}</p>
        </div>
      )}
      {kind === 'cancel' && round && <WhatIsCancelled claim={claim} round={round} />}
    </>
  )
}

function WhatIsShared({ share }: { share: ProposalToShare['share'] }) {
  const { name, members, member, withdraw } = share
  const values = { group: name, members: inMembers(members) }
  return (
    <div className="space-y-2 wrap-anywhere">
      {withdraw ? (
        <p className="text-base text-gray-900">
          {t('{group} then does not see this wager any more.', { group: name })}
        </p>
      ) : (
        <>
          <p>
            {member
              ? t('{group} has {members}. You are in it.', values)
              : t('{group} has {members}. You are not in it.', values)}
          </p>
          <p className="text-base text-gray-900">
            {t(
              'The group then sees everything in this wager: numbers, notes, result and payments.'
            )}
          </p>
          <MoreAbout>
            <WhatTheGroupSees />
          </MoreAbout>
        </>
      )}
      {withdraw && (
        <MoreAbout>
          <p>
            {t(
              'It also stops seeing the numbers that people in this wager share with it themselves, and sees that each of them has withdrawn a prediction.'
            )}
          </p>
        </MoreAbout>
      )}
    </div>
  )
}
