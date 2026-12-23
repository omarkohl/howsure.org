import { percent, type Claim } from './claims'

export function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ background: color }}
    />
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
