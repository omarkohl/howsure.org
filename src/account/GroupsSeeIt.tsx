import { listOf, plural, t } from '../i18n'
import { isWager, type Claim } from './claims'

/** Below a field for numbers or a note that go into a log or a round that groups or the public see */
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
      {claim.link && !isWager(claim) && (
        <p className="text-sm text-gray-700">
          {claim.link.notes
            ? t('Anybody with the public link sees your numbers and your note too.')
            : t('Anybody with the public link sees your numbers too, but not your note.')}
        </p>
      )}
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

/** Below the fields for the text and the details, which whoever can read the claim sees */
export function OthersSeeText({ claim }: { claim: Claim }) {
  const groups = [
    ...claim.groups,
    ...claim.logGroups.filter(({ id }) => !claim.groups.some(g => g.id === id)),
  ]
  if (!claim.link && groups.length === 0) return null
  return (
    <p className="text-sm wrap-anywhere text-gray-700">
      {claim.link
        ? t('Anybody with the public link sees the text and the details too.')
        : plural(
            groups.length,
            '{groups} sees the text and the details too.',
            '{groups} see the text and the details too.',
            { groups: listOf(groups.map(g => g.name)) }
          )}
    </p>
  )
}
