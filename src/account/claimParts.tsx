import { percent, type Claim, type Person } from './claims'

/** Circle, square, triangle and diamond, all around 0,0 and about as large as a circle of radius 1. */
const SHAPES = [
  'M-1 0A1 1 0 1 1 1 0A1 1 0 1 1 -1 0Z',
  'M-.9 -.9H.9V.9H-.9Z',
  'M0 -1.2L1.15 .85H-1.15Z',
  'M0 -1.25L1.25 0L0 1.25L-1.25 0Z',
]

/** The mark of a person in an SVG. */
export function Mark({ person, x, y, r }: { person: Person; x: number; y: number; r: number }) {
  return (
    <path
      d={SHAPES[person.shape % SHAPES.length]}
      transform={`translate(${x} ${y}) scale(${r})`}
      fill={person.color}
      stroke="#ffffff"
      strokeWidth="2"
      vectorEffect="non-scaling-stroke"
    />
  )
}

/** A person with their mark. */
export function Name({ person }: { person: Person }) {
  return (
    <span className="inline-flex items-center gap-1">
      <svg aria-hidden="true" viewBox="-8 -8 16 16" className="h-4 w-4 shrink-0">
        <Mark person={person} x={0} y={0} r={6} />
      </svg>
      {person.name}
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
