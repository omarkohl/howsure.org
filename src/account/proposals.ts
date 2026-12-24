import Decimal from 'decimal.js'
import { calculateResults, calculateSettlements } from '../domain/brier'
import { asUser } from './session'
import { call } from './api'
import { bettersOf, toWager } from './bets'
import {
  asOutcomes,
  hasOthers,
  peopleOf,
  resultInWords,
  type Claim,
  type ClaimSummary,
} from './claims'

/** The result of a wager on which others have a say: one person proposes it, and all have to agree. */
export type Proposal = Claim['proposals'][number]
type Voter = Proposal['voters'][number]
/** What decides about the payouts. A result that is known since now has no time yet. */
export type Proposed = Pick<Proposal['result'], 'outcome' | 'knownOn' | 'allRounds'> & {
  knownAt?: number
}

export const proposalOf = ({ proposals }: Claim): Proposal | undefined =>
  proposals.find(p => p.kind === 'result')

export const isDisputed = ({ voters }: Proposal) => voters.some(v => v.agrees === false)

/** Undefined for somebody without a vote */
export function ownVote(claim: Claim, proposal: Proposal): Voter | undefined {
  const me = claim.participants.find(p => p.kind === 'you')
  return proposal.voters.find(v => v.participant === me?.id)
}

export const isOwn = (claim: Claim, { proposer }: Proposal) =>
  claim.participants.some(p => p.kind === 'you' && p.id === proposer)

/** Whether nobody else is missing, so that a yes of the user decides */
export const isLastVote = (claim: Claim, proposal: Proposal) =>
  proposal.voters.every(v => v.agrees || v === ownVote(claim, proposal))

/** Rounds that have started when the result was known already */
export const lateRounds = ({ rounds }: Claim, knownAt = Infinity) =>
  rounds.filter(r => r.revealedAt > knownAt)

/** Who will pay whom, as the server calculates it: from the payouts of all rounds together. */
export function settlementsOf(claim: Claim, result: Proposed): Claim['settlements'] {
  if (result.outcome === null) return []
  const late = result.allRounds ? [] : lateRounds(claim, result.knownAt)
  const payouts = claim.rounds
    .filter(round => !late.includes(round))
    .flatMap(round => {
      const { participants, predictions } = toWager(bettersOf(claim, round))
      const outcomes = asOutcomes(claim)
      const happened = String(result.outcome)
      return calculateResults(participants, predictions, outcomes, happened, claim.text).payouts
    })
  const totals = claim.participants.map(({ id }) => ({
    participantId: String(id),
    amount: payouts
      .filter(p => p.participantId === String(id))
      .reduce((sum, p) => sum.plus(p.amount), new Decimal(0)),
  }))
  return calculateSettlements(totals).map(s => ({
    from: Number(s.fromParticipantId),
    to: Number(s.toParticipantId),
    amount: s.amount.times(100).toNumber(),
  }))
}

const nameOf = (claim: Claim, participant: number | null) =>
  peopleOf(claim).find(p => p.id === participant)

/** "Bob proposes", "You propose", "A deleted account proposes" */
export function whoProposes(claim: Claim, { proposer }: Proposal): string {
  const person = nameOf(claim, proposer)
  if (!person) return 'Somebody with a deleted account proposes'
  return person.isYou ? 'You propose' : `${person.name} proposes`
}

/** What others or the user have done about the result, between two states of the page. */
export function newsOf(before: Claim, now: Claim): string | null {
  const old = proposalOf(before)
  const open = proposalOf(now)
  if (open && open.id !== old?.id) {
    const result = resultInWords(now.outcomes, open.result)
    return `${whoProposes(now, open)} the result “${result}”.${
      isOwn(now, open) ? ' It counts when all have agreed.' : ''
    }`
  }
  if (open) {
    const news = open.voters.flatMap(({ participant, agrees }) => {
      const was = old!.voters.find(v => v.participant === participant)
      if (agrees === null || agrees === was?.agrees) return []
      const { name, isYou } = nameOf(now, participant)!
      if (isYou) return agrees ? 'You agree.' : 'You do not agree.'
      return agrees ? `${name} agrees.` : `${name} does not agree.`
    })
    return news.join(' ') || null
  }
  const isNew = now.result !== null && JSON.stringify(now.result) !== JSON.stringify(before.result)
  if (isNew && (old || hasOthers(now))) {
    return `The result counts now: ${resultInWords(now.outcomes, now.result!)}.`
  }
  return old ? 'The proposal is withdrawn.' : null
}

export type VoteAction = 'agree' | 'dispute' | 'withdraw'

/** With the proposal that the user has seen: the server refuses it for any other one. */
export function vote(
  claim: Claim,
  proposal: Proposal,
  action: VoteAction,
  key: string
): Promise<Claim> {
  const path = { id: claim.id, proposal: proposal.id }
  return asUser(
    action === 'withdraw'
      ? call('delete', '/claims/{id}/proposals/{proposal}', { path })
      : call('put', '/claims/{id}/proposals/{proposal}/vote', {
          path,
          body: { key, agree: action === 'agree' },
        })
  )
}

/**
 * Whether the answer to a vote says something else: the server had it already, from a try whose answer was lost, and
 * the user has voted again since then in another tab.
 */
export function hasOtherVote(now: Claim, { id }: Proposal, action: VoteAction): boolean {
  const open = proposalOf(now)
  if (open?.id !== id || action === 'withdraw') return false
  return ownVote(now, open)?.agrees !== (action === 'agree')
}

export function proposeName(claim: Claim): string {
  if (proposalOf(claim)) return 'Propose something else'
  return claim.result ? 'Correct the result' : 'Propose the result'
}

/** How far a proposed result is, for the page of a claim and for the lists */
export type ProposalState = 'disputed' | 'asked' | 'waits'

/** The same for a claim in a list. Null if nothing is proposed */
export function stateInList({ proposals: [open] }: ClaimSummary): ProposalState | null {
  if (!open) return null
  if (open.disputed) return 'disputed'
  return open.voted ? 'waits' : 'asked'
}

export function stateOf(claim: Claim, proposal: Proposal): ProposalState {
  if (isDisputed(proposal)) return 'disputed'
  return ownVote(claim, proposal)?.agrees === null ? 'asked' : 'waits'
}
