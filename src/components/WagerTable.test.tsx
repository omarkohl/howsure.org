import { render, screen } from '@testing-library/react'
import Decimal from 'decimal.js'
import { expect, it } from 'vitest'
import { calculateResults } from '../domain/brier'
import type { Wager } from '../domain/wager'
import WagerTable from './WagerTable'

const wagerWith = (numbers: number[][]): Wager => ({
  claim: 'It rains',
  details: '',
  stakes: 'eur',
  participants: ['Ann', 'Bo'].map((name, i) => ({ id: `p${i}`, name, maxBet: new Decimal(10) })),
  outcomes: ['Yes', 'No'].map((label, i) => ({ id: `o${i}`, label })),
  predictions: numbers.flatMap((row, p) =>
    row.map((n, o) => ({
      participantId: `p${p}`,
      outcomeId: `o${o}`,
      probability: new Decimal(n),
      touched: true,
    }))
  ),
  resolvedOutcomeId: null,
})
const resultOf = (w: Wager) =>
  calculateResults(w.participants, w.predictions, w.outcomes, 'o0', w.claim)
const table = () => screen.getByRole('list', { name: 'Who takes part' })

it('shows what each person says, and after the result what they win', () => {
  const wager = wagerWith([
    [70, 30],
    [40, 60],
  ])
  const { rerender } = render(<WagerTable wager={wager} result={null} />)
  expect(table()).toHaveTextContent(/70%.*40%/)
  rerender(<WagerTable wager={wager} result={resultOf(wager)} />)
  expect(table()).toHaveTextContent(/\+.*€.*-.*€/)
})

it('shows no payouts while numbers do not add up', () => {
  const wager = wagerWith([
    [70, 30],
    [60, 60],
  ])
  render(<WagerTable wager={wager} result={resultOf(wager)} />)
  expect(table()).not.toHaveTextContent('€')
})
