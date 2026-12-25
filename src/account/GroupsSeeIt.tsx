import type { Claim } from './claims'
import { groupsSee, namesSee } from './sharing'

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
  const see = groupsSee({ ...claim, logGroups: others })
  return (
    <>
      {ofWager.length > 0 && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {namesSee(ofWager)} this wager, and so your numbers, your amount and your note once the
          round starts.
        </p>
      )}
      {see && (
        <p className="text-sm wrap-anywhere text-gray-700">{see} your numbers and your note too.</p>
      )}
    </>
  )
}
