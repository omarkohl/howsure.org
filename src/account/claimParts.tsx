import { t } from '../i18n'
import { countsFor, inTimes, percent, type Claim, type Entry, type Person } from './claims'

/** Circle, square, triangle and diamond, all around 0,0 and about as large as a circle of radius 1. */
const SHAPES = [
  'M-1 0A1 1 0 1 1 1 0A1 1 0 1 1 -1 0Z',
  'M-.9 -.9H.9V.9H-.9Z',
  'M0 -1.2L1.15 .85H-1.15Z',
  'M0 -1.25L1.25 0L0 1.25L-1.25 0Z',
]

/** The mark of a person in an SVG. A hollow one is for a number that the others do not see. */
export function Mark({
  person,
  x,
  y,
  r,
  hollow = false,
}: {
  person: Person
  x: number
  y: number
  r: number
  hollow?: boolean
}) {
  return (
    <path
      d={SHAPES[person.shape % SHAPES.length]}
      transform={`translate(${x} ${y}) scale(${r})`}
      fill={hollow ? '#ffffff' : person.color}
      stroke={hollow ? person.color : '#ffffff'}
      strokeWidth="2"
      vectorEffect="non-scaling-stroke"
    />
  )
}

/** A person with their mark. */
export function Name({ person }: { person: Person }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 align-middle">
      <svg aria-hidden="true" viewBox="-8 -8 16 16" className="h-4 w-4 shrink-0">
        <Mark person={person} x={0} y={0} r={6} />
      </svg>
      <span className="min-w-0 wrap-anywhere">{person.name}</span>
    </span>
  )
}

/** The numbers of one entry, large. */
export function Numbers({
  claim,
  probabilities,
  color,
}: {
  claim: Claim
  probabilities: number[]
  color: string
}) {
  if (claim.outcomes.length === 2) {
    return (
      <p className="text-2xl font-semibold text-gray-900">
        {percent(probabilities[0])}{' '}
        <span className="text-sm font-normal wrap-anywhere text-gray-700">
          {claim.outcomes[0].label}
        </span>
      </p>
    )
  }
  return (
    <ul className="mt-1 space-y-2">
      {claim.outcomes.map((outcome, i) => (
        <li key={outcome.id} className="text-sm text-gray-900">
          <span className="flex justify-between gap-4">
            <span className="min-w-0 wrap-anywhere">{outcome.label}</span>
            <span className="self-end tabular-nums">{percent(probabilities[i])}</span>
          </span>
          <span className="mt-0.5 block h-2 bg-gray-100">
            <span
              className="block h-2 rounded-r"
              style={{ width: percent(probabilities[i]), background: color }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** When something was made whose time counts. Nobody can check what a device says, so people have to know it. */
export function Times({ receivedAt, madeAt }: { receivedAt: number; madeAt: number | null }) {
  return (
    <>
      {inTimes(receivedAt, madeAt)}
      {madeAt !== null &&
        `. ${t('The first time counts. It comes from the device, so it could be faked.')}`}
    </>
  )
}

/** Under a number of the user from after the moment at which the result was known. */
export function TooLate({ claim, entry }: { claim: Claim; entry: Entry }) {
  const own = claim.participants.find(p => p.id === entry.participant)?.kind === 'you'
  // Of somebody else, one sees more than the bets only in a group
  if (!(own || entry.round === null) || countsFor(claim, entry)) return null
  return (
    <p className="mt-1 text-sm text-gray-700">
      {entry.round === null
        ? t('Does not count: the result was known already.')
        : t('Counts for the wager, but not for your own score: the result was known already.')}
    </p>
  )
}
