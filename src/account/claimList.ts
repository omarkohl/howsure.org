import type { ClaimSummary } from './claims'

/**
 * Which claims a list shows, the usual ones first. "Due" are the open ones whose result was expected by now, "left" are
 * those that the user has left: they are in no other view.
 */
export const VIEWS = ['open', 'due', 'finished', 'all', 'left'] as const
export type ListView = (typeof VIEWS)[number]

export const ORDERS = {
  newest: 'Newest first',
  expected: 'Result expected soonest',
  updated: 'Last changed',
  known: 'Latest result',
  best: 'Best score first',
  worst: 'Worst score first',
}
export type Order = keyof typeof ORDERS

/** The orders that make sense in a list; the first one is the order of the server. */
export function ordersFor(view: ListView, wagers: boolean): Order[] {
  const ofResult: Order[] = ['known', 'best', 'worst']
  if (view === 'finished') return ['newest', ...ofResult]
  // The numbers of a bet do not change
  const open: Order[] = wagers ? ['newest', 'expected'] : ['newest', 'expected', 'updated']
  return view === 'all' || view === 'left' ? [...open, ...ofResult] : open
}

/** Not while the first round of the user waits: until it starts, there can be no result. Nor if somebody has proposed one already. */
export const isDue = (claim: ClaimSummary, today: string) =>
  claim.result === null &&
  (!claim.waiting || (claim.hasBet && !claim.asked)) &&
  !claim.proposals.some(p => p.kind === 'result') &&
  claim.expectedOn !== null &&
  claim.expectedOn <= today

/** Without case and accents, as one types quickly */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Each word must occur somewhere: in the claim, in an outcome or in the name of a person. */
function matches({ text, outcomes, others }: ClaimSummary, search: string): boolean {
  const content = plain([text, ...outcomes.map(o => o.label), ...others].join('\n'))
  return plain(search)
    .split(/\s+/)
    .every(word => content.includes(word))
}

const descending = (a: string | number, b: string | number) => (a < b ? 1 : a > b ? -1 : 0)
/** After every day */
const NEVER = '~'

const COMPARE: Record<Order, (a: ClaimSummary, b: ClaimSummary) => number> = {
  newest: () => 0,
  expected: (a, b) => descending(b.expectedOn ?? NEVER, a.expectedOn ?? NEVER),
  updated: (a, b) => descending(a.updatedAt, b.updatedAt),
  known: (a, b) => descending(a.result?.knownOn ?? '', b.result?.knownOn ?? ''),
  // Those without a score are the last ones in both
  best: (a, b) => descending(b.score ?? Infinity, a.score ?? Infinity),
  worst: (a, b) => descending(a.score ?? -1, b.score ?? -1),
}

const isIn: Record<ListView, (claim: ClaimSummary, today: string) => boolean> = {
  open: claim => claim.result === null,
  due: isDue,
  finished: claim => claim.result !== null,
  all: () => true,
  left: () => true,
}

/** What a list shows of the claims that the server has sent, the newest first. */
export const arrange = (
  claims: ClaimSummary[],
  { view, search, order, today }: { view: ListView; search: string; order: Order; today: string }
): ClaimSummary[] =>
  claims
    .filter(claim => !claim.left === (view !== 'left'))
    .filter(claim => isIn[view](claim, today) && matches(claim, search))
    .sort(COMPARE[order])
