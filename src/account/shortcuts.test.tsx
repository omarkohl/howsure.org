import { act, fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  heading,
  logIn,
  ok,
  OMAR,
  refused,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
  UNCHANGED,
  openMenu,
  turnOnShortcuts,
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
  ...{
    id,
    text: `It is ${id}`,
    expectedOn: null,
    others: [],
    usernames: [],
    invited: [],
    result: null,
    stakes: null,
  },
  ...{
    payout: null,
    score: null,
    waiting: false,

    hasBet: true,

    shared: false,
    left: false,
    seenBy: null,
    proposals: [],
    bets: [],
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
  turnOnShortcuts()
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
    await keyboard('gt')
    expect(await heading('Wagers and predictions')).toHaveFocus()
    await keyboard('n')
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    expect(field).toHaveFocus()
    expect(field).toHaveValue('') // not the letter
    await keyboard('gt?')
    expect(field).toHaveValue('gt?')
  })

  it('goes through a list, and on from the same claim after coming back', async () => {
    await visit('/wagers')
    await link('It is A')
    await keyboard('j')
    expect(await link('It is A')).toHaveFocus()
    await keyboard('j{ArrowDown}')
    expect(await link('It is C')).toHaveFocus()
    await keyboard('jk')
    expect(await link('It is B')).toHaveFocus()
    await keyboard('{Enter}') // beside the table
    expect(await link('It is B')).toHaveFocus()
    await keyboard('{Enter}')
    expect(await heading('It is B')).toHaveFocus()
    await keyboard('gt')
    await link('It is B')
    await keyboard('j')
    expect(await link('It is B')).toHaveFocus()
    await keyboard('/')
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveFocus()
  })

  it('does what the buttons of a claim do', async () => {
    await visit('/wagers/A')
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
    await visit('/wagers/A')
    await heading('It is A')
    await keyboard('?')
    const here = within(within(await help()).getByRole('region', { name: 'On this page' }))
    expect(here.getAllByRole('definition').map(d => d.textContent)).toEqual([
      'Update my numbers',
      'Resolve',
      'Make it a wager',
      'Edit',
    ])
    await keyboard('n') // behind the help, nothing happens
    expect(await help()).toBeVisible()
    await keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()

    await keyboard('gt')
    await heading('Wagers and predictions')
    await keyboard('?')
    expect(await help()).toHaveTextContent('Next in the list')
    expect(await help()).not.toHaveTextContent('Update my numbers')
  })

  it('says for a moment how to turn them on, if somebody asks for the help', async () => {
    localStorage.clear()
    logIn()
    server['GET /api/blocks'] = ok({ people: [] })
    server['PATCH /api/me'] = ok(OMAR)
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      await visit('/account')
      await heading('Account')
      await keyboard('?')
      expect(await screen.findByText(/^Keyboard shortcuts are off/)).toBeVisible()
      act(() => void vi.advanceTimersByTime(5100))
      expect(screen.queryByText(/^Keyboard shortcuts are off/)).toBeNull()

      await keyboard('?')
      const button = await screen.findByRole('button', { name: 'Turn on now' })
      act(() => button.focus()) // now it stays
      act(() => void vi.advanceTimersByTime(20_000))
      await userEvent.click(button)
      expect(await help()).toHaveTextContent('You can turn them off')
    } finally {
      vi.useRealTimers()
    }
  })

  it('does nothing with single keys until that is turned on in the account', async () => {
    localStorage.clear()
    logIn()
    server['GET /api/blocks'] = ok({ people: [] })
    const { unmount } = await visit('/account')
    await heading('Account')
    await keyboard('n')
    expect(await heading('Account')).toBeVisible()
    await openMenu()
    expect(screen.queryByRole('button', { name: 'Keyboard shortcuts' })).toBeNull()
    await keyboard('{Escape}')

    await userEvent.click(screen.getByRole('button', { name: 'Show all shortcuts' }))
    expect(await help()).toHaveTextContent('They are off')
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    const box = () => screen.getByRole('checkbox', { name: /^Use keyboard shortcuts/ })
    await userEvent.click(box())
    unmount()
    await visit('/account')
    await heading('Account')
    expect(box()).toBeChecked()
    await keyboard('n')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveFocus()
  })

  it('resolves what is chosen in the list', async () => {
    await visit('/wagers')
    await link('It is A')
    await keyboard('r') // nothing is chosen yet
    expect(await heading('Wagers and predictions')).toBeVisible()
    await keyboard('jjr')
    expect(await heading('It is B')).toBeVisible()
    expect(await screen.findByRole('region', { name: 'What happened?' })).toBeVisible()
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
  it('a claim shows its log and its details only to whoever wants them', async () => {
    await visit('/wagers/A')
    await heading('It is A')
    const part = (name: string) => screen.queryByRole('region', { name })
    const toggle = (name: string) => userEvent.click(screen.getByRole('button', { name }))
    expect(part('Log')).toBeNull()
    await toggle('Log')
    expect(part('Log')).toBeVisible()
    await toggle('Details')
    expect(part('Details')).toBeVisible()
    expect(part('Log')).toBeNull()
    await toggle('Details')
    expect(part('Details')).toBeNull()
  })

  it('a new prediction says that a wager can follow', async () => {
    server['POST /api/claims'] = refused(400, 'invalid')
    await visit('/new')
    expect(await screen.findByText(/You can still bet on it later/)).toBeVisible()
  })
})

describe('the start of the app', () => {
  const pathAtStart = async (path: string) => {
    window.history.replaceState(null, '', path)
    vi.resetModules()
    const { openChosenStart } = await import('./userSettings')
    openChosenStart()
    return window.location.pathname
  }

  it('is the main screen, or the table for whoever wants it', async () => {
    expect(await pathAtStart('/')).toBe('/')
    localStorage.setItem('howsure.startsWithTable', 'on')
    expect(await pathAtStart('/')).toBe('/wagers')
    expect(await pathAtStart('/groups')).toBe('/groups')
  })
})
