import { t } from '../i18n'
import { useState } from 'react'
import { percent } from './claims'
import type { Group } from './stats'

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

/** Whether things happen as often as the user says. */
export default function Calibration({
  groups,
  name,
}: {
  groups: Group[]
  /** Null: of the user */
  name: string | null
}) {
  const [active, setActive] = useState<number | null>(null)
  return (
    <section className="min-w-0 space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">
        {name === null
          ? t('Do things happen as often as you say?')
          : t('Do things happen as often as {name} says?', { name })}
      </h2>
      {groups.length === 0 ? (
        <p className="text-sm text-gray-700">
          {t(
            'The numbers are spread out too much to tell yet. This needs at least three results with similar numbers.'
          )}
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-700">
            {t(
              'On the line, things called 70% likely happened 70% of the time. Below it, they happened less often than that, above it more often.'
            )}
          </p>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full max-w-lg"
            role="img"
            aria-label={t(
              'What was said against what happened. The table below has the same numbers.'
            )}
          >
            {[0, 5000, 10000].map(v => (
              <g key={v} fontSize="11" fill="#5f4f3a">
                <line x1={x(0)} x2={x(10000)} y1={y(v)} y2={y(v)} stroke="#ecdfc2" />
                <text x={LEFT - 6} y={y(v) + 4} textAnchor="end">
                  {percent(v)}
                </text>
                <text x={x(v)} y={H - 22} textAnchor={v === 10000 ? 'end' : 'middle'}>
                  {percent(v)}
                </text>
              </g>
            ))}
            <text x={x(5000)} y={H - 6} textAnchor="middle" fontSize="11" fill="#5f4f3a">
              {t('Said')}
            </text>
            <text x={x(0) + 6} y={TOP + 14} fontSize="11" fill="#5f4f3a">
              {t('It happened')}
            </text>
            <line
              x1={x(0)}
              y1={y(0)}
              x2={x(10000)}
              y2={y(10000)}
              stroke="#5f4f3a"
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
                  fill="#0b5563"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </g>
            ))}
          </svg>
          <table className="w-full max-w-lg text-sm text-gray-900">
            <caption className="sr-only">{t('What was said against what happened')}</caption>
            <thead>
              <tr className="border-b border-gray-300 text-gray-600">
                {[t('Numbers'), t('On average'), t('Happened'), t('Results')].map((name, i) => (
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
            {t('With two outcomes, “Yes 8%” counts as “No 92%”.')}{' '}
            {name === null &&
              `${t('If you changed your mind, each number counts for as long as you kept it.')} `}
            {t('Groups with fewer than 3 results are left out.')}
          </p>
        </>
      )}
    </section>
  )
}
