/** Brier scores for people who have never heard of them. */

export const formatScore = (score: number) => score.toFixed(2)

/** The score of somebody who gives every outcome the same probability. */
export const blindGuess = (outcomes: number) => 1 - 1 / outcomes

export function comparedToGuess(score: number, blind: number): string {
  const guess = formatScore(blind)
  const own = formatScore(score)
  if (own === guess) return `The same as a blind guess.`
  return own < guess
    ? `Better than a blind guess, which gets ${guess}.`
    : `Worse than a blind guess, which gets ${guess}.`
}
