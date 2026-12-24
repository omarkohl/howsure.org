import { useId } from 'react'
import { Name } from './claimParts'
import { formatDay, formatTime, inTimes, peopleOf, resultInWords, type Claim } from './claims'
import { CARD } from './looks'
import {
  isDisputed,
  isOwn,
  ownVote,
  whoProposes,
  type Proposal,
  type VoteAction,
} from './proposals'
import { Button } from './ui'
import WhatFollows from './WhatFollows'

/** What somebody proposes, what follows from it, and who has agreed. */
export default function ResultProposal({
  claim,
  proposal,
  canAct,
  onAsk,
}: {
  claim: Claim
  proposal: Proposal
  /** Without a connection nobody can vote */
  canAct: boolean
  onAsk: (action: VoteAction) => void
}) {
  const titleId = useId()
  const votersId = useId()
  const { result, voters } = proposal
  const own = ownVote(claim, proposal)
  const disputed = isDisputed(proposal)
  return (
    <section aria-labelledby={titleId} className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <h2 id={titleId} className="font-semibold wrap-anywhere text-gray-900">
        {whoProposes(claim, proposal)} {claim.result ? 'another result' : 'a result'}
      </h2>
      {disputed && (
        <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-gray-900">
          <strong>Disputed.</strong> It does not count until all agree. Whoever does not agree can
          change that, or somebody proposes something else.
        </p>
      )}
      <p className="text-2xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
        {resultInWords(claim.outcomes, result)}
      </p>
      <p>Known since {formatDay(result.knownOn)}</p>
      <WhatFollows claim={claim} result={result} />
      <h3 id={votersId} className="pt-3 font-semibold text-gray-900">
        Who agrees
      </h3>
      <ul aria-labelledby={votersId} className="space-y-1">
        {voters.map(voter => {
          const person = peopleOf(claim).find(p => p.id === voter.participant)!
          return (
            <li key={voter.participant} className="text-gray-900">
              <Name person={person} />
              <span className="align-middle">: {inWords(voter.agrees, person.isYou)}</span>
              {voter.agrees === null && !disputed && (
                <p className="text-gray-700">{silenceOf(voter.silentUntil, person.isYou)}</p>
              )}
            </li>
          )
        })}
      </ul>
      {claim.result && (
        <p className="pt-2">Until all agree, the present result below goes on counting.</p>
      )}
      <p className="pt-2">Proposed: {inTimes(proposal.createdAt, proposal.madeAt)}</p>
      {canAct && (
        <div className="flex flex-wrap gap-x-6">
          {isOwn(claim, proposal) ? (
            <Button look="quiet" onClick={() => onAsk('withdraw')}>
              Withdraw the proposal
            </Button>
          ) : (
            own &&
            own.agrees !== null && (
              <Button look="quiet" onClick={() => onAsk(own.agrees ? 'dispute' : 'agree')}>
                {own.agrees ? 'I do not agree any more' : 'I agree now'}
              </Button>
            )
          )}
        </div>
      )}
    </section>
  )
}

function inWords(agrees: boolean | null, isYou: boolean): string {
  if (agrees === null) return 'no answer yet'
  if (isYou) return agrees ? 'agree' : 'do not agree'
  return agrees ? 'agrees' : 'does not agree'
}

/** The time is the earliest one: the server can be late with the reminder that comes before. */
function silenceOf(until: number | null, isYou: boolean): string {
  const who = isYou ? 'you' : 'they'
  if (until === null) {
    return isYou ? 'It needs your answer: silence does not count.' : 'Silence does not count.'
  }
  const when = until * 1000 > Date.now() ? `after ${formatTime(until)}` : 'soon'
  return `If ${who} do not answer, that counts as a yes ${when}.`
}
