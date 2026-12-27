import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { logIn, ok, server, startFakeServer } from '../test/fakeServer'
import Certainty from './Certainty'
import { whenThisSure, type Finished } from './stats'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
  logIn()
})
afterEach(() => stop())

const finished = (probabilities: number[], outcome: number): Finished => ({
  ...{ id: 'A', text: 'It rains', outcome, knownOn: '2026-12-01', knownAt: 2, stakes: null },
  ...{ payout: null, score: 0.1, duels: [], numbers: [{ from: 1, probabilities }] },
})

it('counts how often the user was wrong when they were about as sure', () => {
  const claims = [
    finished([9000, 1000], 0),
    finished([1200, 8800], 0), // sure of the other outcome, and wrong
    finished([6000, 4000], 1), // not as sure
    finished([5000, 5000], 1), // no favorite
  ]
  expect(whenThisSure(claims, 9000)).toEqual({ wrong: 1, all: 2 })
  expect(whenThisSure([], 9000)).toEqual({ wrong: 0, all: 0 })
})

it.each([
  [[90, 10], /wrong about 1 time in 10\..*Imagine that you are wrong/],
  [[25, 75], /wrong about 1 time in 4\.$/],
  [[70, 30], /wrong about 1 time in 3\.$/],
  [[45, 55], /wrong almost half of the time\.$/],
  [[99.5, 0.5], /wrong about 1 time in 200\./],
  [[100, 0], /never wrong/],
  [[50, 50], /as good as tossing a coin/],
])('says what %s percent mean', (numbers, text) => {
  render(<Certainty numbers={numbers} />)
  expect(screen.getByText((_, e) => e?.tagName === 'P')).toHaveTextContent(text)
})

it('says how it went before, if that was often enough', async () => {
  server['GET /api/me/stats'] = ok({
    claims: [1, 0, 0].map(outcome => finished([9000, 1000], outcome)),
  })
  render(<Certainty numbers={[90, 10]} />)
  expect(await screen.findByText(/you were wrong 1 of 3 times/)).toBeVisible()
})
