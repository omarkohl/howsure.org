import { useState } from 'react'
import type { components } from './api-types'
import { percent } from './claims'
import { CopyNote } from './notes'
import { comparedToGuess, formatScore } from './score'
import { Button, ErrorText, Page } from './ui'
import { useLoad } from './useLoad'

type Group = components['schemas']['CalibrationGroup']

/** How good the predictions of the user are. */
export default function StatsPage() {
  const loaded = useLoad('/me/stats', undefined)
  const { data, error, retry } = loaded
  return (
    <Page title="My statistics" wide>
      <CopyNote {...loaded} />
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">Loading…</p>
      ) : data.score === null || data.guess === null ? (
        <div className="mt-6 space-y-2 text-gray-700">
          <p>
            <strong className="text-gray-900">
              {data.claims} of {data.needed}
            </strong>{' '}
            finished predictions.
          </p>
          <p>
            Your score appears when {data.needed} of your predictions have a result. Before that, it
            would mostly show luck.
          </p>
        </div>
      ) : (
        <div className="gap-x-12 lg:grid lg:grid-cols-[1fr_2fr]">
          <section className="mt-6 space-y-2">
            <h2 className="text-lg font-semibold text-gray-900">Your score</h2>
            <p className="text-3xl font-bold text-gray-900">{formatScore(data.score)}</p>
            <p className="text-sm text-gray-900">{comparedToGuess(data.score, data.guess)}</p>
            <p className="text-sm text-gray-700">
              0 is perfect, 2 is the worst. A blind guess gives every outcome the same probability.
            </p>
            <p className="text-sm text-gray-700">
              This is the average Brier score of {data.claims} finished predictions. In each of
              them, a number counts for as long as you kept it.
            </p>
          </section>
          <Calibration groups={data.calibration} />
        </div>
      )}
    </Page>
  )
}

const W = 358
const H = 250
const LEFT = 40
const RIGHT = 12
const TOP = 10
const BOTTOM = 38

/** Decimals would look more exact than a few predictions can be. */
const roughly = (hundredths: number) => percent(Math.round(hundredths / 100) * 100)

const x = (hundredths: number) => LEFT + (hundredths / 10000) * (W - LEFT - RIGHT)
const y = (hundredths: number) => TOP + (1 - hundredths / 10000) * (H - TOP - BOTTOM)

function Calibration({ groups }: { groups: Group[] }) {
  const [active, setActive] = useState<number | null>(null)
  return (
    <section className="mt-8 min-w-0 space-y-3 lg:mt-6">
      <h2 className="text-lg font-semibold text-gray-900">Do things happen as often as you say?</h2>
      {groups.length === 0 ? (
        <p className="text-sm text-gray-700">
          Your numbers are spread out too much to tell yet. This needs at least three predictions
          with similar numbers.
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-700">
            On the line, things you called 70% likely happened 70% of the time. Below it, they
            happened less often than you said, above it more often.
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full max-w-lg"
            role="img"
            aria-label="What you said against what happened. The table below has the same numbers."
          >
            {[0, 5000, 10000].map(v => (
              <g key={v} fontSize="11" fill="#4b5563">
                <line x1={x(0)} x2={x(10000)} y1={y(v)} y2={y(v)} stroke="#e5e7eb" />
                <text x={LEFT - 6} y={y(v) + 4} textAnchor="end">
                  {percent(v)}
                </text>
                <text x={x(v)} y={H - 22} textAnchor={v === 10000 ? 'end' : 'middle'}>
                  {percent(v)}
                </text>
              </g>
            ))}
            <text x={x(5000)} y={H - 6} textAnchor="middle" fontSize="11" fill="#4b5563">
              You said
            </text>
            <text x={x(0) + 6} y={TOP + 14} fontSize="11" fill="#4b5563">
              It happened
            </text>
            <line
              x1={x(0)}
              y1={y(0)}
              x2={x(10000)}
              y2={y(10000)}
              stroke="#4b5563"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            {groups.map(g => (
              <g
                key={g.from}
                onPointerEnter={() => setActive(g.from)}
                onPointerLeave={() => setActive(null)}
              >
                <circle cx={x(g.said)} cy={y(g.happened)} r="14" fill="transparent" />
                <circle
                  cx={x(g.said)}
                  cy={y(g.happened)}
                  r={g.from === active ? 7 : 5}
                  fill="#257de0"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </g>
            ))}
          </svg>
          <table className="w-full max-w-lg text-sm text-gray-900">
            <caption className="sr-only">What you said against what happened</caption>
            <thead>
              <tr className="border-b border-gray-300 text-gray-600">
                {['Your numbers', 'On average', 'Happened', 'Predictions'].map((name, i) => (
                  <th
                    key={name}
                    scope="col"
                    className={`py-1 font-normal ${i ? 'text-right' : 'text-left'}`}
                  >
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {groups.map(g => (
                <tr
                  key={g.from}
                  onPointerEnter={() => setActive(g.from)}
                  onPointerLeave={() => setActive(null)}
                  className={`border-b border-gray-200 ${g.from === active ? 'bg-blue-50' : ''}`}
                >
                  <th scope="row" className="py-1 text-left font-normal">
                    {g.from / 100}–{percent(g.to)}
                  </th>
                  <td className="py-1 text-right">{roughly(g.said)}</td>
                  <td className="py-1 text-right">{roughly(g.happened)}</td>
                  <td className="py-1 text-right">{g.claims}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-600">
            With two outcomes, “Yes 8%” counts as “No 92%”. If you changed your mind, each number
            counts for as long as you kept it. Groups with fewer than 3 predictions are left out.
          </p>
        </>
      )}
    </section>
  )
}
