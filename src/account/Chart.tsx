import { useState } from 'react'
import { Mark, Name } from './claimParts'
import { formatTime, peopleOf, percent, type Claim } from './claims'

const W = 358
const H = 190
const LEFT = 34
const RIGHT = 12
const TOP = 10
const BOTTOM = 24

/**
 * How the numbers changed. A number stays valid until it is changed, so the lines are steps.
 */
export default function Chart({ claim }: { claim: Claim }) {
  const [outcome, setOutcome] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const [now] = useState(() => Date.now() / 1000)
  const people = peopleOf(claim)
  const { label } = claim.outcomes[outcome]

  const times = [...new Set(claim.entries.map(e => e.createdAt))]
  const start = times[0]
  const end = endOf(claim, now)
  const x = (time: number) => LEFT + ((time - start) / (end - start)) * (W - LEFT - RIGHT)
  const y = (hundredths: number) => TOP + (1 - hundredths / 10000) * (H - TOP - BOTTOM)
  const nearest = (clientX: number, svg: SVGSVGElement) => {
    const box = svg.getBoundingClientRect()
    const at = ((clientX - box.left) / box.width) * W
    return times.reduce((a, b) => (Math.abs(x(b) - at) < Math.abs(x(a) - at) ? b : a))
  }
  const [startLabel, endLabel] = axisLabels(start, end)

  return (
    <>
      {claim.outcomes.length > 2 && (
        <div role="group" aria-label="Outcome" className="flex gap-2 overflow-x-auto p-1">
          {claim.outcomes.map((o, i) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={i === outcome}
              onClick={() => setOutcome(i)}
              className={`min-h-9 max-w-60 shrink-0 truncate rounded-full border px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none ${
                i === outcome
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-400 bg-white text-gray-700'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <figure className="max-w-lg">
        <figcaption className="mb-1 text-xs wrap-anywhere text-gray-600">
          Probability of “{label}”
        </figcaption>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-pan-y"
          role="img"
          aria-label={`Probability of “${label}” over time. The table below has the same numbers.`}
          onPointerDown={event => setActive(nearest(event.clientX, event.currentTarget))}
          onPointerMove={event => setActive(nearest(event.clientX, event.currentTarget))}
          // A finger leaves when it lifts: then the user starts to read
          onPointerLeave={event => event.pointerType === 'mouse' && setActive(null)}
        >
          {[0, 5000, 10000].map(v => (
            <g key={v}>
              <line x1={LEFT} x2={W - RIGHT} y1={y(v)} y2={y(v)} stroke="#e5e7eb" />
              <text x={LEFT - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#4b5563">
                {percent(v)}
              </text>
            </g>
          ))}
          <text x={LEFT} y={H - 6} fontSize="11" fill="#4b5563">
            {startLabel}
          </text>
          {endLabel !== startLabel && (
            <text x={W - RIGHT} y={H - 6} textAnchor="end" fontSize="11" fill="#4b5563">
              {endLabel}
            </text>
          )}
          {active !== null && (
            <line x1={x(active)} x2={x(active)} y1={TOP} y2={H - BOTTOM} stroke="#6b7280" />
          )}
          {people.map(person => {
            const points = claim.entries
              .filter(e => e.participant === person.id)
              .map(e => ({ ...e, x: x(e.createdAt), y: y(e.probabilities[outcome]) }))
            if (points.length === 0) return null
            const steps = points.map((p, i) => (i ? `H${p.x}V${p.y}` : `M${p.x} ${p.y}`)).join('')
            return (
              <g key={person.id}>
                <path
                  d={`${steps}H${W - RIGHT}`}
                  fill="none"
                  stroke={person.color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {points.map(p => (
                  <Mark
                    key={p.id}
                    person={person}
                    x={p.x}
                    y={p.y}
                    r={p.createdAt === active ? 6 : 4.5}
                  />
                ))}
              </g>
            )
          })}
        </svg>
        <p className="flex min-h-5 flex-wrap items-center gap-x-3 text-xs text-gray-700">
          {active !== null && <span className="font-medium">{formatTime(active)}</span>}
          {(people.length > 1 || active !== null) &&
            people.map(person => {
              const last = claim.entries
                .filter(e => e.participant === person.id && e.createdAt <= (active ?? end))
                .pop()
              return (
                <span key={person.id} className="inline-flex items-center gap-1">
                  <Name person={person} />
                  {last && <strong>{percent(last.probabilities[outcome])}</strong>}
                </span>
              )
            })}
        </p>
      </figure>
      <details className="text-sm text-gray-900">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-blue-700">
          The numbers as a table
        </summary>
        <table className="w-full">
          <caption className="sr-only">Probability of “{label}”</caption>
          <thead>
            <tr className="border-b border-gray-300 text-left text-gray-600">
              <th scope="col" className="py-1 font-normal">
                When
              </th>
              {people.length > 1 && (
                <th scope="col" className="py-1 font-normal">
                  Who
                </th>
              )}
              <th scope="col" className="py-1 text-right font-normal">
                Probability
              </th>
            </tr>
          </thead>
          <tbody>
            {claim.entries.map(entry => (
              <tr key={entry.id} className="border-b border-gray-200">
                <td className="py-1">{formatTime(entry.createdAt)}</td>
                {people.length > 1 && (
                  <td className="py-1">{people.find(p => p.id === entry.participant)!.name}</td>
                )}
                <td className="py-1 text-right tabular-nums">
                  {percent(entry.probabilities[outcome])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

/**
 * The chart ends on the day of the expected result, or now. It also ends now if that day is so far
 * away that everything until now would be squeezed into the first quarter.
 */
function endOf(claim: Claim, now: number): number {
  const start = claim.entries[0].createdAt
  // The clock of the server may be ahead; and there must be something to divide by
  const present = Math.max(now, claim.entries[claim.entries.length - 1].createdAt, start + 1)
  if (!claim.expectedOn) return present
  const expected = new Date(`${claim.expectedOn}T12:00`).getTime() / 1000
  const squeezed = claim.entries.length > 1 && (present - start) * 4 < expected - start
  return expected > present && !squeezed ? expected : present
}

/** Only as much of the date as is needed to tell both ends apart. */
function axisLabels(start: number, end: number): [string, string] {
  const from = new Date(start * 1000)
  const to = new Date(end * 1000)
  const format: Intl.DateTimeFormatOptions =
    from.toDateString() === to.toDateString()
      ? { hour: '2-digit', minute: '2-digit' }
      : from.getFullYear() === to.getFullYear()
        ? { day: 'numeric', month: 'short' }
        : { day: 'numeric', month: 'short', year: 'numeric' }
  return [from.toLocaleString('en-GB', format), to.toLocaleString('en-GB', format)]
}
