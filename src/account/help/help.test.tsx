import { afterEach, beforeEach, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import { calculateResults } from '../../domain/brier'
import { goByMenu, heading, logIn, startFakeServer, visit } from '../../test/fakeServer'
import { EXAMPLE, TOPIC_IDS } from './topics'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
})
afterEach(() => stop())

const main = () => within(screen.getByRole('main'))

it('has a page in the menu, with all topics', async () => {
  logIn()
  await visit('/')
  await goByMenu('Help')
  await heading('Help')
  await waitFor(() => expect(document.title).toBe('Help – HowSure Tools'))
  expect(main().getAllByRole('group')).toHaveLength(TOPIC_IDS.length)
  await userEvent.click(main().getByText('Who pays how much?'))
  expect(main().getByText(/Ben pays you 3.20 €/)).toBeVisible()
})

it('can be read without an account', async () => {
  await visit('/help')
  await heading('Help')
})

it('is beside what new users wonder about, and goes away again', async () => {
  logIn()
  await visit('/')
  const button = await screen.findByRole('button', { name: 'Help: How do I start a wager?' })
  await userEvent.click(button)
  const help = within(await screen.findByRole('dialog', { name: 'How do I start a wager?' }))
  expect(help.getByRole('link', { name: 'All help' })).toHaveAttribute('href', '/help')
  await userEvent.click(help.getByRole('button', { name: 'Close' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(button).toHaveFocus()
})

it('has an example that is right', () => {
  const outcomes = ['yes', 'no'].map(id => ({ id, label: id }))
  const people = [
    { id: 'you', yes: EXAMPLE.you },
    { id: 'ben', yes: EXAMPLE.ben },
  ]
  const paidToYou = (happened: string) =>
    calculateResults(
      people.map(({ id }) => ({ id, name: id, maxBet: new Decimal(EXAMPLE.amount) })),
      people.flatMap(({ id, yes }) =>
        [yes, 100 - yes].map((percent, i) => ({
          participantId: id,
          outcomeId: outcomes[i].id,
          probability: new Decimal(percent),
          touched: true,
        }))
      ),
      outcomes,
      happened,
      ''
    )
      .payouts.find(p => p.participantId === 'you')!
      .amount.toFixed(2)
  expect(paidToYou('yes')).toBe(EXAMPLE.ifYes)
  expect(paidToYou('no')).toBe(`-${EXAMPLE.ifNo}`)
})
