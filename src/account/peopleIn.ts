import { keyOf, type Bet } from './claimQuery'

/** Those whose numbers the user can see, the ones with the most bets first. Without the user and deleted accounts. */
export function peopleIn(bets: Bet[]): Bet[] {
  const found = new Map<string, { bet: Bet; n: number }>()
  for (const bet of bets) {
    if (bet.isYou || (!bet.name && !bet.username)) continue
    const key = keyOf(bet).toLowerCase()
    found.set(key, { bet, n: (found.get(key)?.n ?? 0) + 1 })
  }
  return [...found.values()].sort((a, b) => b.n - a.n).map(({ bet }) => bet)
}
