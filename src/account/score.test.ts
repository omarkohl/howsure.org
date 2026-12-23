import { expect, it } from 'vitest'
import { blindGuess, comparedToGuess } from './score'

it.each([
  [0.18, 2, 'Better than a blind guess, which gets 0.50.'],
  [0.98, 2, 'Worse than a blind guess, which gets 0.50.'],
  [0.5, 2, 'The same as a blind guess.'],
  [0.4999, 2, 'The same as a blind guess.'], // both are shown as 0.50
  [2 / 3, 3, 'The same as a blind guess.'],
  [0.66, 3, 'Better than a blind guess, which gets 0.67.'],
  [1.2, 8, 'Worse than a blind guess, which gets 0.88.'],
])('%s with %s outcomes: %s', (score, outcomes, words) => {
  expect(comparedToGuess(score, blindGuess(outcomes))).toBe(words)
})
