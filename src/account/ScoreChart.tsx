import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useState, type ReactNode } from 'react'
import { formatDay } from './claims'
import { formatScore } from './score'
import { WINDOW, type Scored } from './stats'

const W = 358
const H = 238
const LEFT = 40
const RIGHT = 12
const TOP = 14
const BOTTOM = 26

const LINE = '#0b5563'
/** Single results are only the background of the average. */
const DOT = '#d99a2b'
const TEXT = '#5f4f3a'

/** With fewer dots there is nothing to see. */
export const LEAST_DOTS = 3

/** Whether the user gets better: each result, and the average of the last ones. Up is better. */
export default function ScoreChart({
  scored,
  averages,
  guess,
  name,
}: {
  scored: Scored[]
  averages: number[]
  guess: number
  /** Null: of the user */
  name: string | null
}) {
  const [active, setActive] = useState<number | null>(null)
  // The scale ends below the worst score, at a multiple of 0.5
  const worst = Math.max(1, Math.ceil(Math.max(...scored.map(c => c.score)) * 2) / 2)
  const ticks = Array.from({ length: worst * 2 + 1 }, (_, i) => i / 2)
  const last = scored.length - 1
  // One step for each result: most people enter many on one day and then none for weeks
  const x = (i: number) => LEFT + 6 + (i / last) * (W - LEFT - RIGHT - 12)
  const y = (score: number) => TOP + (score / worst) * (H - TOP - BOTTOM)
  const nearest = (clientX: number, svg: SVGSVGElement) => {
    const box = svg.getBoundingClientRect()
    const at = ((clientX - box.left) / box.width) * W
    const i = Math.round(((at - x(0)) / (x(last) - x(0))) * last)
    return Math.min(last, Math.max(0, i))
  }
  const shown = active === null || active > last ? null : active
  return (
    <section className="min-w-0 space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">
        {name === null ? t('Do you get better?') : t('Does {name} get better?', { name })}
      </h2>
      <p className="text-sm text-gray-700">
        {t(
          'The higher, the better: 0 is perfect. The results are in the order in which they were known.'
        )}
      </p>
      <figure className="max-w-lg">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-pan-y"
          role="img"
          aria-label={t(
            'The scores, one result after the other. The table with the same wagers and predictions has the numbers.'
          )}
          onPointerDown={event => setActive(nearest(event.clientX, event.currentTarget))}
          onPointerMove={event => setActive(nearest(event.clientX, event.currentTarget))}
          onPointerLeave={event => event.pointerType === 'mouse' && setActive(null)}
        >
          {ticks.map(tick => (
            <g key={tick}>
              <line x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} stroke="#ecdfc2" />
              <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" fontSize="11" fill={TEXT}>
                {tick.toFixed(1)}
              </text>
            </g>
          ))}
          <text x={LEFT} y={H - 10} fontSize="11" fill={TEXT}>
            {formatDay(scored[0].knownOn)}
          </text>
          <text x={W - RIGHT} y={H - 10} textAnchor="end" fontSize="11" fill={TEXT}>
            {formatDay(scored[last].knownOn)}
          </text>
          <line
            x1={LEFT}
            x2={W - RIGHT}
            y1={y(guess)}
            y2={y(guess)}
            stroke={TEXT}
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {shown !== null && (
            <line x1={x(shown)} x2={x(shown)} y1={TOP} y2={H - BOTTOM} stroke="#77654a" />
          )}
          {scored.map((claim, i) => (
            <circle
              key={claim.id}
              cx={x(i)}
              cy={y(claim.score)}
              r={i === shown ? 6 : 4}
              fill={DOT}
              stroke="#ffffff"
              strokeWidth="2"
            />
          ))}
          <polyline
            points={averages.map((average, i) => `${x(i)},${y(average)}`).join(' ')}
            fill="none"
            stroke={LINE}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        {/* As high as two lines, so that nothing below it jumps */}
        <figcaption className="min-h-10 text-xs text-gray-700">
          {shown !== null ? (
            <>
              <Trans
                text="{claim}{day} · average {value}"
                claim={
                  <strong className="line-clamp-1 wrap-anywhere text-gray-900">
                    {formatScore(scored[shown].score)} · {scored[shown].text}
                  </strong>
                }
                day={formatDay(scored[shown].knownOn)}
                value={formatScore(averages[shown])}
              />
            </>
          ) : (
            <span className="flex flex-wrap gap-x-4">
              <Key mark={<circle cx="8" cy="6" r="4" fill={DOT} />}>{t('one result')}</Key>
              <Key mark={<Stroke color={LINE} />}>
                {t('average of the last {WINDOW}', { WINDOW })}
              </Key>
              <Key mark={<Stroke color={TEXT} dashed />}>
                {t('blind guess: {value}', { value: formatScore(guess) })}
              </Key>
            </span>
          )}
        </figcaption>
      </figure>
    </section>
  )
}

const Stroke = ({ color, dashed = false }: { color: string; dashed?: boolean }) => (
  <line
    x2="16"
    y1="6"
    y2="6"
    stroke={color}
    strokeWidth="2"
    strokeDasharray={dashed ? '4 3' : ''}
  />
)

const Key = ({ mark, children }: { mark: ReactNode; children: ReactNode }) => (
  <span className="inline-flex items-center gap-1.5">
    <svg aria-hidden="true" viewBox="0 0 16 12" className="h-3 w-4 shrink-0">
      {mark}
    </svg>
    <span>{children}</span>
  </span>
)
