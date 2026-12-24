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
  startFakeServer,
  visit,
} from '../test/fakeServer'
import type { ClaimSummary } from './claims'
import { dayOf } from './days'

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
  },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  probabilities: [7000, 3000],
  updatedAt: 1_790_000_000,
})

const tasks = (...results: ClaimSummary[]) => ok({ results, hasClaims: true })
const TASKS = 'GET /api/tasks'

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
    // What needs the user comes before what could be done
    const order = screen.getAllByRole('link').map(link => link.textContent ?? '')
    const at = (text: string) => order.findIndex(name => name.startsWith(text))
    expect(at('Long ago')).toBeLessThan(at('Tomorrow'))
    expect(at('Tomorrow')).toBeLessThan(at('New prediction'))
  })

  it('says so if nothing waits', async () => {
    server[TASKS] = tasks()
    await visit('/')
    expect(await screen.findByText(/^Nothing waits for you/)).toHaveTextContent(
      'the day on which you expect its result'
    )
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.getByRole('link', { name: 'New prediction' })).toBeVisible()
  })

  it('shows only what comes next if nothing is due', async () => {
    server[TASKS] = tasks(claim('Tomorrow', day(1)))
    await visit('/')
    expect(links(await section('Expected next'))).toEqual([expect.stringContaining('Tomorrow')])
    expect(screen.getByText('Nothing waits for you now.')).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Do you know the result?' })).toBeNull()
  })

  it('explains itself to a new account', async () => {
    server[TASKS] = ok({ results: [], hasClaims: false })
    await visit('/')
    expect(await screen.findByText(/you see how good your prediction was/)).toBeVisible()
    expect(screen.queryByText(/Nothing waits/)).toBeNull()
    expect(screen.getByRole('link', { name: 'New prediction' })).toBeVisible()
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
    const { answer, arrive } = delayed({ results: [claim('Of Baani', day(0))], hasClaims: true })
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
    expect(screen.getByRole('link', { name: 'New prediction' })).toBeVisible()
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
