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
const NAME = 'New prediction or wager'
const form = async () => within(await screen.findByRole('form', { name: NAME }))
const claimField = () => screen.getByRole('textbox', { name: 'What do you think will happen?' })
const people = () => screen.getByRole('combobox', { name: 'Who bets with you? (optional)' })
const add = async (typed: string, option: string) => {
  await userEvent.type(people(), typed)
  await userEvent.click(await screen.findByRole('option', { name: new RegExp(`^${option}`) }))
}
const number = (name: string) => screen.getByRole('spinbutton', { name })
const button = (name: string) => screen.getByRole('button', { name })

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  localStorage.setItem('howsure.shortcuts', 'on')
  server['GET /api/people'] = ok({ people: [{ name: 'Baani', username: 'baani' }] })
  setWidth(1280)
  return stop
})

describe('the short form above the table', () => {
  it('stays closed until the user opens it again', async () => {
    await visit('/claims')
    const toggle = () => screen.findByRole('button', { name: NAME })
    expect(await toggle()).toHaveAttribute('aria-expanded', 'true')
    await userEvent.type(claimField(), 'It snows')
    await userEvent.click(await toggle())
    expect(screen.queryByRole('form')).toBeNull()
    cleanup()
    await visit('/claims')
    expect(await toggle()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('c')
    expect(claimField()).toHaveValue('It snows')
  })

  it('saves a prediction without other people, with only the keyboard', async () => {
    server['POST /api/claims'] = ok(RAIN)
    await visit('/claims')
    await form()
    await userEvent.click(claimField())
    await userEvent.keyboard('It rains{Enter}70{Enter}')
    expect(await screen.findByText(/^“It rains” is saved\. Only you see it/)).toBeVisible()
    expect(sent('POST /api/claims')).toMatchObject([
      { text: 'It rains', probabilities: [7000, 3000] },
    ])
    expect(claimField()).toHaveValue('')
    expect(claimField()).toHaveFocus()
    expect(screen.getByRole('link', { name: 'bet on it' })).toHaveAttribute(
      'href',
      '/claims/RAIN#bet'
    )
    await waitFor(() => expect(sent(PREDICTIONS)).toHaveLength(2))
  })

  it('bets with a new guest in one request', async () => {
    server['POST /api/wagers'] = ok(RAIN)
    await visit('/claims')
    await form()
    await userEvent.click(claimField())
    await userEvent.keyboard('It rains{Enter}70')
    await add('Nora', 'Add Nora as a guest')
    expect(button('Remove Nora')).toBeVisible()
    await userEvent.clear(number('How likely is it for Nora, in percent?'))
    await userEvent.type(number('How likely is it for Nora, in percent?'), '20')
    await userEvent.click(button('Wager with Nora'))
    expect(await screen.findByText(/^“It rains” is saved\./)).toBeVisible()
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
          { name: 'Nora', probabilities: [2000, 8000], maxBet: 500 },
        ],
      },
    ])
    expect(sent('POST /api/claims')).toEqual([])
    expect(screen.queryByRole('button', { name: 'Remove Nora' })).toBeNull()
    await waitFor(() => expect(sent(WAGERS).length).toBeGreaterThan(1))
  })

  it('finds somebody with an account, who says their own number', async () => {
    server['POST /api/claims'] = ok(RAIN)
    server['POST /api/claims/RAIN/rounds'] = ok(RAIN)
    await visit('/claims')
    await form()
    await userEvent.type(claimField(), 'It rains{Enter}70')
    await userEvent.type(people(), 'baa')
    expect(await screen.findByRole('option', { name: /^Baani/ })).toBeVisible()
    await userEvent.keyboard('{Enter}')
    expect(button('Remove Baani')).toBeVisible()
    expect(screen.queryByRole('spinbutton', { name: /for Baani/ })).toBeNull()
    await userEvent.click(button('Invite Baani'))
    await screen.findByText(/^“It rains” is saved\./)
    expect(sent('POST /api/claims/RAIN/rounds')).toMatchObject([
      { guests: [], invitations: [{ kind: 'username', text: 'baani' }] },
    ])
  })

  it('becomes a prediction again without the people', async () => {
    await visit('/claims')
    await form()
    expect(button('Save prediction')).toBeVisible()
    await add('Nora', 'Add Nora as a guest')
    await userEvent.click(button('Remove Nora'))
    expect(button('Save prediction')).toBeVisible()
  })

  it('works without a connection', async () => {
    connect(false)
    await visit('/claims')
    await form()
    await userEvent.type(claimField(), 'It rains')
    await add('Nora', 'Add Nora as a guest')
    await userEvent.click(button('Wager with Nora'))
    const waiting = await screen.findByRole('region', { name: 'Waiting to be sent' })
    expect(waiting).toHaveTextContent('It rainsNew wager: You: Yes 50%; Nora: Yes 50%')
    server['POST /api/wagers'] = ok(RAIN)
    connect(true)
    await waitFor(() => expect(sent('POST /api/wagers')).toHaveLength(1))
  })

  it('says what is missing', async () => {
    await visit('/claims')
    await form()
    await add('Omar', 'Add Omar as a guest')
    const start = button('Wager with Omar')
    const says = async (text: string) => {
      await userEvent.click(start)
      expect(await screen.findByRole('alert')).toHaveTextContent(text)
    }
    await says('Say what the wager is about.')
    await userEvent.type(claimField(), 'It rains')
    await says('Another person cannot have your name.')
    expect(sent('POST /api/wagers')).toEqual([])
  })

  it('goes on in "New" for more outcomes, with the people', async () => {
    await visit('/claims')
    await form()
    await userEvent.type(claimField(), 'It rains')
    await add('Nora', 'Add Nora as a guest')
    await userEvent.click(screen.getByRole('link', { name: 'More fields' }))
    await heading('What do you think will happen?')
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('It rains')
    expect(button('Wager with Nora')).toBeVisible()
  })

  it('is one field on a phone until somebody uses it', async () => {
    setWidth(390)
    await visit('/claims')
    await form()
    expect(screen.queryByRole('button', { name: 'Save prediction' })).toBeNull()
    await userEvent.click(claimField())
    button('Save prediction')
  })
})
