import Trans from '../../i18n/Trans'
import { plural, t } from '../../i18n'
import { useEffect, useRef, type ReactNode } from 'react'
import type { Choice } from '../../domain/elicitation/bandRule'
import { ARM } from './questionStyles'
import { describeLotteryWin } from '../../domain/elicitation/lottery'
import ReferenceLottery from './ReferenceLottery'
import type { FlowQuestion } from './runFlow'
import { Button } from '../../ui'

interface QuestionScreenProps {
  claim: string
  /** The stake as the user entered it ("20 EUR"), or null if none is remembered. */
  stake: string | null
  question: FlowQuestion
  /** "Approx. N questions left"; null hides the line. */
  questionsLeft: { count: number; longer: boolean } | null
  /** Move focus to the question heading (after an answer, not on a plain reload). */
  focusOnShow: boolean
  onAnswer: (choice: Choice) => void
  onStop: () => void
  /**
   * What the statement arm says after "Win the prize if" and a line above the arms, for claims
   * that are not a single true-or-false statement (an outcome among several).
   */
  statement?: { arm: ReactNode; lead: ReactNode }
}

/**
 * One comparison: win the prize if the claim is true (or, for a check on the other
 * side, if it is false), or win the same prize if the lottery wins: a spinner landing in the
 * shaded part, or (for chances under 10% or over 90%) a ball drawn at random being a winning one.
 * The three answers are the two arms and "I can't separate these". Both arms read
 * the same whichever side is asked about, so nothing hints at why a question comes.
 * No band is shown while the run goes on. [NEEDS PROTOTYPE]
 */
export default function QuestionScreen({
  claim,
  stake,
  question,
  questionsLeft,
  focusOnShow,
  onAnswer,
  onStop,
  statement,
}: QuestionScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const prize = stake ? t('Win {stake}', { stake }) : t('Win the prize')

  // One key per question shown, so the effect runs when the question changes, not on every render
  const questionKey = `${question.wedge.toString()}:${question.frame}:${question.armOrder}`
  useEffect(() => {
    if (focusOnShow) headingRef.current?.focus()
  }, [focusOnShow, questionKey])

  const statementArm = (
    <button key="statement" type="button" onClick={() => onAnswer('claim')} className={ARM}>
      {statement ? (
        <span>
          <Trans text="{prize} if {arm}" prize={prize} arm={statement.arm} />
        </span>
      ) : (
        <span>
          <Trans
            text="{prize} if this is {strong}: {span}"
            prize={prize}
            strong={<strong>{question.frame === 'claim' ? t('true') : t('false')}</strong>}
            span={
              <span className="mt-1 block font-semibold">{t('“{text}”', { text: claim })}</span>
            }
          />
        </span>
      )}
    </button>
  )
  const spinnerArm = (
    <button key="spinner" type="button" onClick={() => onAnswer('wedge')} className={ARM}>
      <span>
        {t('{prize} if {describeLotteryWin}', {
          prize,
          describeLotteryWin: describeLotteryWin(question.wedge),
        })}
      </span>
      <ReferenceLottery probability={question.wedge} />
    </button>
  )

  return (
    <section aria-labelledby="question-heading" className="mt-6">
      <h2
        id="question-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mb-4 text-xl font-semibold text-gray-900 focus:outline-none"
      >
        {t('Which would you rather have?')}
      </h2>

      {statement && <div className="mb-4 text-gray-700">{statement.lead}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        {question.armOrder === 'claim-first'
          ? [statementArm, spinnerArm]
          : [spinnerArm, statementArm]}
      </div>

      <div className="mt-4 flex justify-center">
        <Button onClick={() => onAnswer('cant-separate')}>{t('I can’t separate these')}</Button>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
        {questionsLeft !== null ? (
          <p className="text-sm text-gray-600">
            {plural(questionsLeft.count, 'Approx. 1 question left', 'Approx. {n} questions left')}
            {questionsLeft.longer && (
              <span className="block">
                {t('More than before: your last answer pushed the search further out.')}
              </span>
            )}
          </p>
        ) : (
          <span />
        )}
        <Button onClick={onStop}>{t('Stop here')}</Button>
      </div>
    </section>
  )
}
