import Decimal from 'decimal.js'
import { calculateResults, calculateSettlements } from '../domain/brier'
import { asUser } from './session'
import { call } from './api'
import { bettersOf, toWager } from './bets'
import {
  asOutcomes,
  hasOthers,
  isWager,
  orNone,
  peopleOf,
  resultInWords,
  type Claim,
  type ClaimSummary,
} from './claims'

/**
 * What needs the consent of others: the result of a wager, to cancel a round of it, to change its text, or who sees it.
 */
export type Proposal = Claim['proposals'][number]
export type ProposalOfResult = Proposal & { result: NonNullable<Proposal['result']> }
/** `round`: the number of the one to cancel. `endsAt`: without a yes of all until then, it is over. Null for the other kinds: silence is a yes */
export type ProposalToCancel = Proposal & { round: number; endsAt: number }
export type Text = NonNullable<Proposal['change']>
export type ProposalToChange = Proposal & { change: Text }
export type ProposalToShare = Proposal & { share: NonNullable<Proposal['share']> }
export type Round = Claim['rounds'][number]
export type Voter = Proposal['voters'][number]
/** What decides about the payouts. A result that is known since now has no time yet. */
export type Proposed = Pick<ProposalOfResult['result'], 'outcome' | 'knownOn' | 'allRounds'> & {
  knownAt?: number
}

export const proposalOf = ({ proposals }: Claim) =>
  proposals.find((p): p is ProposalOfResult => p.kind === 'result')

/** There is never one together with a proposed result. */
export const cancelOf = ({ proposals }: Claim) =>
  proposals.find((p): p is ProposalToCancel => p.kind === 'cancel')

/** Nor one of these, and only one of the three at a time */
export const changeOf = ({ proposals }: Claim) =>
  proposals.find((p): p is ProposalToChange => p.kind === 'change')
export const shareOf = ({ proposals }: Claim) =>
  proposals.find((p): p is ProposalToShare => p.kind === 'share' && p.share !== null)

/** What all have to decide before there can be another question, or null */
export function whatIsAsked(claim: Claim): string | null {
  const toCancel = cancelOf(claim)
  if (toCancel) return `whether to cancel ${nameOfRound(claim, toCancel.round)}`
  if (changeOf(claim)) return 'whether to change the text'
  return shareOf(claim) ? 'who sees the wager' : null
}

/** "round 2", or "the bet" if there is only one */
export const nameOfRound = ({ rounds }: Claim, number: number) =>
  rounds.length === 1 ? 'the bet' : `round ${number}`

export const isInRound = (claim: Claim, round: Round) =>
  claim.participants.some(
    p => p.kind === 'you' && round.participants.some(({ participant }) => participant === p.id)
  )

/** Those in a round who have to agree to cancel it, without the user */
export const othersIn = (claim: Claim, round: Round) =>
  peopleOf(claim).filter(
    ({ id }) =>
      round.participants.some(p => p.participant === id) &&
      claim.participants.some(p => p.id === id && p.kind === 'account')
  )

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
  rounds.filter(r => r.revealedAt > knownAt && r.cancelledAt === null)

/** Who pays whom, also if it is only a preview */
export type Transfer = Pick<Claim['settlements'][number], 'from' | 'to' | 'amount'>

/** Who will pay whom, as the server calculates it: from the payouts of all rounds together. */
export const settlementsOf = (claim: Claim, result: Proposed): Transfer[] =>
  settle(claim, payoutsOf(claim, result))

type Payout = { participantId: string; amount: Decimal }

function payoutsOf(claim: Claim, result: Proposed): Payout[] {
  if (result.outcome === null) return []
  const late = result.allRounds ? [] : lateRounds(claim, result.knownAt)
  return claim.rounds
    .filter(round => round.cancelledAt === null && !late.includes(round))
    .flatMap(round => {
      const { participants, predictions } = toWager(bettersOf(claim, round))
      const outcomes = asOutcomes(claim)
      const happened = String(result.outcome)
      return calculateResults(participants, predictions, outcomes, happened, claim.text).payouts
    })
}

/** What each person would win or lose in all rounds together, in the order of `participants`, in hundredths */
export const totalsOf = (claim: Claim, outcome: number): number[] =>
  totals(claim, payoutsOf(claim, { outcome, knownOn: '', allRounds: true })).map(t =>
    t.amount.times(100).toNumber()
  )

/** Who will pay whom if a round is cancelled after the result */
export function settlementsWithout(claim: Claim, { number }: Round): Transfer[] {
  const others = claim.rounds.filter(round => round.counts && round.number !== number)
  const payouts = others.flatMap(round =>
    round.participants.map(({ participant, payout }) => ({
      participantId: String(participant),
      amount: new Decimal(payout ?? 0).div(100),
    }))
  )
  return settle(claim, payouts)
}

const totals = (claim: Claim, payouts: Payout[]): Payout[] =>
  claim.participants.map(({ id }) => ({
    participantId: String(id),
    amount: payouts
      .filter(p => p.participantId === String(id))
      .reduce((sum, p) => sum.plus(p.amount), new Decimal(0)),
  }))

/** What is received already is not paid again, and too much of it comes back. */
function settle(claim: Claim, payouts: Payout[]): Transfer[] {
  const paid = claim.settlements
    .filter(s => s.receivedAt !== null)
    .flatMap(({ from, to, amount }) => [
      { participantId: String(from), amount: new Decimal(amount).div(100) },
      { participantId: String(to), amount: new Decimal(-amount).div(100) },
    ])
  return calculateSettlements(totals(claim, [...payouts, ...paid])).map(s => ({
    from: Number(s.fromParticipantId),
    to: Number(s.toParticipantId),
    amount: s.amount.times(100).toNumber(),
  }))
}

const nameOf = (claim: Claim, participant: number | null) =>
  peopleOf(claim).find(p => p.id === participant)

/** "Bob proposes", "You propose", "Somebody who has left proposes" */
export function whoProposes(claim: Claim, { proposer, kind }: Proposal): string {
  const person = nameOf(claim, proposer)
  // Only these kinds are also for those who can leave: they are in no round that has started
  if (!person && (kind === 'change' || kind === 'share')) return 'Somebody who has left proposes'
  if (!person) return 'Somebody with a deleted account proposes'
  return person.isYou ? 'You propose' : `${person.name} proposes`
}

/** What others or the user have done about a proposal, between two states of the page. */
export const newsOf = (before: Claim, now: Claim): string | null =>
  newsOfResult(before, now) ??
  newsOfCancelling(before, now) ??
  newsOfChange(before, now) ??
  newsOfSharing(before, now)

function newsOfCancelling(before: Claim, now: Claim): string | null {
  const isNew = ({ number, cancelledAt }: Round) =>
    cancelledAt !== null && before.rounds.some(r => r.number === number && r.cancelledAt === null)
  const cancelled = now.rounds.find(isNew)
  if (cancelled) return `${upper(nameOfRound(now, cancelled.number))} is cancelled.`
  const old = cancelOf(before)
  const open = cancelOf(now)
  if (open && open.id !== old?.id) {
    return `${whoProposes(now, open)} to cancel ${nameOfRound(now, open.round)}.${
      isOwn(now, open) ? ' It is cancelled when all in it have agreed.' : ''
    }`
  }
  if (open) return newVotes(now, old!, open)
  return old
    ? `${upper(nameOfRound(now, old.round))} is not cancelled: the proposal is over.`
    : null
}

function newsOfChange(before: Claim, now: Claim): string | null {
  if (now.versions.length > before.versions.length) return 'The text is changed.'
  const old = changeOf(before)
  const open = changeOf(now)
  if (open && open.id !== old?.id) {
    return `${whoProposes(now, open)} to change the text.${
      isOwn(now, open) ? ' It changes when all have agreed.' : ''
    }`
  }
  if (open) return newVotes(now, old!, open)
  return old ? 'The text stays as it is: the proposal is over.' : null
}

function newsOfSharing(before: Claim, now: Claim): string | null {
  const without = (a: Claim, b: Claim) =>
    a.groups.find(g => !b.groups.some(({ id }) => id === g.id))
  const added = without(now, before)
  if (added && isWager(before)) return `${added.name} sees this wager now.`
  const removed = without(before, now)
  if (removed && isWager(now)) return `${removed.name} does not see this wager any more.`
  const old = shareOf(before)
  const open = shareOf(now)
  if (open && open.id !== old?.id) {
    return `${whatIsProposed(now, open)}.${isOwn(now, open) ? ' It counts when all have agreed.' : ''}`
  }
  if (open) return newVotes(now, old!, open)
  return old ? 'Nothing changes about who sees the wager: the proposal is over.' : null
}

/** "Bob proposes to show this wager to Choir" */
export const whatIsProposed = (claim: Claim, proposal: ProposalToShare) =>
  `${whoProposes(claim, proposal)} ${proposal.share.withdraw ? 'that this wager is not shown any more to' : 'to show this wager to'} ${proposal.share.name}`

const upper = (text: string) => text[0].toUpperCase() + text.slice(1)

function newVotes(now: Claim, old: Proposal, open: Proposal): string | null {
  const news = open.voters.flatMap(({ participant, agrees }) => {
    const was = old.voters.find(v => v.participant === participant)
    if (agrees === null || agrees === was?.agrees) return []
    const { name, isYou } = nameOf(now, participant)!
    if (isYou) return agrees ? 'You agree.' : 'You do not agree.'
    return agrees ? `${name} agrees.` : `${name} does not agree.`
  })
  return news.join(' ') || null
}

function newsOfResult(before: Claim, now: Claim): string | null {
  const old = proposalOf(before)
  const open = proposalOf(now)
  if (open && open.id !== old?.id) {
    const result = resultInWords(now.outcomes, open.result)
    return `${whoProposes(now, open)} the result “${result}”.${
      isOwn(now, open) ? ' It counts when all have agreed.' : ''
    }`
  }
  if (open) {
    return newVotes(now, old!, open)
  }
  const isNew = now.result !== null && JSON.stringify(now.result) !== JSON.stringify(before.result)
  if (isNew && (old || hasOthers(now))) {
    return `The result counts now: ${resultInWords(now.outcomes, now.result!)}.`
  }
  return old ? 'The proposal is withdrawn.' : null
}

export interface Difference {
  name: string
  now: string
  proposed: string
}

export type VoteAction = 'agree' | 'dispute' | 'withdraw'

/** `claim` is what the user has seen. If nobody else in the round has an account, it is cancelled at once. */
export const proposeToCancel = ({ id, version }: Claim, { number }: Round, key: string) =>
  asUser(
    call('post', '/claims/{id}/proposals', {
      path: { id },
      body: { key, version, kind: 'cancel', round: number },
    })
  )

/** `claim` is what the user has seen. */
export const proposeToChange = ({ id, version }: Claim, change: Text, key: string) =>
  asUser(
    call('post', '/claims/{id}/proposals', {
      path: { id },
      body: { key, version, kind: 'change', change },
    })
  )

/** `claim` is what the user has seen. If nobody else has an account, it counts at once. */
export const proposeToShare = (
  { id, version }: Claim,
  share: { group: string; withdraw: boolean },
  key: string
) =>
  asUser(
    call('post', '/claims/{id}/proposals', {
      path: { id },
      body: { key, version, kind: 'share', share },
    })
  )

/** What another text would change, by the names of the fields */
export const differencesOf = (claim: Claim, { text, details, outcomes }: Text): Difference[] =>
  [
    { name: 'Claim', now: claim.text, proposed: text },
    { name: 'Details', now: orNone(claim.details), proposed: orNone(details) },
    ...claim.outcomes.map(({ label }, i) => ({
      name: `Outcome ${i + 1}`,
      now: label,
      proposed: outcomes[i].label,
    })),
  ].filter(({ now, proposed }) => now !== proposed)

interface Renamed {
  from: string
  to: string
  /** The own ones in the bets, each one once */
  numbers: number[]
  isResult: boolean
  /** It is the present name of another outcome, so a number means something else then */
  isTaken: boolean
}

export function renamedIn(claim: Claim, { outcomes }: Text): Renamed[] {
  const me = claim.participants.find(p => p.kind === 'you')
  const own = claim.entries.filter(e => e.participant === me?.id && e.round !== null)
  return claim.outcomes.flatMap(({ id, label }, i) => {
    const to = outcomes[i].label
    if (to === label) return []
    return {
      ...{ from: label, to, isResult: claim.result?.outcome === id },
      numbers: [...new Set(own.map(e => e.probabilities[i]))],
      isTaken: claim.outcomes.some(o => o.id !== id && o.label.toLowerCase() === to.toLowerCase()),
    }
  })
}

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
  const open = now.proposals.find(p => p.id === id)
  if (!open || action === 'withdraw') return false
  return ownVote(now, open)?.agrees !== (action === 'agree')
}

export function proposeName(claim: Claim): string {
  if (proposalOf(claim)) return 'Propose something else'
  return claim.result ? 'Correct the result' : 'Resolve'
}

/** How far a proposal is, for the page of a claim and for the lists */
export type ProposalState =
  | 'disputed'
  | 'asked'
  | 'waits'
  | 'askedToCancel'
  | 'waitsToCancel'
  | 'askedToChange'
  | 'waitsToChange'
  | 'askedToShare'
  | 'waitsToShare'

/** Of these, the start page shows which ones need an answer. */
export const ASKED: (ProposalState | null)[] = [
  'asked',
  'askedToCancel',
  'askedToChange',
  'askedToShare',
]

/** The same for a claim in a list. Null if nothing is proposed */
export function stateInList({ proposals: [open] }: ClaimSummary): ProposalState | null {
  if (!open) return null
  if (open.kind === 'cancel') return open.voted ? 'waitsToCancel' : 'askedToCancel'
  if (open.kind === 'change') return open.voted ? 'waitsToChange' : 'askedToChange'
  if (open.kind === 'share') return open.voted ? 'waitsToShare' : 'askedToShare'
  if (open.disputed) return 'disputed'
  return open.voted ? 'waits' : 'asked'
}

export function stateOf(claim: Claim, proposal: Proposal): ProposalState {
  const isAsked = ownVote(claim, proposal)?.agrees === null
  if (proposal.kind === 'cancel') return isAsked ? 'askedToCancel' : 'waitsToCancel'
  if (proposal.kind === 'change') return isAsked ? 'askedToChange' : 'waitsToChange'
  if (proposal.kind === 'share') return isAsked ? 'askedToShare' : 'waitsToShare'
  if (isDisputed(proposal)) return 'disputed'
  return isAsked ? 'asked' : 'waits'
}
