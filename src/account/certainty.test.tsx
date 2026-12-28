import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
  [[55, 25, 20], /wrong almost half of the time\.$/],
  [[40, 30, 30], /most likely answer is wrong about 6 times in 10\.$/],
  [[22, 20, 20, 20, 18], /most likely answer is wrong about 8 times in 10\.$/],
  [[40, 40, 20], /^Several answers are equally likely/],
])('says what %s percent mean', (numbers, text) => {
  render(<Certainty numbers={numbers} />)
  expect(screen.getByText((_, e) => e?.tagName === 'P')).toHaveTextContent(text)
})

it('explains what wrong means if there are several answers', async () => {
  const { rerender } = render(<Certainty numbers={[60, 40]} />)
  expect(screen.queryByRole('button')).toBeNull()
  rerender(<Certainty numbers={[40, 35, 25]} />)
  await userEvent.click(screen.getByRole('button', { name: 'What does “wrong” mean here?' }))
  expect(await screen.findByRole('dialog')).toHaveTextContent(/any other answer/)
})

it('says how it went before, if that was often enough', async () => {
  server['GET /api/me/stats'] = ok({
    claims: [1, 0, 0].map(outcome => finished([9000, 1000], outcome)),
  })
  render(<Certainty numbers={[90, 10]} />)
  expect(await screen.findByText(/you were wrong 1 of 3 times/)).toBeVisible()
})
