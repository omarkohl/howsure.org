import { amountInWords } from './bets'
import { formatTime, peopleOf, type Claim } from './claims'
import { lateRounds, settlementsOf, type Proposed, type Transfer } from './proposals'

/** Who pays whom, in words. */
export function Payments({
  claim,
  settlements,
  label,
}: {
  claim: Claim
  settlements: Transfer[]
  label: string
}) {
  const person = (id: number) => peopleOf(claim).find(p => p.id === id)!
  if (settlements.length === 0) {
    return <p className="pt-2 text-base text-gray-900">Nobody has to pay.</p>
  }
  return (
    <ul aria-label={label} className="space-y-1 pt-2 text-base text-gray-900">
      {settlements.map(s => {
        const from = person(s.from)
        const to = person(s.to)
        return (
          <li key={`${s.from}-${s.to}`} className="wrap-anywhere">
            {from.name} {from.isYou ? 'pay' : 'pays'} {to.isYou ? 'you' : to.name}{' '}
            <strong>{amountInWords(s.amount, claim.stakes!)}</strong>
          </li>
        )
      })}
    </ul>
  )
}

/** What a result means for everybody, before they propose it or agree to it. */
export default function WhatFollows({ claim, result }: { claim: Claim; result: Proposed }) {
  if (result.outcome === null) {
    return (
      <p className="pt-2 text-base text-gray-900">
        Nobody has to pay, and there are no scores: without a valid result, nothing counts.
      </p>
    )
  }
  return (
    <>
      <Payments
        claim={claim}
        settlements={settlementsOf(claim, result)}
        label="Who would have to pay"
      />
      {lateRounds(claim, result.knownAt).map(round => (
        <p key={round.number}>
          {claim.rounds.length === 1 ? 'The bet' : `Round ${round.number}`} started on{' '}
          {formatTime(round.revealedAt)}, when the result was known already.{' '}
          <strong className="font-semibold text-gray-900">
            {result.allRounds ? 'It would count all the same.' : 'So it would not count.'}
          </strong>
        </p>
      ))}
    </>
  )
}
