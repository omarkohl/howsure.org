import { t } from '../i18n'
import Face from '../ui/Face'
import { percent, type Claim } from './claims'
import { faceOf, shownNumbers } from './shownNumbers'

/** So close to each other, in percent of the width, two faces would cover each other. */
const TOO_CLOSE = 13

/** One below the other, those who say about the same */
function lanesFor(positions: number[]): number[] {
  const ends: number[] = []
  const lanes: number[] = []
  const order = positions.map((_, i) => i).sort((a, b) => positions[a] - positions[b])
  for (const i of order) {
    const free = ends.findIndex(end => positions[i] - end >= TOO_CLOSE)
    lanes[i] = free < 0 ? ends.length : free
    ends[lanes[i]] = positions[i]
  }
  return lanes
}

/** All on a line from 0 to 100%, one line for each outcome. For two outcomes, one line says everything. */
export default function Spread({ claim }: { claim: Claim }) {
  const numbers = shownNumbers(claim)
  const isOfTwo = claim.outcomes.length === 2
  return (
    // For two outcomes, the table has the same numbers as text
    <div aria-hidden={isOfTwo || undefined} className="space-y-5">
      {claim.outcomes.slice(0, isOfTwo ? 1 : undefined).map((outcome, k) => {
        const all = numbers.map(({ entry }) => entry.probabilities[k] / 100)
        const lanes = lanesFor(all)
        return (
          <div key={outcome.id}>
            {!isOfTwo && (
              <p className="mb-1 text-sm font-medium wrap-anywhere text-gray-900">
                {outcome.label}
                {claim.result?.outcome === outcome.id && ` (${t('happened')})`}
              </p>
            )}
            <div className="relative mx-5 pt-4">
              <span className="absolute inset-x-0 top-7 h-2 rounded-full bg-gray-200" />
              <span
                className="bg-sun absolute top-7 h-2 rounded-full"
                style={{
                  left: `${Math.min(...all)}%`,
                  width: `${Math.max(...all) - Math.min(...all)}%`,
                }}
              />
              <ul
                aria-label={outcome.label}
                className="relative"
                style={{ height: `${2.9 * (Math.max(...lanes) + 1)}rem` }}
              >
                {numbers.map(({ person, entry }, i) => {
                  const face = faceOf(claim, person)
                  return (
                    <li
                      key={person.id}
                      style={{ left: `${all[i]}%`, top: `${2.9 * lanes[i]}rem` }}
                      className="absolute flex -translate-x-1/2 flex-col items-center"
                    >
                      <Face
                        person={person.isYou ? null : face.person}
                        isGuest={face.isGuest}
                        className="size-8 text-[0.65rem] ring-2 ring-white"
                      />
                      <span className="sr-only">{person.name}</span>
                      <span className="text-xs text-gray-900 tabular-nums">
                        {percent(entry.probabilities[k])}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
            <p className="flex justify-between gap-4 text-xs text-gray-600">
              <span className="min-w-0 truncate">{isOfTwo ? claim.outcomes[1].label : '0%'}</span>
              <span className="min-w-0 truncate">{isOfTwo ? outcome.label : '100%'}</span>
            </p>
          </div>
        )
      })}
    </div>
  )
}
