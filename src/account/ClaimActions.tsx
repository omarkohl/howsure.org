import { t } from '../i18n'
import { Button } from '../ui'
import type { Claim } from './claims'
import { isWager } from './claims'
import { rareSteps, resultStep, toWagerName, whyLess, type Step } from './claimSteps'
import MoreActions from './MoreActions'
import { answerName, missingOf } from './roundActions'
import { updateName } from './sharing'

/**
 * All that one can do with a claim, on its page and beside the table. What one does next comes first: a prediction gets new
 * numbers, a wager waits for its result.
 */
export default function ClaimActions({
  claim,
  mustVote,
  isCopy,
  onStep,
}: {
  claim: Claim
  /** The user has not answered to what somebody proposes */
  mustVote: boolean
  /** Then something is missing because there is no connection, which the page says already */
  isCopy: boolean
  onStep: (step: Step) => void
}) {
  const { may, result, waiting } = claim
  const wager = isWager(claim)
  // Once there is a result, only somebody who has found a mistake needs another one: under "More"
  const next = result ? null : resultStep(claim)
  const setResult = next && (
    <Button
      wide
      look={wager && !mustVote && !waiting ? 'primary' : 'secondary'}
      onClick={() => onStep(next.step)}
    >
      {next.name}
    </Button>
  )
  const canBet = !waiting && may.addRound
  // Always the last one
  const more = (
    <MoreActions
      groups={rareSteps(claim).map(group =>
        group.map(({ step, name }) => ({ name, run: () => onStep(step) }))
      )}
      note={isCopy ? null : whyLess(claim)}
    />
  )
  const missing = waiting ? missingOf(claim) : []
  return (
    <div className="space-y-2 lg:flex lg:flex-wrap lg:gap-2 lg:space-y-0 lg:[&_button]:w-auto">
      {mustVote && (
        <Button wide look="primary" onClick={() => onStep('vote')}>
          {t('Answer the question')}
        </Button>
      )}
      {waiting && (may.answer || may.startRound) && (
        <div className="flex gap-2">
          {may.answer && (
            <Button wide onClick={() => onStep('answer')}>
              {answerName()}
            </Button>
          )}
          {may.startRound && (
            <Button wide onClick={() => onStep('start')}>
              {missing.length === 1
                ? t('Start without {names}', { names: missing[0] })
                : t('Start without them')}
            </Button>
          )}
        </div>
      )}
      <div className="flex gap-2">
        {!waiting && !wager && may.addEntry && (
          <Button wide look="primary" onClick={() => onStep('update')}>
            {updateName(claim)}
          </Button>
        )}
        {setResult}
        {!canBet && more}
      </div>
      {canBet && (
        <div className="flex gap-2">
          <Button wide onClick={() => onStep('bet')}>
            {toWagerName()}
          </Button>
          {more}
        </div>
      )}
    </div>
  )
}
