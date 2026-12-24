import { amountInWords } from './bets'
import { formatDay, inWords, toNewClaim, type Claim } from './claims'
import type { Change } from './outbox'

type Line = [name: string, value: string]

const isLine = (line: Line | false): line is Line => line !== false && line[1] !== ''

/** Which claim a change is about */
export const titleOf = (change: Change) =>
  (change.kind === 'new' ? change.draft.text.trim() : change.claim.text) ||
  'A prediction without a text'

/** What the user has saved, what matters most first. */
export function linesOf(change: Change): Line[] {
  switch (change.kind) {
    case 'new': {
      const { details, expectedOn, outcomes, probabilities, note } = toNewClaim(change.draft)
      return [
        ['New prediction', numbersInWords(outcomes, probabilities)] as Line,
        ['Why', note] as Line,
        ['Details', details] as Line,
        ['Result expected on', expectedOn ? formatDay(expectedOn) : ''] as Line,
      ].filter(isLine)
    }
    case 'numbers': {
      const { probabilities, note } = change.body
      return [
        ['New numbers', numbersInWords(labelsOf(change.claim), probabilities)] as Line,
        ['What has changed', note] as Line,
      ].filter(isLine)
    }
    case 'edit': {
      const { claim, body } = change
      const labels = body.outcomes.map(o => o.label)
      const lines: (Line | false)[] = [
        body.text !== claim.text && ['Claim', body.text],
        body.details !== claim.details && ['Details', body.details || 'None'],
        body.expectedOn !== claim.expectedOn && [
          'Result expected on',
          body.expectedOn ? formatDay(body.expectedOn) : 'Not set',
        ],
        labels.join() !== labelsOf(claim).join() && ['Outcomes', labels.join(', ')],
        !!body.entry && ['Numbers', numbersInWords(labels, body.entry.probabilities)],
        !!body.entry && ['Why', body.entry.note],
      ]
      const changed = lines.filter(isLine)
      return changed.length > 0 ? changed : [['Edit', 'Nothing is different']]
    }
    case 'bet': {
      const { own, guests, stakes } = change.body
      const labels = labelsOf(change.claim)
      return [
        [
          'Wager',
          [{ name: 'You', probabilities: own.probabilities }, ...guests]
            .map(p => `${p.name}: ${numbersInWords(labels, p.probabilities)}`)
            .join('; '),
        ] as Line,
        ['Everyone bets at most', amountInWords(own.maxBet, stakes)] as Line,
        ['Why', own.note] as Line,
      ].filter(isLine)
    }
    case 'result': {
      const { outcome, knownOn } = change.body
      const label = change.claim.outcomes.find(o => o.id === outcome)?.label ?? 'No valid result'
      return [['Result', `${label}, known since ${formatDay(knownOn)}`]]
    }
  }
}

const labelsOf = (claim: Claim) => claim.outcomes.map(o => o.label)

const numbersInWords = (labels: string[], probabilities: number[]) =>
  inWords(
    labels.map((label, id) => ({ id, label })),
    probabilities
  )

/** To put it somewhere else */
export const asText = (change: Change) =>
  [titleOf(change), ...linesOf(change).map(([name, value]) => `${name}: ${value}`)].join('\n')
