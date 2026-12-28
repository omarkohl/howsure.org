import { t } from '../i18n'
import Why from '../learn/Why'
import { entryIn } from './bets'
import { peopleOf, type Claim } from './claims'
import { largestGap } from './apart'
import { isInRound } from './proposals'

/** Where the user and somebody else differ most: there is something to learn for one of them. */
export default function Apart({ claim }: { claim: Claim }) {
  const round = claim.rounds.filter(r => r.cancelledAt === null && isInRound(claim, r)).pop()
  if (!round || claim.result || !claim.takesPart) return null
  const people = peopleOf(claim)
  const numbers = round.participants.map(p => entryIn(claim, round, p.participant).probabilities)
  const at = round.participants.map(p => people.find(q => q.id === p.participant)!)
  const you = at.findIndex(p => p.isYou)
  const gap = largestGap(numbers, you)
  if (!gap) return null
  const { name } = at[gap.with]
  return (
    <section aria-label={t('Where you differ')} className="text-gray-900">
      <p className="wrap-anywhere">
        {gap.points < 500
          ? t('You all see it much the same way.')
          : t(
              'You and {name} are {points} points apart on “{outcome}”. What does {name} know that you do not?',
              {
                name,
                points: Math.round(gap.points / 100),
                outcome: claim.outcomes[gap.outcome].label,
              }
            )}
      </p>
      <Why lesson="why" text="What a wager is good for" />
    </section>
  )
}
