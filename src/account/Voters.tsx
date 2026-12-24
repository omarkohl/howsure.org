import { useId, type ReactNode } from 'react'
import { Name } from './claimParts'
import { peopleOf, type Claim } from './claims'
import type { Proposal, Voter } from './proposals'

/** Who has agreed to a proposal. `children` says more about somebody who has not answered yet. */
export default function Voters({
  claim,
  proposal,
  children,
}: {
  claim: Claim
  proposal: Proposal
  children?: (voter: Voter, isYou: boolean) => ReactNode
}) {
  const titleId = useId()
  return (
    <>
      <h3 id={titleId} className="pt-3 font-semibold text-gray-900">
        Who agrees
      </h3>
      <ul aria-labelledby={titleId} className="space-y-1">
        {proposal.voters.map(voter => {
          const person = peopleOf(claim).find(p => p.id === voter.participant)!
          return (
            <li key={voter.participant} className="text-gray-900">
              <Name person={person} />
              <span className="align-middle">: {inWords(voter.agrees, person.isYou)}</span>
              {voter.agrees === null && children?.(voter, person.isYou)}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function inWords(agrees: boolean | null, isYou: boolean): string {
  if (agrees === null) return 'no answer yet'
  if (isYou) return agrees ? 'agree' : 'do not agree'
  return agrees ? 'agrees' : 'does not agree'
}
