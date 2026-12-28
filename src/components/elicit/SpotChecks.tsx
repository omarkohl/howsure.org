import { t } from '../../i18n'
import { useEffect, useId, useRef } from 'react'
import {
  spotCheckProblems,
  type SpotCheck,
  type SpotCheckAnswer,
} from '../../domain/elicitation/comparisons'
import ListFixes from './ListFixes'
import { spotChecksOf, type MultiRunData } from '../../storage/multiRun'
import { Button } from '../../ui'

interface SpotChecksProps {
  run: MultiRunData
  /** Put the cursor on the question on arrival (after the user acted, not on a plain load). */
  focusOnShow: boolean
  onChange: (run: MultiRunData) => void
  onStartAgain: () => void
}

/**
 * The spot checks that the outcomes are disjoint and exhaustive: a few random pairs and one
 * completeness check, not every combination. A problem is said plainly: the tool is the wrong
 * one for overlapping or incomplete outcomes. Nothing stops the user from keeping such a
 * list, but the numbers then carry a notice that they mean nothing.
 */
export default function SpotChecks({ run, focusOnShow, onChange, onStartAgain }: SpotChecksProps) {
  const labelOf = (id: string) => run.outcomes.items.find(o => o.id === id)?.label ?? id
  const asked = spotChecksOf(run.outcomes, run.seed)
  const current: SpotCheck | undefined = asked[run.checks.length]
  const problems = spotCheckProblems(run.checks)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const acted = useRef(focusOnShow)
  const headingId = useId()
  const introId = useId()
  // The heading takes the cursor for each new question and for the verdict, once the user acted
  useEffect(() => {
    if (acted.current) headingRef.current?.focus()
  }, [run.checks.length])

  const changeOutcomes = () =>
    onChange({
      ...run,
      phase: 'discover',
      checks: [],
      kept: false,
      reviewing: false,
      replaced: null,
    })

  /** Always a way out: back to the list, or to the beginning. */
  const exits = (
    <div className="flex flex-wrap gap-3">
      <Button onClick={changeOutcomes}>{t('Change the outcomes')}</Button>
      <Button onClick={onStartAgain}>{t('Start again')}</Button>
    </div>
  )

  const answer = (a: SpotCheckAnswer) => {
    acted.current = true
    const checks = [...run.checks, a]
    // Finished and clean: on to the sketch. Finished with a problem: the verdict screen
    const clean = checks.length === asked.length && spotCheckProblems(checks).length === 0
    onChange({
      ...run,
      checks,
      phase: clean ? 'sketch' : 'check',
      reviewing: false,
      replaced: null,
    })
  }

  if (!current) {
    // Every check is answered and something is wrong
    return (
      <div className="mt-4 max-w-2xl space-y-4" aria-labelledby={headingId} role="group">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-semibold text-gray-900 focus:outline-none"
        >
          {t('This list has a problem')}
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-gray-800">
          {problems.map((p, i) => (
            <li key={i}>
              {p.type === 'overlap'
                ? t('“{labelOf}” and “{labelOf2}” can both happen.', {
                    labelOf: labelOf(p.first),
                    labelOf2: labelOf(p.second),
                  })
                : t('It could turn out to be none of these.')}
              <ListFixes run={run} problem={p} onChange={onChange} />
            </li>
          ))}
        </ul>
        <p className="text-gray-700">
          {t(
            'This is the wrong tool for outcomes that overlap or leave something out: their probabilities cannot add up to 100%. Fix the list, and the numbers will mean something. If you keep it as it is, the numbers carry a notice that they mean nothing.'
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            look="primary"
            onClick={() =>
              onChange({
                ...run,
                phase: 'discover',
                checks: [],
                kept: false,
                reviewing: true,
                replaced: null,
              })
            }
          >
            {t('Change the outcomes')}
          </Button>
          <Button
            onClick={() => {
              acted.current = true
              onChange({ ...run, phase: 'sketch', kept: true })
            }}
          >
            {t('Keep them as they are')}
          </Button>
          <Button onClick={onStartAgain}>{t('Start again')}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-4 max-w-2xl space-y-4" aria-labelledby={headingId} role="group">
      <p id={introId} className="text-sm text-gray-600">
        {t(
          'Check {value} of {length}. The outcomes must not overlap, and together they must cover everything that could happen.',
          { value: run.checks.length + 1, length: asked.length }
        )}
      </p>
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        aria-describedby={introId}
        className="text-xl font-semibold text-gray-900 focus:outline-none"
      >
        {current.type === 'pair'
          ? t('Can “{labelOf}” and “{labelOf2}” both happen?', {
              labelOf: labelOf(current.first),
              labelOf2: labelOf(current.second),
            })
          : t('Could it turn out to be none of these?')}
      </h2>
      <div className="flex flex-wrap gap-3">
        {current.type === 'pair' ? (
          <>
            <Button
              onClick={() =>
                answer({
                  type: 'pair',
                  first: current.first,
                  second: current.second,
                  bothCanHappen: false,
                })
              }
            >
              {t('No, only one can happen')}
            </Button>
            <Button
              onClick={() =>
                answer({
                  type: 'pair',
                  first: current.first,
                  second: current.second,
                  bothCanHappen: true,
                })
              }
            >
              {t('Yes, both can happen')}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => answer({ type: 'completeness', couldBeNone: false })}>
              {t('No, one of these will happen')}
            </Button>
            <Button onClick={() => answer({ type: 'completeness', couldBeNone: true })}>
              {t('Yes, it could')}
            </Button>
          </>
        )}
      </div>
      {exits}
    </div>
  )
}
