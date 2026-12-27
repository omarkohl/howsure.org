import { locale } from '../i18n'
import { useState } from 'react'
import { Mark, Name } from './claimParts'
import {
  countsFor,
  countsFrom,
  formatTime,
  isPrivate,
  peopleOf,
  percent,
  type Claim,
  type Entry,
  type Person,
} from './claims'
import { dayOf, noonOf } from './days'
import { isOwn, whoSees } from './sharing'

const W = 358
const H = 190
const LEFT = 34
const RIGHT = 12
const TOP = 10
const BOTTOM = 24
/** With more lines than that, one of them stands out from the start */
const CROWD = 4

/**
 * How the numbers changed. A number stays valid until it is changed, so the lines are steps.
 */
export default function Chart({ claim }: { claim: Claim }) {
  const [outcome, setOutcome] = useState(0)
  const [active, setActive] = useState<number | null>(null)
  const [now] = useState(() => Date.now() / 1000)
  const people = peopleOf(claim)
  /** The person whose line stands out */
  const [front, setFront] = useState(
    () => (people.length > CROWD && people.find(p => p.isYou)?.id) || null
  )
  const { label } = claim.outcomes[outcome]

  // What was made without a connection arrives later than it counts
  const entries = claim.entries
    .filter(e => countsFor(claim, e))
    .sort((a, b) => countsFrom(a) - countsFrom(b))
  const lateBet = claim.entries.some(e => e.round !== null && !countsFor(claim, e)) && (
    <p className="text-sm text-gray-700">
      The numbers of the bet are not here, as the result was known before it. The bet counts all the
      same.
    </p>
  )
  if (entries.length === 0) {
    return (
      lateBet || (
        <p className="text-sm text-gray-700">The result was known before the first number.</p>
      )
    )
  }
  const inChart = people.filter(p => entries.some(e => e.participant === p.id))
  const hasSeveral = inChart.length > 1
  const isFaded = (person: Person) =>
    front !== null && inChart.some(p => p.id === front) && person.id !== front
  const outside = entries.filter(e => isPrivate(claim, e))
  const hidden = outside.find(e => isOwn(claim, e)) ?? outside[0]
  const times = [...new Set(entries.map(countsFrom))]
  const start = times[0]
  const end = endOf(claim, entries, now)
  const x = (time: number) => LEFT + ((time - start) / (end - start)) * (W - LEFT - RIGHT)
  const y = (hundredths: number) => TOP + (1 - hundredths / 10000) * (H - TOP - BOTTOM)
  const nearest = (clientX: number, svg: SVGSVGElement) => {
    const box = svg.getBoundingClientRect()
    const at = ((clientX - box.left) / box.width) * W
    return times.reduce((a, b) => (Math.abs(x(b) - at) < Math.abs(x(a) - at) ? b : a))
  }
  const [startLabel, endLabel] = axisLabels(start, end, claim.result?.knownOn)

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
          {/* The one in front is drawn last */}
          {[...people.filter(isFaded), ...people.filter(p => !isFaded(p))].map(person => {
            const points = entries
              .filter(e => e.participant === person.id)
              .map(e => ({ ...e, x: x(countsFrom(e)), y: y(e.probabilities[outcome]) }))
            if (points.length === 0) return null
            const steps = points.map((p, i) => (i ? `H${p.x}V${p.y}` : `M${p.x} ${p.y}`)).join('')
            return (
              <g key={person.id} opacity={isFaded(person) ? 0.3 : 1}>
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
                    r={countsFrom(p) === active ? 6 : 4.5}
                    hollow={isPrivate(claim, p)}
                  />
                ))}
              </g>
            )
          })}
        </svg>
        <div className="flex min-h-5 flex-wrap items-center gap-x-3 text-xs text-gray-700">
          {active !== null && <span className="font-medium">{formatTime(active)}</span>}
          {(hasSeveral || active !== null) &&
            inChart.map(person => {
              const last = entries
                .filter(e => e.participant === person.id && countsFrom(e) <= (active ?? end))
                .pop()
              const content = (
                <>
                  <Name person={person} />
                  {last && <strong>{percent(last.probabilities[outcome])}</strong>}
                </>
              )
              const look = 'inline-flex max-w-full items-center gap-1 text-left'
              return hasSeveral ? (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={person.id === front}
                  onClick={() => setFront(person.id === front ? null : person.id)}
                  className={`${look} min-h-8 cursor-pointer rounded border-b-2 focus:ring-2 focus:ring-blue-500 focus:outline-none ${person.id === front ? 'border-gray-900' : 'border-transparent'}`}
                >
                  {content}
                </button>
              ) : (
                <span key={person.id} className={look}>
                  {content}
                </span>
              )
            })}
          {hidden && (
            <span className="inline-flex items-center gap-1">
              <svg aria-hidden="true" viewBox="-8 -8 16 16" className="h-4 w-4 shrink-0">
                <Mark
                  person={people.find(p => p.id === hidden.participant)!}
                  x={0}
                  y={0}
                  r={5}
                  hollow
                />
              </svg>
              {whoSees(claim, hidden)}
            </span>
          )}
        </div>
        {hasSeveral && (
          <p className="text-xs text-gray-600">Choose a name to see that line better.</p>
        )}
      </figure>
      {lateBet}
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
            {entries.map(entry => (
              <tr key={entry.id} className="border-b border-gray-200">
                <td className="py-1">
                  {formatTime(countsFrom(entry))}
                  {claim.rounds.length > 1 && entry.round !== null && `, ${roundOf(claim, entry)}`}
                </td>
                {people.length > 1 && (
                  <td className="py-1 wrap-anywhere">
                    {people.find(p => p.id === entry.participant)!.name}
                    {isPrivate(claim, entry) && ` (${whoSees(claim, entry)})`}
                  </td>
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
 * The chart ends when the result was known. Before that, it ends on the day of the expected result, or
 * now, also if that day is so far away that everything until now would be squeezed into the first
 * quarter.
 */
function endOf(claim: Claim, entries: Entry[], now: number): number {
  if (claim.result) return claim.result.knownAt
  const start = countsFrom(entries[0])
  // The clock of the server may be ahead; and there must be something to divide by
  const present = Math.max(now, countsFrom(entries[entries.length - 1]), start + 1)
  if (!claim.expectedOn) return present
  const expected = noonOf(claim.expectedOn)
  const squeezed = entries.length > 1 && (present - start) * 4 < expected - start
  return expected > present && !squeezed ? expected : present
}

/**
 * Only as much of the date as is needed to tell both ends apart. The end of the day on which the result
 * was known is the start of the next one, which is not what the user picked.
 */
function axisLabels(start: number, end: number, knownOn = dayOf(end)): [string, string] {
  const wholeDay = dayOf(end) !== knownOn
  const from = new Date(start * 1000)
  const to = new Date((wholeDay ? noonOf(knownOn) : end) * 1000)
  if (dayOf(start) === dayOf(to.getTime() / 1000)) {
    const time = (date: Date) =>
      date.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
    return [time(from), wholeDay ? '24:00' : time(to)]
  }
  const format: Intl.DateTimeFormatOptions =
    from.getFullYear() === to.getFullYear()
      ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric' }
  return [from.toLocaleString(locale(), format), to.toLocaleString(locale(), format)]
}

function roundOf({ rounds }: Claim, { round }: Entry): string {
  const isCancelled = rounds.some(r => r.number === round && r.cancelledAt !== null)
  return `round ${round}${isCancelled ? ' (cancelled)' : ''}`
}
