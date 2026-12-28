import { t } from '../i18n'
import { amountInWords } from './bets'
import { formatDay, inWords, toNewClaim, type Claim } from './claims'
import type { Change } from './outbox'

type Line = [name: string, value: string]

const isLine = (line: Line | false): line is Line => line !== false && line[1] !== ''

/** Which claim a change is about */
export const titleOf = (change: Change) =>
  (change.kind === 'new'
    ? change.draft.text.trim()
    : change.kind === 'wager'
      ? change.body.text
      : change.claim.text) || t('A prediction without a text')

/** What the user has saved, what matters most first. */
export function linesOf(change: Change): Line[] {
  switch (change.kind) {
    case 'new': {
      const { details, expectedOn, outcomes, probabilities, note } = toNewClaim(change.draft)
      return [
        [t('New prediction'), numbersInWords(outcomes, probabilities)] as Line,
        [t('Why'), note] as Line,
        [t('Details'), details] as Line,
        [t('Result expected on'), expectedOn ? formatDay(expectedOn) : ''] as Line,
      ].filter(isLine)
    }
    case 'numbers': {
      const { probabilities, note } = change.body
      return [
        [t('New numbers'), numbersInWords(labelsOf(change.claim), probabilities)] as Line,
        [t('What has changed'), note] as Line,
      ].filter(isLine)
    }
    case 'edit': {
      const { claim, body } = change
      const labels = body.outcomes.map(o => o.label)
      const lines: (Line | false)[] = [
        body.text !== claim.text && [t('Claim'), body.text],
        body.details !== claim.details && [t('Details'), body.details || t('None')],
        body.expectedOn !== claim.expectedOn && [
          t('Result expected on'),
          body.expectedOn ? formatDay(body.expectedOn) : t('Not set'),
        ],
        labels.join() !== labelsOf(claim).join() && [t('Outcomes'), labels.join(', ')],
        !!body.entry && [t('Numbers'), numbersInWords(labels, body.entry.probabilities)],
        !!body.entry && [t('Why'), body.entry.note],
      ]
      const changed = lines.filter(isLine)
      return changed.length > 0 ? changed : [[t('Edit'), t('Nothing is different')]]
    }
    case 'bet': {
      const { own, guests, invitations = [], stakes } = change.body
      const labels = labelsOf(change.claim)
      const bet = betInWords(labels, [{ name: null, ...own }, ...guests])
      const invited = invitations.map(i => i.text).join(', ')
      return [
        [t('Wager'), invited ? t('{bet}; invited: {invited}', { bet, invited }) : bet] as Line,
        [
          invited || guests.some(g => g.maxBet !== own.maxBet)
            ? t('You bet at most')
            : t('Everyone bets at most'),
          amountInWords(own.maxBet, stakes),
        ] as Line,
        [t('Groups that see it'), change.groups?.join(', ') ?? ''] as Line,
        [t('Why'), own.note] as Line,
      ].filter(isLine)
    }
    case 'answer': {
      const { own, guests, without = [] } = change.body
      const { participants, stakes } = change.claim
      const nameOf = (id?: number) => participants.find(p => p.id === id)?.name ?? ''
      const named = guests.map(g => ({
        ...g,
        name: g.name ?? nameOf(g.participant),
      }))
      return [
        [
          t('Numbers for the wager'),
          betInWords(labelsOf(change.claim), [{ name: null, ...own }, ...named]),
        ] as Line,
        [t('You bet at most'), amountInWords(own.maxBet, stakes!)] as Line,
        [t('Not taking part'), without.map(nameOf).join(', ')] as Line,
        [t('Why'), own.note] as Line,
      ].filter(isLine)
    }
    case 'wager': {
      const { outcomes, participants, stakes, expectedOn } = change.body
      return [
        [t('New wager'), betInWords(outcomes, participants)] as Line,
        [t('Everyone bets at most'), amountInWords(participants[0].maxBet, stakes)] as Line,
        [t('Result expected on'), expectedOn ? formatDay(expectedOn) : ''] as Line,
      ].filter(isLine)
    }
    case 'result': {
      const { outcome, knownOn } = change.body
      const label = change.claim.outcomes.find(o => o.id === outcome)?.label ?? t('No valid result')
      return [[t('Result'), t('{label}, known since {day}', { label, day: formatDay(knownOn) })]]
    }
  }
}

const betInWords = (labels: string[], people: { name: string | null; probabilities: number[] }[]) =>
  people.map(p => `${p.name ?? t('You')}: ${numbersInWords(labels, p.probabilities)}`).join('; ')

const labelsOf = (claim: Claim) => claim.outcomes.map(o => o.label)

const numbersInWords = (labels: string[], probabilities: number[]) =>
  inWords(
    labels.map((label, id) => ({ id, label })),
    probabilities
  )

/** To put it somewhere else */
export const asText = (change: Change) =>
  [titleOf(change), ...linesOf(change).map(([name, value]) => `${name}: ${value}`)].join('\n')
