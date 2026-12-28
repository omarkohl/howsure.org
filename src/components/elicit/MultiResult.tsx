import { plural, t } from '../../i18n'
import { useContext, useEffect, useId, useRef, useState, type RefObject } from 'react'
import Decimal from 'decimal.js'
import {
  adjustmentGap,
  defaultAdjusted,
  describeBand,
  describeGap,
  parsePercent,
} from '../../domain/elicitation/format'
import { canBet, describeTotal, mergeOffer, totalState } from '../../domain/elicitation/insights'
import { formatPercent } from '../../domain/elicitation/logOdds'
import { multiResult } from '../../domain/elicitation/multiResult'
import { multiTrace } from '../../domain/elicitation/multiTrace'
import type { MultiRun } from '../../domain/elicitation/multiRun'
import KeptNotice from './KeptNotice'
import ShareLinks from './ShareLinks'
import PercentList from './PercentList'
import { ResultTargets, type ResultTarget } from './resultTargets'
import { Button } from '../../ui'

/** One outcome of a bet: its number, and the range the answers gave for it. */
export interface BetItem {
  label: string
  percent: string
  range: string
}

interface MultiResultProps {
  claim: string
  run: MultiRun
  stopped: boolean
  /** The user kept outcomes that overlap or leave something out: the numbers carry a notice. */
  kept: boolean
  headingRef: RefObject<HTMLHeadingElement | null>
  /** The user's own numbers (percent as typed) by row id; missing ones start at the best single number. */
  adjusted: Record<string, string>
  onAdjusted: (adjusted: Record<string, string>) => void
  /** Outcomes merged into "Everything else" (a view). Without `onMerged` no merge is offered. */
  merged?: string[]
  onMerged?: (ids: string[]) => void
  /** Hand these outcomes and the user's numbers (they add up to 100%) over to a target. */
  onBet?: (items: BetItem[], target: ResultTarget) => void
  /** The invite link for a friend to rate the same outcomes. */
  invite?: () => string
  /** The link to this result (the answers and all). */
  resultLink?: () => string
  /** Someone else's result, opened from a link: read-only, with a way to rate the same outcomes. */
  sharedBy?: { onElicitOwn: () => void; kind: 'categorical' | 'continuous' }
  onStartAgain: () => void
}

/**
 * The result of a claim with several outcomes: per outcome a band on its probability (the
 * headline), a point estimate (the band's log-odds midpoint) and where the number comes from;
 * what does not fit together, flagged and never rescaled; insights. [NEEDS PROTOTYPE]
 */
export default function MultiResult({
  claim,
  run,
  stopped,
  kept,
  headingRef,
  adjusted,
  onAdjusted,
  merged = [],
  onMerged,
  onBet,
  invite,
  resultLink,
  sharedBy,
  onStartAgain,
}: MultiResultProps) {
  const other = sharedBy !== undefined
  const { rows, flags, insights } = multiResult(run, merged)
  const offer =
    onMerged && merged.length === 0
      ? mergeOffer(rows.map(r => ({ id: r.id, label: r.label, estimate: r.central })))
      : null
  const trace = multiTrace(run, adjusted, merged, other)
  const label = (id: string) => run.outcomes.find(o => o.id === id)?.label ?? id

  // Merging and undoing swap one button for the other: the cursor follows
  const undoRef = useRef<HTMLButtonElement>(null)
  const offerRef = useRef<HTMLDivElement>(null)
  const focusAfter = useRef<'undo' | 'offer' | null>(null)
  useEffect(() => {
    const target = focusAfter.current
    if (!target) return
    focusAfter.current = null
    ;(target === 'undo' ? undoRef.current : (offerRef.current ?? headingRef.current))?.focus()
  })

  // The user's own numbers start at the best single number, or the sketch where there is none
  const own = Object.fromEntries(
    rows.map(r => [
      r.id,
      adjusted[r.id] ??
        Decimal.min(
          Decimal.max(new Decimal(defaultAdjusted(r.central)), new Decimal('0.01')),
          new Decimal('99.99')
        ).toString(),
    ])
  )
  const notes = Object.fromEntries(
    rows.flatMap(r => {
      // untouched starting values are not "set" by the user: no remark on them
      const value = adjusted[r.id] === undefined ? null : parsePercent(own[r.id])
      if (value === null) return []
      const band = { lo: r.lo.lte(0) ? null : r.lo, hi: r.hi.gte(1) ? null : r.hi }
      return [[r.id, describeGap(adjustmentGap(new Decimal(value).div(100), band))]]
    })
  )
  const targets = useContext(ResultTargets)
  // Handed over only at exactly 100%: otherwise it points to Normalize, which the user presses
  const normalizeRef = useRef<HTMLButtonElement>(null)
  const betHintId = useId()
  // The hint belongs to the numbers it was said about: once they change it is gone
  const ownKey = JSON.stringify(own)
  const [hint, setHint] = useState<{ text: string; key: string } | null>(null)
  const betHint = hint && hint.key === ownKey ? hint.text : null
  const bet = (target: ResultTarget) => {
    const say = (text: string) => setHint({ text, key: ownKey })
    const parsed = rows.map(r => parsePercent(own[r.id]))
    if (parsed.some(p => p === null)) {
      say(
        t('Some of your numbers are not percentages yet. Fix them, then {then}.', {
          then: t(target.then),
        })
      )
      return
    }
    const values = parsed.map(p => new Decimal(p!))
    if (!canBet(values)) {
      const gap = describeTotal(totalState(values))
      say(
        t('Your numbers are not at 100% yet ({gap}). Press Normalize, or fix them, then {then}.', {
          gap: gap ?? '',
          then: t(target.then),
        })
      )
      normalizeRef.current?.focus()
      return
    }
    setHint(null)
    onBet?.(
      rows.map((r, i) => ({
        label: r.label,
        percent: parsed[i]!,
        range: describeBand({ lo: r.lo.lte(0) ? null : r.lo, hi: r.hi.gte(1) ? null : r.hi }),
      })),
      target
    )
  }
  return (
    <section aria-labelledby="result-heading" className="mt-6 max-w-2xl space-y-5">
      <h2
        id="result-heading"
        ref={headingRef}
        tabIndex={-1}
        className="text-xl font-semibold text-gray-900 focus:outline-none"
      >
        {other ? t('Their result') : t('Your result')}
      </h2>
      {other && (
        <p role="note" className="rounded-lg bg-blue-50 p-3 text-sm text-gray-800">
          {t(
            'This is someone else’s result, opened from a link. Where it says “you”, it means the person who shared it. Nothing here can be changed.'
          )}
        </p>
      )}
      <p className="text-gray-700">{t('“{text}”', { text: claim })}</p>
      {kept && <KeptNotice />}
      {stopped && (
        <p className="text-gray-700">
          {other
            ? t('Stopped early, so some outcomes are still rough guesses.')
            : t('You stopped early, so some outcomes are still rough guesses.')}
        </p>
      )}

      <ul aria-label={t('Result per outcome')} className="space-y-2">
        {rows.map(r => (
          <li key={r.id} className="rounded-md bg-gray-50 px-3 py-2">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium text-gray-900">{r.label}</span>
              <span className="text-lg font-semibold text-gray-900">
                {describeBand({
                  lo: r.lo.lte(0) ? null : r.lo,
                  hi: r.hi.gte(1) ? null : r.hi,
                })}
                {r.widened && (
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    {t('(range widened)')}
                  </span>
                )}
              </span>
            </div>
            <div className="text-sm text-gray-700">
              {r.estimate
                ? t('Best single number: about {value}', { value: formatPercent(r.estimate) })
                : t('No single number yet: the range has no upper or lower end.')}
            </div>
            <div className="text-sm text-gray-600">
              {r.provenance.source === 'first-guess'
                ? other
                  ? t('From the first guess')
                  : t('From your first guess')
                : plural(r.provenance.count, 'From 1 answer', 'From {n} answers')}
            </div>
          </li>
        ))}
      </ul>

      {flags.length > 0 && (
        <div role="note" className="rounded-lg bg-amber-50 p-3 text-sm text-gray-900">
          <p className="font-medium">
            {other
              ? t('Some of the answers do not fit together')
              : t('Some of your answers do not fit together')}
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {flags.map(f => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="mt-1">{t('Nothing was rescaled: the ranges just got wider.')}</p>
        </div>
      )}

      {insights.length > 0 && (
        <ul aria-label={t('Insights')} className="list-disc space-y-1 pl-5 text-gray-800">
          {insights.map(i => (
            <li key={i.text}>{i.text}</li>
          ))}
        </ul>
      )}

      {offer && onMerged && (
        <div
          ref={offerRef}
          tabIndex={-1}
          role="group"
          aria-label={t('Merge rare outcomes')}
          className="rounded-lg bg-blue-50 p-3 focus:outline-none"
        >
          <p className="text-sm text-gray-800">
            {t(
              '{value} are each very unlikely (together about {value2}). You can merge them into “Everything else”; nothing is merged unless you choose to. Merging, and undoing it, resets your own numbers below.',
              { value: offer.ids.map(label).join(', '), value2: formatPercent(offer.combined) }
            )}
          </p>
          <div className="mt-2">
            <Button
              onClick={() => {
                focusAfter.current = 'undo'
                onMerged(offer.ids)
              }}
            >
              {t('Merge them into “Everything else”')}
            </Button>
          </div>
        </div>
      )}
      {merged.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-800">
          <span>{t('Some outcomes are merged into “Everything else”.')}</span>
          {onMerged && (
            <Button
              ref={undoRef}

              onClick={() => {
                focusAfter.current = 'offer'
                onMerged([])
              }}
            >
              {t('Undo the merge')}
            </Button>
          )}
        </div>
      )}

      {other ? (
        <SharedOwnNumbers rows={rows} adjusted={adjusted} />
      ) : (
        <section aria-labelledby="own-heading" className="space-y-3">
          <h3 id="own-heading" className="text-lg font-semibold text-gray-900">
            {t('Your own numbers')}
          </h3>
          <p className="text-sm text-gray-700">
            {t(
              'They start at the best single number. Change any you know better; they should add up to 100%, and Normalize scales them if you want that.'
            )}
          </p>
          <PercentList
            listLabel={t('Your own numbers')}
            rows={rows.map(r => ({ id: r.id, label: r.label }))}
            values={own}
            onChange={onAdjusted}
            notes={notes}
            normalizeRef={normalizeRef}
          />
          {onBet && (
            <div>
              <div className="flex flex-wrap gap-3">
                {targets.map((target, i) => (
                  <Button
                    key={t(target.label)}

                    look={i === 0 ? 'primary' : 'secondary'}
                    onClick={() => bet(target)}
                    aria-describedby={betHint ? betHintId : undefined}
                  >
                    {target.label}
                  </Button>
                ))}
              </div>
              {betHint && (
                <p id={betHintId} role="alert" className="mt-2 text-sm text-gray-800">
                  {betHint}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {invite && !other && <ShareLinks invite={invite} result={resultLink} />}

      <details className="rounded-lg border border-gray-200 p-3">
        <summary className="cursor-pointer text-sm font-medium text-gray-800">
          {other
            ? t('Show the full trace of the answers')
            : t('Show the full trace of your answers')}
        </summary>
        <p className="mt-3 text-sm text-gray-800">
          {t(
            other
              ? 'Started from the first guess: {numbers}.'
              : 'You started from your first guess: {numbers}.',
            { numbers: trace.start.map(s => `${s.label} ${s.chance}`).join(', ') }
          )}
        </p>
        {trace.steps.length === 0 ? (
          <p className="mt-3 text-sm text-gray-700">{t('No question was answered.')}</p>
        ) : (
          <ol aria-label={t('Answers')} className="mt-3 space-y-3">
            {trace.steps.map(step => (
              <li key={step.index} className="text-gray-800">
                <p>
                  <span className="font-medium">
                    {t('Answer {value}.', { value: step.index + 1 })}
                  </span>{' '}
                  {step.question} {step.answer}.
                </p>
                <p className="text-sm">{step.implication}</p>
                {step.rangeAfter && <p className="text-sm text-gray-600">{step.rangeAfter}</p>}
              </li>
            ))}
          </ol>
        )}
        {trace.adjustments.length > 0 && (
          <ul
            aria-label={t('Your own numbers against the answers')}
            className="mt-3 space-y-2 border-t border-gray-200 pt-3 text-gray-800"
          >
            {trace.adjustments.map(a => (
              <li key={a.label}>
                {t(
                  other
                    ? '{label}: the answers implied {implied}. They then set it to {adjusted}%.'
                    : '{label}: your answers implied {implied}. You then set it to {adjusted}%.',
                  { label: a.label, implied: a.implied, adjusted: a.adjusted }
                )}{' '}
                {a.gap}
              </li>
            ))}
          </ul>
        )}
      </details>

      {sharedBy ? (
        <div className="border-t border-gray-200 pt-5">
          <Button look="primary" onClick={sharedBy.onElicitOwn}>
            {sharedBy.kind === 'continuous'
              ? t('Rate the same ranges yourself')
              : t('Rate the same outcomes yourself')}
          </Button>
        </div>
      ) : (
        <div className="border-t border-gray-200 pt-5">
          <p className="mb-2 text-gray-700">{t('Done with this claim?')}</p>
          <Button look="primary" onClick={onStartAgain}>
            {t('Start a new claim')}
          </Button>
        </div>
      )}
    </section>
  )
}

/** The numbers the sharer set themselves, as text: nothing to edit in someone else's result. */
function SharedOwnNumbers({
  rows,
  adjusted,
}: {
  rows: { id: string; label: string }[]
  adjusted: Record<string, string>
}) {
  const set = rows.filter(r => adjusted[r.id] !== undefined)
  if (set.length === 0) return null
  return (
    <section aria-labelledby="their-own-heading" className="space-y-2">
      <h3 id="their-own-heading" className="text-lg font-semibold text-gray-900">
        {t('Their own numbers')}
      </h3>
      <ul aria-label={t('Their own numbers')} className="space-y-1 text-gray-800">
        {set.map(r => (
          <li key={r.id}>
            {r.label}: {adjusted[r.id]}%
          </li>
        ))}
      </ul>
    </section>
  )
}
