import { act, cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BAANI,
  connect,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  remember,
  sent,
  server,
  setWidth,
  startFakeServer,
  visit,
  UNCHANGED,
} from '../test/fakeServer'
import type { Claim, ClaimSummary } from './claims'
import { dayOf } from './days'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

/** A day as many days away from the present one of the user. */
const day = (away: number) => {
  const now = new Date()
  return dayOf(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + away, 12).getTime() / 1000
  )
}

const claim = (text: string, expectedOn: string): ClaimSummary => ({
  ...{
    id: text,
    text,
    expectedOn,
    others: [],
    result: null,
    stakes: null,
    payout: null,
    score: null,
    waiting: false,
    asked: false,
    hasBet: true,
    mayWithdraw: false,
    shared: false,
    left: false,
    proposals: [],
  },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  probabilities: [7000, 3000],
  updatedAt: 1_790_000_000,
})

const tasks = (...results: ClaimSummary[]) =>
  ok({
    invitations: [],
    rounds: [],
    proposals: [],
    results,
    latest: [],
    payments: { toGet: 0, toPay: 0, forOthers: 0 },
    hasClaims: true,
  })
const TASKS = 'GET /api/tasks'

const claimField = () => screen.getByRole('textbox', { name: 'What do you think will happen?' })
const number = () => screen.getByRole('spinbutton', { name: /^How likely is it/ })

const section = async (name: string) => within(await screen.findByRole('region', { name }))
const links = (inside: Awaited<ReturnType<typeof section>>) =>
  inside.queryAllByRole('link').map((link: HTMLElement) => link.textContent)

beforeEach(() => {
  const cleanUp = startFakeServer()
  logIn()
  return cleanUp
})

describe('the start page', () => {
  it('begins with the results that are expected by now', async () => {
    server[TASKS] = tasks(
      claim('Long ago', day(-40)),
      {
        ...claim('Today', day(0)),
        ...{ stakes: 'eur', others: ['Tom', null], probabilities: [2500, 7500] },
      },
      claim('Tomorrow', day(1)),
      claim('Next year', day(365)),
      claim('In two years', day(730)),
      claim('In three years', day(1095))
    )
    await visit('/')
    await heading('Hello, omar')
    const due = await section('Do you know the result?')
    expect(links(due)).toEqual([
      expect.stringMatching(/^Long ago.*Yes 70%.*Result expected on/),
      expect.stringMatching(
        /^Today.*You say Yes 25%.*With Tom, Deleted account.*Result expected on/
      ),
    ])
    expect(due.getByText(/choose a later day/)).toBeVisible()
    expect(due.getByRole('link', { name: /Long ago/ })).toHaveAttribute('href', '/claims/Long ago')
    const next = await section('Expected next')
    expect(links(next)).toEqual([
      expect.stringContaining('Tomorrow'),
      expect.stringContaining('Next year'),
      expect.stringContaining('In two years'),
    ])
  })

  it('says so if nothing waits', async () => {
    server[TASKS] = tasks()
    await visit('/')
    expect(await screen.findByText(/^Nothing waits for you/)).toHaveTextContent(
      'the day on which you expect its result'
    )
    expect(screen.queryByRole('region')).toBeNull()
    expect(claimField()).toBeVisible()
  })

  it('shows only what comes next if nothing is due', async () => {
    server[TASKS] = tasks(claim('Tomorrow', day(1)))
    await visit('/')
    expect(links(await section('Expected next'))).toEqual([expect.stringContaining('Tomorrow')])
    expect(screen.getByText('Nothing waits for you now.')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Do you know the result?' })).toBeNull()
  })

  it('explains itself to a new account', async () => {
    server[TASKS] = ok({
      invitations: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: [],
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: false,
    })
    await visit('/')
    expect(await screen.findByText(/you see how good your prediction was/)).toBeVisible()
    expect(screen.queryByText(/Nothing waits/)).toBeNull()
    expect(claimField()).toBeVisible()
  })

  it('moves what comes next to the tasks when its day comes, also without a connection', async () => {
    server[TASKS] = tasks(claim('Tomorrow', day(1)))
    await visit('/')
    await section('Expected next')
    cleanup()
    connect(false)
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 24 * 60 * 60 * 1000 })
    await visit('/')
    expect(links(await section('Do you know the result?'))).toEqual([
      expect.stringContaining('Tomorrow'),
    ])
    expect(screen.getByText(/No connection to the server. This is from/)).toBeVisible()
  })

  it('asks again when the page is looked at again, for example on the next day', async () => {
    server[TASKS] = tasks(claim('Tomorrow', day(1)))
    await visit('/')
    await section('Expected next')
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 24 * 60 * 60 * 1000 })
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(links(await section('Do you know the result?'))).toEqual([
      expect.stringContaining('Tomorrow'),
    ])
    await waitFor(() => expect(sent(TASKS)).toHaveLength(2))
  })

  it('does not say that nothing waits below something that is not saved yet', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    cleanup()
    connect(true)
    server[TASKS] = tasks()
    await visit('/')
    await section('Not saved yet')
    expect(await screen.findByText(/appears here on the day/)).toBeVisible()
    expect(screen.queryByText(/Nothing waits/)).toBeNull()
  })

  it('shows nothing of one account to the next one, not even while it loads', async () => {
    server[TASKS] = tasks(claim('Of Omar', day(0)))
    await visit('/')
    await section('Do you know the result?')
    const { answer, arrive } = delayed({
      ...{ invitations: [], rounds: [], proposals: [] },
      results: [claim('Of Baani', day(0))],
      latest: [],
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: true,
    })
    server[TASKS] = answer
    inAnotherTab(BAANI)
    await heading('Hello, baani')
    expect(screen.getByRole('main')).not.toHaveTextContent('Of Omar')
    await arrive()
    expect(links(await section('Do you know the result?'))).toEqual([
      expect.stringContaining('Of Baani'),
    ])
  })

  it('still leads on if the server has a problem', async () => {
    server[TASKS] = refused(500, 'internal', 'Something went wrong on the server.')
    await visit('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(claimField()).toBeVisible()
    server[TASKS] = tasks(claim('Today', day(0)))
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    await section('Do you know the result?')
  })

  it('shows nothing of an ended session, but the tasks of whoever logs in next', async () => {
    server['GET /api/me'] = NOT_LOGGED_IN
    server[TASKS] = NOT_LOGGED_IN
    await visit('/')
    expect(await screen.findByText(/Your session has ended/)).toBeVisible()
    expect(screen.queryByText('Message of not_logged_in')).toBeNull()
    expect(screen.queryByText('Loading…')).toBeNull()
    server[TASKS] = tasks(claim('Of Baani', day(0)))
    inAnotherTab(BAANI)
    await heading('Hello, baani')
    expect(links(await section('Do you know the result?'))).toEqual([
      expect.stringContaining('Of Baani'),
    ])
  })
})

describe('the form on the start page', () => {
  const POST = 'POST /api/claims'
  /** Saves like the server. */
  const saveNewClaims = () => {
    server[POST] = body => {
      const { text, outcomes, probabilities, expectedOn, details, note } = body as {
        text: string
        outcomes: string[]
        probabilities: number[]
        expectedOn: string | null
        details: string
        note: string
      }
      const saved: Claim = {
        ...NOT_SHARED,
        ...{
          id: text.replace(/ /g, '-'),
          text,
          details,
          expectedOn,
          createdAt: 1,
          stakes: null,
          ...UNCHANGED,
        },
        outcomes: outcomes.map((label, i) => ({ id: i + 1, label })),
        participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
        entries: [
          {
            id: 1,
            participant: 5,
            round: null,
            createdAt: 1,
            probabilities,
            note,
            madeAt: null,
            mayDelete: false,
          },
        ],
        ...{ rounds: [], waiting: null, result: null, score: null, settlements: [] },
        proposals: [],
        may: {
          ...NO_ROUND_WAITS,
          ...{ addEntry: true, addRound: true, edit: true },
          ...{ changeOutcomes: true, setResult: true, delete: true },
        },
      }
      server[`GET /api/claims/${saved.id}`] = ok(saved)
      server[TASKS] = ok({
        invitations: [],
        rounds: [],
        proposals: [],
        results: [],
        latest: [claim(text, '')],
        payments: { toGet: 0, toPay: 0, forOthers: 0 },
        hasClaims: true,
      })
      return ok(saved)
    }
  }

  it('saves one prediction after the other with the keyboard only', async () => {
    saveNewClaims()
    await visit('/')
    await screen.findByText(/^Nothing waits/)
    expect(claimField()).not.toHaveFocus() // the keys are shortcuts until then
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull() // on a phone
    await userEvent.click(claimField())
    await userEvent.keyboard('It snows{Enter}')
    expect(number()).toHaveFocus()
    await userEvent.keyboard('80{Enter}')

    expect(await screen.findByText(/“It snows” is saved/)).toBeVisible()
    expect(links(await section('Latest'))).toEqual([expect.stringContaining('It snows')])
    expect(claimField()).toHaveFocus()
    expect(claimField()).toHaveValue('')
    expect(number()).toHaveValue(50)
    await userEvent.keyboard('Tom runs{Enter}30{Enter}')
    expect(await screen.findByText(/“Tom runs” is saved/)).toBeVisible()
    expect(sent(POST)).toEqual([
      expect.objectContaining({ text: 'It snows', probabilities: [8000, 2000], expectedOn: null }),
      expect.objectContaining({ text: 'Tom runs', probabilities: [3000, 7000] }),
    ])
    const [first, second] = sent(POST) as { key: string }[]
    expect(first.key).not.toBe(second.key)
    expect(screen.getByRole('link', { name: 'bet on it' })).toHaveAttribute(
      'href',
      '/claims/Tom-runs#bet'
    )
  })

  it('goes from field to field with Tab, and out of them with Escape', async () => {
    setWidth(1280)
    await visit('/')
    await userEvent.click(claimField())
    const fields = [number(), screen.getByLabelText('Result expected (optional)')]
    for (const field of fields) {
      await userEvent.tab()
      expect(field).toHaveFocus() // not the slider, which says the same as the number
    }
    for (const field of [claimField(), ...fields]) {
      await userEvent.click(field)
      await userEvent.keyboard('{Escape}')
      expect(document.body).toHaveFocus()
      await userEvent.keyboard('?')
      expect(await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    }
    expect(claimField()).toHaveValue('')
  })

  it('keeps what was typed if it cannot be saved', async () => {
    server[POST] = refused(400, 'invalid_input', 'The claim is missing.')
    await visit('/')
    await userEvent.type(claimField(), 'It snows{Enter}80{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent('The claim is missing.')
    expect(claimField()).toHaveValue('It snows')
    cleanup()
    await visit('/')
    await waitFor(() => expect(claimField()).toHaveValue('It snows'))
    expect(number()).toHaveValue(80)
  })

  it('leads to all fields with what is typed, and loses nothing on the way back', async () => {
    saveNewClaims()
    await visit('/')
    await userEvent.type(claimField(), 'It snows{Enter}80')
    await userEvent.click(screen.getByRole('link', { name: 'More fields' }))
    await heading('What do you think will happen?')
    const text = () => screen.getByRole('textbox', { name: 'Claim' })
    expect(text()).toHaveValue('It snows')
    await userEvent.type(text(), ' again')

    act(() => window.history.back())
    await heading('Hello, omar')
    expect(claimField()).toHaveValue('It snows again')

    // The short form has no field for this one
    await userEvent.click(screen.getByRole('link', { name: 'More fields' }))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Why? (optional)' }), 'Clouds')
    act(() => window.history.back())
    await heading('Hello, omar')
    expect(claimField()).toHaveValue('')
    const waiting = await section('Not saved yet')
    await userEvent.click(waiting.getByRole('link', { name: 'It snows again' }))
    await heading('What do you think will happen?')
    expect(screen.getByRole('textbox', { name: 'Why? (optional)' })).toHaveValue('Clouds')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(await heading('It snows again')).toBeVisible()
    await userEvent.click(screen.getByRole('link', { name: 'Home' }))
    await heading('Hello, omar')
    expect(claimField()).toHaveValue('')
    expect(screen.queryByRole('region', { name: 'Not saved yet' })).toBeNull()
  })

  it('keeps what is not saved on the device without a connection', async () => {
    connect(false)
    await visit('/')
    await userEvent.type(claimField(), 'It snows')
    expect(screen.getByText(/^No connection: save it anyway/)).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Not saved yet' })).toBeNull() // it is right here
    sessionStorage.clear() // the tab is closed
    cleanup()
    await visit('/')
    expect(links(await section('Not saved yet'))).toEqual(['It snows'])
  })

  it('shows nothing of it to the next user', async () => {
    await visit('/')
    await userEvent.type(claimField(), 'My secret')
    inAnotherTab(BAANI)
    await heading('Hello, baani')
    expect(claimField()).toHaveValue('')
  })
})

it('has a table for each group on a wide screen', async () => {
  setWidth(1280)
  server[TASKS] = ok({
    ...{ invitations: [], rounds: [], proposals: [] },
    results: [
      { ...claim('Today', day(0)), stakes: 'eur', others: ['Tom'] },
      claim('Tomorrow', day(1)),
    ],
    latest: [{ ...claim('Some day', ''), expectedOn: null }],
    payments: { toGet: 0, toPay: 0, forOthers: 0 },
    hasClaims: true,
  })
  await visit('/')
  const group = async (name: string) =>
    within(await screen.findByRole('table', { name }))
      .getAllByRole('row')
      .slice(1)
      .map(row => [...row.children].slice(0, 4).map(cell => cell.textContent))
  expect(await group('Do you know the result?')).toEqual([['Today', 'Wager', 'Yes 70%', 'Tom']])
  expect(await group('Expected next')).toEqual([['Tomorrow', 'Prediction', 'Yes 70%', '–']])
  expect(await group('Latest')).toEqual([['Some day', 'Prediction', 'Yes 70%', '–']])
  // All fields are there without a click
  expect(screen.getByRole('button', { name: 'Save' })).toBeVisible()
})

describe('the link that turns reminders off', () => {
  const OFF = 'POST /api/reminders/off'
  const turnOff = async () =>
    userEvent.click(await screen.findByRole('button', { name: 'Turn off' }))

  it('works without a login, but not before the click', async () => {
    localStorage.clear()
    server['GET /api/me'] = NOT_LOGGED_IN
    server[OFF] = { status: 204 }
    await visit('/reminders#TOKEN')
    expect(await heading('Turn off reminders?')).toBeVisible()
    await waitFor(() => expect(document.title).toMatch(/^Reminders/))
    expect(sent(OFF)).toEqual([])
    await turnOff()
    expect(await heading('Reminders are off')).toHaveFocus()
    expect(sent(OFF)).toEqual([{ token: 'TOKEN' }])
    expect(screen.queryByRole('button', { name: 'Turn off' })).toBeNull()
  })

  it('is another one if another link is opened in the same tab', async () => {
    server[OFF] = refused(410, 'link_over', 'This link does not work any more.')
    await visit('/reminders#OLD')
    await turnOff()
    await screen.findByRole('alert')
    server[OFF] = { status: 204 }
    window.history.pushState(null, '', '/reminders#NEW')
    act(() => void window.dispatchEvent(new PopStateEvent('popstate')))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    await turnOff()
    await heading('Reminders are off')
    expect(sent(OFF)).toEqual([{ token: 'OLD' }, { token: 'NEW' }])
  })

  it('leads to the account page if it is too old', async () => {
    remember(OMAR)
    server[OFF] = refused(410, 'link_over', 'This link does not work any more.')
    await visit('/reminders#OLD')
    await turnOff()
    expect(await screen.findByRole('alert')).toHaveTextContent('This link does not work any more.')
    await userEvent.click(
      within(screen.getByRole('main')).getByRole('link', { name: 'account page' })
    )
    expect(await heading('Account')).toBeVisible()
  })

  it('leads there too if a part of it is missing', async () => {
    await visit('/reminders')
    expect(await heading('Turn off reminders?')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Turn off' })).toBeNull()
    expect(
      within(screen.getByRole('main')).getByRole('link', { name: 'account page' })
    ).toBeVisible()
  })
})
