import { listOf, plural } from '../i18n'
import type { Claim } from './claims'

/** Below a field for numbers or a note that go into a log or a round that groups see */
export default function GroupsSeeIt({
  claim,
  inRound = false,
}: {
  claim: Claim
  /** What is typed is part of a bet */
  inRound?: boolean
}) {
  const ofWager = inRound ? claim.groups : []
  const others = claim.logGroups.filter(({ id }) => !ofWager.some(g => g.id === id))

  return (
    <>
      {ofWager.length > 0 && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {plural(
            ofWager.length,
            '{groups} sees this wager, and so your numbers, your amount and your note once the wager starts.',
            '{groups} see this wager, and so your numbers, your amount and your note once the wager starts.',
            { groups: listOf(ofWager.map(g => g.name)) }
          )}
        </p>
      )}
      {others.length > 0 && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {plural(
            others.length,
            '{groups} sees your numbers and your note too.',
            '{groups} see your numbers and your note too.',
            { groups: listOf(others.map(g => g.name)) }
          )}
        </p>
      )}
    </>
  )
}
