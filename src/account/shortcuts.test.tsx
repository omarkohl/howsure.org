import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
  UNCHANGED,
} from '../test/fakeServer'
import type { Claim, ClaimSummary } from './claims'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

const claim = (id: string): Claim => ({
  ...NOT_SHARED,
  ...{
    id,
    text: `It is ${id}`,
    details: '',
    expectedOn: null,
    createdAt: 1,
    stakes: null,
    ...UNCHANGED,
  },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [
    {
      ...{
        id: 11,
        participant: 5,
        round: null,
        createdAt: 1,
        note: '',
        madeAt: null,
        mayDelete: false,
      },
      probabilities: [7000, 3000],
    },
  ],
  ...{ rounds: [], waiting: null, result: null, score: null, settlements: [] },
  proposals: [],
  may: {
    ...NO_ROUND_WAITS,
    ...{ addEntry: true, addRound: true, edit: true },
    ...{ changeOutcomes: true, setResult: true, delete: true },
  },
})
const summary = (id: string): ClaimSummary => ({
  ...{ id, text: `It is ${id}`, expectedOn: null, others: [], result: null, stakes: null },
  ...{
    payout: null,
    score: null,
    waiting: false,
    asked: false,
    hasBet: true,
    mayWithdraw: false,
    shared: false,
    left: false,
    proposals: [],
    outcomes: claim(id).outcomes,
    probabilities: [7000, 3000],
    updatedAt: 1,
  },
})

const { keyboard } = userEvent
const link = (name: string) => screen.findByRole('link', { name: new RegExp(name) })
const help = () => screen.findByRole('dialog', { name: 'Keyboard shortcuts' })

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  setWidth(1280)
  server['GET /api/claims?kind=predictions'] = ok({
    claims: ['A', 'B', 'C'].map(summary),
  })
  server['GET /api/claims?kind=wagers'] = ok({ claims: [] })
  for (const id of ['A', 'B', 'C']) server[`GET /api/claims/${id}`] = ok(claim(id))
  return cleanUp
})

describe('the keyboard', () => {
  it('leads to the pages', async () => {
    await visit('/')
    await heading(/^Hello/)
    await keyboard('gp')
    expect(await heading('My predictions')).toHaveFocus()
    await keyboard('gw')
    expect(await heading('My wagers')).toHaveFocus()
    await keyboard('n')
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    expect(field).toHaveFocus()
    expect(field).toHaveValue('') // not the letter
    await keyboard('gp?')
    expect(field).toHaveValue('gp?')
  })

  it('goes through a list, and on from the same claim after coming back', async () => {
    await visit('/claims')
    await link('It is A')
    await keyboard('j')
    expect(await link('It is A')).toHaveFocus()
    await keyboard('j{ArrowDown}')
    expect(await link('It is C')).toHaveFocus()
    await keyboard('jk')
    expect(await link('It is B')).toHaveFocus()
    await keyboard('{Enter}')
    expect(await heading('It is B')).toHaveFocus()
    await keyboard('gp')
    await link('It is B')
    await keyboard('j')
    expect(await link('It is B')).toHaveFocus()
    await keyboard('/')
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus()
  })

  it('does what the buttons of a claim do', async () => {
    await visit('/claims/A')
    await heading('It is A')
    await keyboard('u')
    expect(await heading('Update my numbers')).toHaveFocus()
    await keyboard('e') // not from inside a form
    expect(await heading('Update my numbers')).toBeVisible()
    server['POST /api/claims/A/entries'] = ok(claim('A'))
    await userEvent.type(screen.getByRole('textbox', { name: /^What has changed/ }), 'Wind')
    await keyboard('{Control>}{Enter}{/Control}')
    expect(await heading('It is A')).toBeVisible()
    expect(sent('POST /api/claims/A/entries')).toMatchObject([{ note: 'Wind' }])

    await keyboard('r')
    expect(screen.getByRole('region', { name: 'What happened?' })).toBeVisible()
    await keyboard('{Escape}')
    expect(screen.queryByRole('region', { name: 'What happened?' })).toBeNull()
    await keyboard('w')
    expect(await heading('What do the others think?')).toBeVisible()
  })

  it('shows how it works, and only what works on this page', async () => {
    await visit('/claims/A')
    await heading('It is A')
    await keyboard('?')
    const here = within(within(await help()).getByRole('region', { name: 'On this page' }))
    expect(here.getAllByRole('definition').map(d => d.textContent)).toEqual([
      'Update my numbers',
      'Set result',
      'Make it a wager',
      'Edit',
    ])
    await keyboard('n') // behind the help, nothing happens
    expect(await help()).toBeVisible()
    await keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()

    await keyboard('gw')
    await heading('My wagers')
    await keyboard('?')
    expect(await help()).toHaveTextContent('Next in the list')
    expect(await help()).not.toHaveTextContent('Set result')
  })

  it('can be told to leave single keys alone', async () => {
    const { unmount } = await visit('/')
    await heading(/^Hello/)
    await userEvent.click(screen.getByRole('button', { name: 'Keyboard shortcuts' }))
    await userEvent.click(within(await help()).getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await keyboard('?n')
    expect(screen.queryByRole('dialog')).toBeNull()
    unmount()
    await visit('/')
    await keyboard('n')
    expect(await heading(/^Hello/)).toBeVisible()
  })

  it('belongs to the browser if another key is held down', async () => {
    await visit('/')
    await heading(/^Hello/)
    fireEvent.keyDown(document.body, { key: 'n', ctrlKey: true })
    fireEvent.keyDown(document.body, { key: 'n', metaKey: true })
    expect(await heading(/^Hello/)).toBeVisible()
  })
})

describe('on a wide screen', () => {
  it('a claim shows all of its parts at once', async () => {
    await visit('/claims/A#log')
    await heading('It is A')
    expect(screen.queryByRole('tab')).toBeNull()
    for (const name of ['Now', 'Log', 'Chart', 'Details'])
      expect(screen.getByRole('region', { name })).toBeVisible()
    expect(screen.getByRole('link', { name: 'My predictions' })).toHaveAttribute('href', '/claims')
  })

  it('a new prediction shows all of its fields, and says that a wager can follow', async () => {
    server['POST /api/claims'] = refused(400, 'invalid')
    await visit('/new')
    expect(await screen.findByRole('button', { name: 'Add Outcome' })).toBeVisible()
    expect(screen.getByText(/you can still make it a wager later/)).toBeVisible()
  })
})
