/** The person who is furthest from `you` for any outcome. Null if nobody else is there. */
export function largestGap(
  numbers: readonly (readonly number[])[],
  you: number
): { with: number; outcome: number; points: number } | null {
  let found: { with: number; outcome: number; points: number } | null = null
  numbers.forEach((theirs, i) => {
    if (i === you) return
    theirs.forEach((p, outcome) => {
      const points = Math.abs(p - numbers[you][outcome])
      if (!found || points > found.points) found = { with: i, outcome, points }
    })
  })
  return found
}
