import { t } from '../i18n'
/** Brier scores for people who have never heard of them. */

export const formatScore = (score: number) => score.toFixed(2)

/** The score of somebody who gives every outcome the same probability. */
export const blindGuess = (outcomes: number) => 1 - 1 / outcomes

/** Negative if the score is better than a blind guess, as far as the user can see. */
export const againstGuess = (score: number, blind: number) =>
  Number(formatScore(score)) - Number(formatScore(blind))

export function comparedToGuess(score: number, blind: number): string {
  const guess = formatScore(blind)
  const difference = againstGuess(score, blind)
  if (difference === 0) return t('The same as a blind guess.')
  return difference < 0
    ? t('Better than a blind guess, which gets {guess}.', { guess })
    : t('Worse than a blind guess, which gets {guess}.', { guess })
}
