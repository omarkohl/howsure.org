import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  heading,
  logIn,
  ok,
  sent,
  server,
  setWidth,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import type { Claim } from './claims'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

const RAIN: Claim = {
  ...NOT_SHARED,
  id: 'RAIN',
  text: 'It rains',
  details: '',
  expectedOn: null,
  createdAt: 1_790_000_000,
  ...UNCHANGED,
  stakes: null,
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [
    {
      id: 11,
      participant: 5,
      round: null,
      createdAt: 1_790_000_000,
      madeAt: null,
      probabilities: [7000, 3000],
      note: '',
      mayDelete: true,
    },
  ],
  rounds: [],
  waiting: null,
  result: null,
  score: null,
  settlements: [],
  proposals: [],
  may: {
    ...NO_ROUND_WAITS,
    addEntry: true,
    addRound: true,
    edit: true,
    changeOutcomes: true,
    setResult: true,
    delete: true,
  },
}

const PREDICTIONS = 'GET /api/claims?kind=predictions'
const WAGERS = 'GET /api/claims?kind=wagers'
const form = (name: string) => screen.findByRole('form', { name })

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[PREDICTIONS] = ok({ claims: [] })
  server[WAGERS] = ok({ claims: [] })
  setWidth(1280)
  return stop
})

describe('a short form', () => {
  const toggle = (name: string) => screen.findByRole('button', { name })

  it('stays closed on its own page, until the user opens it again', async () => {
    await visit('/claims')
    expect(await toggle('New prediction')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.type(
      screen.getByRole('textbox', { name: 'What do you think will happen?' }),
      'It snows'
    )
    await userEvent.click(await toggle('New prediction'))
    expect(screen.queryByRole('form')).toBeNull()

    for (const [url, name] of [
      ['/', 'New prediction'],
      ['/claims?kind=wagers', 'New wager'],
    ]) {
      cleanup()
      await visit(url)
      expect(await form(name)).toBeVisible()
    }

    cleanup()
    await visit('/claims')
    expect(await toggle('New prediction')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('form')).toBeNull()
    await userEvent.keyboard('c')
    expect(screen.getByRole('textbox', { name: 'What do you think will happen?' })).toHaveValue(
      'It snows'
    )
    cleanup()
    await visit('/claims')
    expect(await form('New prediction')).toBeVisible()
  })
})

describe('the short form above the predictions', () => {
  it('saves one, and the list follows', async () => {
    server['POST /api/claims'] = ok(RAIN)
    await visit('/claims')
    await within(await form('New prediction')).findByRole('spinbutton')
    await userEvent.click(screen.getByRole('textbox', { name: 'What do you think will happen?' }))
    await userEvent.keyboard('It rains{Enter}70{Enter}')
    expect(await screen.findByText(/^“It rains” is saved\. Only you see it/)).toBeVisible()
    expect(sent('POST /api/claims')).toMatchObject([
      { text: 'It rains', probabilities: [7000, 3000] },
    ])
    await waitFor(() => expect(sent(PREDICTIONS)).toHaveLength(2))
  })
})

describe('the short form above the wagers', () => {
  const type = async () => {
    const wager = within(await form('New wager'))
    await userEvent.click(wager.getByRole('textbox', { name: 'What do you bet on?' }))
    await userEvent.keyboard('It rains{Enter}70{Enter}Baani{Enter}20{Enter}{Enter}5')
    expect(sent('POST /api/wagers')).toEqual([])
  }

  it('starts one with only the keyboard, and the list follows', async () => {
    server['POST /api/wagers'] = ok(RAIN)
    await visit('/claims?kind=wagers')
    await type()
    expect(screen.getByText('What does Baani say?')).toBeVisible()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByText(/^“It rains” is saved/)).toBeVisible()
    expect(sent('POST /api/wagers')).toEqual([
      {
        key: expect.any(String),
        text: 'It rains',
        details: '',
        expectedOn: null,
        outcomes: ['Yes', 'No'],
        stakes: expect.any(String),
        participants: [
          { name: null, probabilities: [7000, 3000], maxBet: 500 },
          { name: 'Baani', probabilities: [2000, 8000], maxBet: 500 },
        ],
      },
    ])
    expect(screen.getByRole('link', { name: 'Open it' })).toHaveAttribute('href', '/claims/RAIN')
    const claim = screen.getByRole('textbox', { name: 'What do you bet on?' })
    expect(claim).toHaveValue('')
    expect(claim).toHaveFocus()
    await waitFor(() => expect(sent(WAGERS)).toHaveLength(2))
  })

  it('works without a connection', async () => {
    connect(false)
    await visit('/claims?kind=wagers')
    await type()
    await userEvent.keyboard('{Enter}')
    const waiting = await screen.findByRole('region', { name: 'Waiting to be sent' })
    expect(waiting).toHaveTextContent('It rainsNew wager: You: Yes 70%; Baani: Yes 20%')
    server['POST /api/wagers'] = ok(RAIN)
    connect(true)
    await waitFor(() => expect(sent('POST /api/wagers')).toHaveLength(1))
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Waiting to be sent' })).toBeNull()
    )
  })

  it('says what is missing', async () => {
    await visit('/claims?kind=wagers')
    const wager = within(await form('New wager'))
    const start = wager.getByRole('button', { name: 'Start wager' })
    const says = async (text: string) => {
      await userEvent.click(start)
      expect(await screen.findByRole('alert')).toHaveTextContent(text)
    }
    await says('The claim is empty.')
    await userEvent.type(wager.getByRole('textbox', { name: 'What do you bet on?' }), 'It rains')
    await says('The other person needs a name.')
    const name = wager.getByRole('textbox', { name: 'Name of the other person' })
    await userEvent.type(name, 'Omar')
    await says('Another person cannot have your name.')
    await userEvent.clear(name)
    await userEvent.type(name, 'Baani')
    await says('The amount must be between 0.01 and 99,999,999.99.')
    expect(sent('POST /api/wagers')).toEqual([])
  })

  it('goes on in "New" for more people or outcomes', async () => {
    await visit('/claims?kind=wagers')
    await type()
    await userEvent.click(
      screen.getByRole('link', { name: 'Invite somebody, more people or outcomes' })
    )
    await heading('What do you think will happen?')
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('It rains')
    expect(screen.getByRole('spinbutton', { name: 'Your probability for Yes' })).toHaveValue(70)
  })

  it('is one field on a phone until somebody uses it', async () => {
    setWidth(390)
    await visit('/claims?kind=wagers')
    const wager = within(await form('New wager'))
    expect(wager.queryByRole('button', { name: 'Start wager' })).toBeNull()
    await userEvent.click(wager.getByRole('textbox', { name: 'What do you bet on?' }))
    wager.getByRole('button', { name: 'Start wager' })
  })
})
