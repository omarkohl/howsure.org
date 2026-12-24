import { amountInWords, stakeOf } from './bets'
import { peopleOf, type Claim } from './claims'
import { isInRound, nameOfRound, settlementsWithout, type Round } from './proposals'
import { listed } from './roundActions'
import { Payments } from './WhatFollows'

/** What goes with a round, before somebody proposes to cancel it or agrees to it. */
export default function WhatIsCancelled({ claim, round }: { claim: Claim; round: Round }) {
  const stakes = claim.stakes!
  const most = amountInWords(stakeOf(round), stakes)
  const people = peopleOf(claim).filter(({ id }) =>
    round.participants.some(p => p.participant === id)
  )
  const names = listed(people.map(p => (p.isYou ? 'you' : p.name)))
  const isIn = isInRound(claim, round)
  const inWords = (payout: number, isYou: boolean) => {
    if (payout === 0) return isYou ? 'win and lose nothing' : 'wins and loses nothing'
    const verb = payout > 0 ? 'win' : 'lose'
    return `${verb}${isYou ? '' : 's'} ${amountInWords(Math.abs(payout), stakes)}`
  }
  const isPaid = round.counts && claim.result !== null && claim.result.outcome !== null
  const left = claim.atRisk - (isIn && round.counts ? stakeOf(round) : 0)
  return (
    <div className="space-y-2 text-sm wrap-anywhere text-gray-700">
      <p>
        In {nameOfRound(claim, round.number)}, {names} bet up to {most} each.
        {isPaid
          ? ' If it is cancelled, this goes:'
          : claim.result
            ? ' With the present result, nobody wins or loses anything there.'
            : ' If it is cancelled, nobody can win or lose that.'}
      </p>
      {isPaid && (
        <>
          <ul aria-label="What goes" className="space-y-1 text-gray-900">
            {people.map(({ id, name, isYou }) => (
              <li key={id}>
                {name} {inWords(round.participants.find(p => p.participant === id)!.payout!, isYou)}
              </li>
            ))}
          </ul>
          <p>After that, all other rounds together:</p>
          <Payments
            claim={claim}
            settlements={settlementsWithout(claim, round)}
            label="Who would have to pay"
          />
        </>
      )}
      {!claim.result && (
        <p>
          {left > 0
            ? `You risk at most ${amountInWords(left, stakes)} in this wager then.`
            : 'You risk nothing in this wager then.'}
        </p>
      )}
      <p>Everybody goes on seeing the numbers, and they still count for the own scores.</p>
    </div>
  )
}
