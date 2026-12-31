import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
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
  UNCHANGED,
  goByMenu,
} from '../test/fakeServer'
import { freshWager } from '../storage/freshWager'
import { encodeWagerToHash } from '../storage/urlHash'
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
  entries: [11, 12].map(id => ({
    id,
    participant: 5,
    round: null,
    createdAt: 1_790_000_000 + id,
    probabilities: [7000, 3000],
    note: '',
    madeAt: null,
    mayDelete: true,
  })),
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
    changeOutcomes: false,
    setResult: true,
    delete: true,
  },
}

const LIST = {
  claims: [
    {
      id: 'RAIN',
      text: 'It rains',
      expectedOn: null,
      outcomes: RAIN.outcomes,
      result: null,
      stakes: null,
      others: [],
      usernames: [],
      invited: [],
      bets: [],
      payout: null,
      proposals: [],
      score: null,
      probabilities: [7000, 3000],
      updatedAt: 1_790_000_012,
    },
  ],
}
const OPEN = 'GET /api/claims?kind=predictions'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const note = (text: string | RegExp) => screen.findByText(text, { exact: false })
const NO_CONNECTION = 'No connection to the server.'

/** What this browser has kept of the answers */
async function kept(): Promise<string[]> {
  return (await caches.keys()).filter(name => name.startsWith('howsure.answers'))
}

const WAGER = encodeWagerToHash(freshWager())
const onDevice = () => JSON.stringify({ ...localStorage })

/** Without a reload, as a link does it */
function navigateTo(url: string) {
  window.history.pushState(null, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Opens the pages, so that they can be read later. */
async function readOnline() {
  await visit('/wagers')
  await screen.findByRole('link', { name: /It rains/ })
  cleanup()
  await visit('/wagers/RAIN')
  await heading('It rains')
  cleanup()
}

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server[OPEN] = ok(LIST)
  server['GET /api/claims/RAIN'] = ok(RAIN)
  return stop
})

describe('reading without a connection', () => {
  it('shows what was opened before, and since when', async () => {
    vi.setSystemTime(new Date(2026, 11, 24, 14, 3))
    await readOnline()
    vi.setSystemTime(new Date(2026, 11, 26, 9, 0))
    connect(false)

    await visit('/wagers')
    await screen.findByRole('link', { name: /It rains/ })
    expect(await note(NO_CONNECTION)).toHaveTextContent(
      'This is from 24 Dec 2026, 14:03 and can be out of date.'
    )
    await userEvent.click(screen.getByRole('link', { name: /It rains/ }))
    await heading('It rains')
    await note('24 Dec 2026, 14:03')
  })

  describe('what was never opened here', () => {
    const ALL = 'GET /api/me/offline'
    const tasks = {
      invitations: [],
      groupInvitations: [],
      notices: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: LIST.claims,
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: true,
    }
    const everything = { open: [RAIN], predictions: LIST.claims, wagers: [], tasks }
    const isKept = (address: string) =>
      waitFor(async () => {
        const [name] = await kept()
        expect(name).toBeDefined()
        expect(await (await caches.open(name)).match(address)).toBeDefined()
      })

    it('can be read and changed too, and shows the new number at once', async () => {
      server[ALL] = ok(everything)
      await visit('/stats') // any page
      await isKept('/claims/RAIN')
      cleanup()
      connect(false)

      await visit('/wagers')
      await userEvent.click(await screen.findByRole('link', { name: /It rains/ }))
      await heading('It rains')
      await userEvent.click(button('Update my numbers'))
      const field = await screen.findByRole('spinbutton')
      await userEvent.clear(field)
      await userEvent.type(field, '45')
      await userEvent.click(button('Save'))
      await waitFor(() => expect(screen.getByRole('main')).toHaveTextContent('45% Yes'))
      await userEvent.click(screen.getByRole('button', { name: 'Log' }))
      const [last, before] = within(screen.getByRole('region', { name: 'Log' })).getAllByRole(
        'listitem'
      )
      expect(last).toHaveTextContent(/waiting to be sent.*Yes 45%/)
      expect(within(last).queryByRole('button')).toBeNull()
      expect(before).toHaveTextContent('Yes 70%')

      await userEvent.click(screen.getAllByRole('link', { name: 'Wagers and predictions' })[0])
      expect(await screen.findByRole('link', { name: /It rains.*Yes 45%/ })).toBeVisible()
      cleanup()
      await visit('/')
      await userEvent.click(await screen.findByRole('button', { name: 'You' })) // predictions are there
      expect(await screen.findByRole('link', { name: /It rains.*Yes 45%/ })).toBeVisible()
    })

    it('is loaded again after something was saved, but not for every page', async () => {
      server[ALL] = ok(everything)
      server['GET /api/me/stats'] = refused(500, 'internal')
      server['POST /api/claims'] = ok(RAIN)
      await visit('/')
      await isKept('/claims/RAIN')
      await goByMenu('Wagers and predictions')
      await screen.findByRole('link', { name: /It rains/ })
      expect(sent(ALL)).toHaveLength(1)
      await userEvent.type(
        screen.getByRole('textbox', { name: 'What do you think will happen?' }),
        'It rains'
      )
      await userEvent.click(button('Save prediction'))
      await waitFor(() => expect(sent(ALL)).toHaveLength(2))
    })

    it('does not come back after it was deleted in the meantime', async () => {
      const late = delayed(everything)
      server[ALL] = late.answer
      server['DELETE /api/claims/RAIN'] = { status: 204 }
      await visit('/wagers/RAIN#details')
      await userEvent.click(await screen.findByRole('button', { name: 'Delete prediction' }))
      await userEvent.click(
        within(await screen.findByRole('dialog')).getByRole('button', { name: /^Delete/ })
      )
      await heading('Wagers and predictions')
      server[ALL] = refused(500, 'internal')
      await late.arrive()
      const [name] = await kept()
      expect(await (await caches.open(name)).match('/claims/RAIN')).toBeUndefined()
    })
  })

  it('offers only what can wait for a connection', async () => {
    await readOnline()
    connect(false)
    await visit('/wagers/RAIN')
    await heading('It rains')
    await note('What you change is sent when there is a connection.')
    for (const name of ['Update my numbers', 'Resolve', 'Make it a wager']) button(name)
    await userEvent.click(screen.getByRole('button', { name: 'Log' }))
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Details' }))
    button('Edit')
    expect(screen.queryByRole('button', { name: /Delete/ })).toBeNull()
  })

  it('says so for a page that was never opened here', async () => {
    connect(false)
    await visit('/wagers/RAIN')
    await heading('This page could not be loaded')
    expect(screen.getByRole('alert')).toHaveTextContent('not on this device yet')
  })

  it('is up to date again once there is a connection', async () => {
    await readOnline()
    connect(false)
    await visit('/wagers/RAIN')
    await note(NO_CONNECTION)
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, text: 'It pours' })
    connect(true)
    await heading('It pours')
    expect(screen.queryByText(NO_CONNECTION, { exact: false })).toBeNull()
    button('Update my numbers')
  })

  it('can be tried again, for example if only the server was away', async () => {
    await readOnline()
    server['GET /api/me'] = 'offline'
    server['GET /api/claims/RAIN'] = 'offline'
    await visit('/wagers/RAIN')
    await note(NO_CONNECTION)
    await userEvent.click(button('Try again'))
    await note(NO_CONNECTION)
    logIn()
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await userEvent.click(button('Try again'))
    await waitFor(() => button('Update my numbers'))
    expect(screen.queryByText(NO_CONNECTION, { exact: false })).toBeNull()
  })

  it('has what was saved last', async () => {
    await visit('/wagers/RAIN#update')
    await heading('Update my numbers')
    server['POST /api/claims/RAIN/entries'] = ok({
      ...RAIN,
      entries: [...RAIN.entries, { ...RAIN.entries[1], id: 13, probabilities: [1000, 9000] }],
    })
    await userEvent.click(button('Save'))
    await heading('It rains')
    cleanup()
    connect(false)
    await visit('/wagers/RAIN')
    await screen.findAllByText(/10%/)
  })

  it('has no claim that was deleted, in no list either', async () => {
    await readOnline()
    server['GET /api/tasks'] = ok({
      invitations: [],
      groupInvitations: [],
      notices: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: LIST.claims,
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: true,
    })
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'You' })) // predictions are there
    await screen.findByRole('link', { name: /It rains/ })
    cleanup()
    await visit('/wagers/RAIN#details')
    server['DELETE /api/claims/RAIN'] = { status: 204 }
    server[OPEN] = ok({ claims: [] })
    await userEvent.click(await screen.findByRole('button', { name: 'Delete prediction' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await heading('Wagers and predictions')
    cleanup()
    connect(false)
    for (const url of ['/wagers/RAIN', '/']) {
      await visit(url)
      expect(await screen.findByRole('alert')).toHaveTextContent('not on this device yet')
      expect(document.body).not.toHaveTextContent('It rains')
      cleanup()
    }
  })
})

describe('the copies for reading', () => {
  it('are gone after a logout', async () => {
    await readOnline()
    expect(await kept()).toHaveLength(1)
    server['POST /api/logout'] = { status: 204 }
    await visit('/account')
    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))
    await waitFor(async () => expect(await kept()).toEqual([]))
  })

  it('are gone after the session has ended', async () => {
    await readOnline()
    server['GET /api/me'] = NOT_LOGGED_IN
    await visit('/')
    await note('Your session has ended')
    await waitFor(async () => expect(await kept()).toEqual([]))
    connect(false)
    cleanup()
    await visit('/wagers/RAIN')
    await heading('This page could not be loaded')
  })

  it('are gone when another account logs in, but its own are not', async () => {
    await readOnline()
    await visit('/')
    await heading('Hello, omar')
    // The other tab has read something already
    await (await caches.open('howsure.answers.13.key-of-baani')).put('/x', new Response('{}'))
    inAnotherTab(BAANI)
    await heading('Hello, baani')
    await waitFor(async () => expect(await kept()).toEqual(['howsure.answers.13.key-of-baani']))

    connect(false)
    cleanup()
    await visit('/wagers/RAIN')
    await heading('This page could not be loaded')
    expect(document.body).not.toHaveTextContent('It rains')
  })

  it('are gone if the browser was closed in between', async () => {
    await readOnline()
    localStorage.clear()
    await visit('/')
    await heading('Betting is a tax on bullshit')
    await waitFor(async () => expect(await kept()).toEqual([]))
  })

  it('are not made of an answer that arrives after a logout in another tab', async () => {
    const { answer, arrive } = delayed(LIST)
    server[OPEN] = answer
    await visit('/wagers')
    await heading('Wagers and predictions')
    inAnotherTab(null, false) // this page has not noticed
    await arrive()
    await screen.findByRole('link', { name: /It rains/ })
    expect(await kept()).toEqual([])
  })

  it('are not made of the answer to a request from before the session has ended', async () => {
    const { answer, arrive } = delayed(LIST)
    server[OPEN] = answer
    for (const path of ['me', 'claims?kind=wagers', 'shared', 'groups', 'people', 'pictures']) {
      server[`GET /api/${path}`] = NOT_LOGGED_IN
    }
    await visit('/wagers')
    await note('Your session has ended')
    await arrive()
    await note('You are not logged in')
    await note('Your session has ended')
    expect(document.body).not.toHaveTextContent('It rains')
    expect(await kept()).toEqual([])
  })
})

describe('a slow server', () => {
  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
  const slowly = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

  it('is waited for with the last copy at hand', async () => {
    await readOnline()
    slowly()
    const { answer, arrive } = delayed({ ...RAIN, text: 'It pours' })
    server['GET /api/claims/RAIN'] = answer
    await visit('/wagers/RAIN')
    await wait(2900)
    expect(screen.queryByText('It rains')).toBeNull()
    await wait(200)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It rains')
    expect(screen.getByText(/has not answered yet/)).toHaveTextContent('can be out of date')
    await arrive()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It pours')
    expect(screen.queryByText(/has not answered yet/)).toBeNull()
    button('Update my numbers')
  })

  it('does not keep the user from what they have typed', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'Typed before')
    cleanup()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    server['GET /api/me'] = delayed(OMAR).answer
    await visit('/new')
    await wait(2900)
    expect(screen.queryByRole('textbox')).toBeNull()
    await wait(200)
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('Typed before')
  })

  it('does not replace a newer state with an older one', async () => {
    await readOnline()
    slowly()
    const { answer, arrive } = delayed({ ...RAIN, text: 'It drizzles' })
    server['GET /api/claims/RAIN'] = answer
    await visit('/wagers/RAIN')
    await wait(3100)
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, text: 'It pours' })
    fireEvent.click(button('Trying…'))
    await wait(0)
    await arrive()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It pours')
    cleanup()
    connect(false)
    await visit('/wagers/RAIN')
    await wait(0)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It pours')
  })

  it('does not take back what was just saved', async () => {
    await readOnline()
    slowly()
    const { answer, arrive } = delayed(RAIN)
    server['GET /api/claims/RAIN'] = answer
    await visit('/wagers/RAIN#update')
    await wait(3100)
    server['POST /api/claims/RAIN/entries'] = ok({ ...RAIN, text: 'It pours' })
    fireEvent.click(button('Save'))
    await wait(0)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It pours')
    await arrive()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('It pours')
  })

  it('does not hold up who saves, and the text is on the device before that', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    slowly()
    server['POST /api/claims'] = delayed(null).answer
    fireEvent.click(button('Save'))
    expect(onDevice()).toContain('It snows')
    await wait(2900)
    expect(window.location.pathname).toBe('/new')
    await wait(200)
    expect(window.location.pathname).toBe('/')
    screen.getByRole('region', { name: 'Waiting to be sent' })

    // The app is closed, although the server saves it later
    vi.useRealTimers()
    cleanup()
    sessionStorage.clear()
    server['POST /api/claims'] = ok({ ...RAIN, text: 'It snows', entries: [] })
    await visit('/')
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(2))
    const [first, second] = sent('POST /api/claims') as { key: string }[]
    expect(second.key).toBe(first.key)
  })

  it('does not lose what is typed while it saves', async () => {
    await visit('/new')
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    await userEvent.type(field, 'It rains')
    const entries = [{ ...RAIN.entries[0], probabilities: [5000, 5000] }]
    const { answer, arrive } = delayed({ ...RAIN, entries })
    server['POST /api/claims'] = answer
    await userEvent.click(button('Save'))
    await userEvent.type(field, ' a lot')
    await arrive()
    expect(await screen.findByRole('alert')).toHaveTextContent('without your last changes')
    expect(field).toHaveValue('It rains a lot')
    // Another claim now
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(2))
    const [first, second] = sent('POST /api/claims') as { key: string }[]
    expect(second).toMatchObject({ text: 'It rains a lot' })
    expect(second.key).not.toBe(first.key)
  })

  const SAVED = { ...RAIN, entries: [{ ...RAIN.entries[0], probabilities: [5000, 5000] }] }

  it('does not lose what is typed after leaving the form while it saves', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains')
    const { answer, arrive } = delayed(SAVED)
    server['POST /api/claims'] = answer
    await userEvent.click(button('Save'))
    await goByMenu('Home')
    await goByMenu('New wager')
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    await userEvent.clear(field)
    await userEvent.type(field, 'It snows')
    await arrive()
    expect(window.location.pathname).toBe('/new')
    expect(field).toHaveValue('It snows')
    expect(onDevice()).toContain('It snows')

    // The text is still there after a reload, and becomes another claim
    cleanup()
    await visit('/new')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
    server['POST /api/claims'] = ok(SAVED) // it is the key of the first one
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Your first try was saved')
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(3))
    const [first, , third] = sent('POST /api/claims') as { key: string }[]
    expect(third).toMatchObject({ text: 'It snows' })
    expect(third.key).not.toBe(first.key)
  })

  it('leaves the users where they have gone while it saves, and does not list what is saved', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains')
    const { answer, arrive } = delayed(SAVED)
    server['POST /api/claims'] = answer
    await userEvent.click(button('Save'))
    await goByMenu('Home')
    await screen.findByRole('link', { name: 'It rains' })
    await arrive()
    expect(window.location.pathname).toBe('/')
    expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull()
    expect(onDevice()).not.toContain('It rains')
  })

  it.each([
    ['a change', 'Update my numbers', 'POST /api/claims/RAIN/entries', RAIN],
    ['a deletion', 'Delete prediction', 'DELETE /api/claims/RAIN', undefined],
  ])('does the same for %s', async (_, first, request, body) => {
    await visit('/wagers/RAIN')
    await heading('It rains')
    const { answer, arrive } = delayed(body, body ? 200 : 204)
    server[request] = answer
    if (body) {
      await userEvent.click(button(first))
      await userEvent.click(button('Save'))
    } else {
      await userEvent.click(screen.getByRole('button', { name: 'Details' }))
      await userEvent.click(button(first))
      const dialog = await screen.findByRole('dialog')
      await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    }
    act(() => navigateTo('/new#draft=none'))
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    await arrive()
    await new Promise(resolve => setTimeout(resolve, 50)) // "back" takes a moment
    expect(window.location.href).toContain('/new#draft=none')
    expect(field).toBeVisible()
  })

  it('keeps what is typed into a form again after leaving it while it saves', async () => {
    await visit('/wagers/RAIN')
    await heading('It rains')
    const { answer, arrive } = delayed(RAIN)
    server['PATCH /api/claims/RAIN'] = answer
    await userEvent.click(screen.getByRole('button', { name: 'Details' }))
    await userEvent.click(button('Edit'))
    const field = () => screen.findByRole('textbox', { name: 'Claim' })
    await userEvent.type(await field(), ' a lot')
    await userEvent.click(button('Save'))
    act(() => navigateTo('/'))
    act(() => navigateTo('/wagers/RAIN#edit'))
    await userEvent.type(await field(), ' today')
    await arrive()
    expect(await field()).toHaveValue('It rains a lot today')
    expect(JSON.stringify({ ...sessionStorage })).toContain('It rains a lot today')
  })
})

describe('writing without a connection', () => {
  const claim = () => screen.findByRole('textbox', { name: 'Claim' })

  it('keeps on the device what is not saved, and sends it only when the user saves it', async () => {
    connect(false)
    await visit('/new')
    expect(await note(NO_CONNECTION)).toHaveTextContent('Save it anyway')
    await userEvent.type(await claim(), 'It snows')

    // The app is closed and opened again
    cleanup()
    sessionStorage.clear()
    connect(true)
    server['POST /api/claims'] = ok(RAIN)
    await visit('/')
    await heading('Hello, omar')
    expect(sent('POST /api/claims')).toEqual([])
    await userEvent.click(await screen.findByRole('link', { name: 'It snows' }))
    expect(await claim()).toHaveValue('It snows')
    expect(sent('POST /api/claims')).toEqual([])
    server['POST /api/claims'] = body => ok({ ...RAIN, text: (body as Claim).text, entries: [] })
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(1))
    expect(sent('POST /api/claims')).toMatchObject([{ text: 'It snows' }])
  })

  it.each(['/new', '/wagers/RAIN#update', `/save${WAGER}`])(
    'says before one types that only the server is away, or that the session has ended (%s)',
    async url => {
      await visit('/wagers/RAIN')
      await heading('It rains')
      const lists = ['claims?kind=wagers', 'groups', 'people', 'me/stats'].map(l => `GET /api/${l}`)
      for (const name of ['GET /api/me', ...lists]) server[name] = 'offline'
      await act(async () => navigateTo(url))
      await note(NO_CONNECTION)
      for (const name of ['GET /api/me', ...lists]) server[name] = NOT_LOGGED_IN
      await act(async () => navigateTo('/'))
      await act(async () => navigateTo(url))
      await note('Your session has ended')
    }
  )

  it('keeps on the device what the server could not save', async () => {
    await visit('/new')
    await userEvent.type(await claim(), 'It snows')
    expect(onDevice()).not.toContain('It snows')
    server['POST /api/claims'] = refused(500, 'internal')
    await userEvent.click(button('Save'))
    await screen.findByRole('alert')
    expect(onDevice()).toContain('It snows')
    // Also what is typed from then on
    await userEvent.type(await claim(), ' a lot')
    expect(onDevice()).toContain('It snows a lot')
  })

  it('keeps no form without a text', async () => {
    await visit('/new')
    server['POST /api/claims'] = refused(400, 'invalid_input')
    await userEvent.click((await claim()) && button('Save'))
    await screen.findByRole('alert')
    expect(onDevice()).not.toContain('howsure.unsaved')
    // Nor one that has none any more
    connect(false)
    await userEvent.type(await claim(), 'It snows')
    expect(onDevice()).toContain('howsure.unsaved')
    await userEvent.clear(await claim())
    expect(onDevice()).not.toContain('howsure.unsaved')
  })

  it('forgets the text on the device once it is saved', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'It rains')
    expect(onDevice()).toContain('It rains')
    connect(true)
    const entries = [{ ...RAIN.entries[0], probabilities: [5000, 5000] }]
    server['POST /api/claims'] = ok({ ...RAIN, entries })
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(1))
    await waitFor(() => expect(onDevice()).not.toContain('It rains'))
  })

  /** The app or the tab is closed */
  const close = () => {
    cleanup()
    sessionStorage.clear()
  }

  it('keeps the texts of several tabs apart', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'Text one')
    close()
    await visit('/new')
    expect(await claim()).toHaveValue('')
    screen.getByRole('link', { name: 'Text one' })
    await userEvent.type(await claim(), 'Text two')
    expect(screen.queryByRole('link', { name: 'Text two' })).toBeNull()
    close()

    connect(true)
    await visit('/')
    const waiting = within(await screen.findByRole('region', { name: 'Not saved yet' }))
    expect(waiting.getAllByRole('link').map(link => link.textContent)).toEqual([
      'Text two',
      'Text one',
    ])
    await userEvent.click(waiting.getByRole('link', { name: 'Text one' }))
    expect(await claim()).toHaveValue('Text one')
    const entries = [{ ...RAIN.entries[0], probabilities: [5000, 5000] }]
    server['POST /api/claims'] = ok({ ...RAIN, text: 'Text one', entries })
    await userEvent.click(button('Save'))
    await waitFor(() => expect(onDevice()).not.toContain('Text one'))
    expect(onDevice()).toContain('Text two')
  })

  it('says when each was written', async () => {
    vi.setSystemTime(new Date(2026, 11, 24, 14, 3))
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'It snows')
    cleanup()
    await visit('/')
    await screen.findByRole('link', { name: 'It snows' })
    await note('24 Dec 2026, 14:03')
  })

  it('has one state of each text, wherever it is opened', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'Text')
    await act(async () => navigateTo('/'))
    await userEvent.click(await screen.findByRole('link', { name: 'Text' }))
    await userEvent.type(await claim(), ' two')
    await act(async () => navigateTo('/new'))
    expect(await claim()).toHaveValue('')
    await userEvent.click(screen.getByRole('link', { name: 'Text two' }))
    expect(await claim()).toHaveValue('Text two')
    // After a reload too
    cleanup()
    await visit(window.location.pathname + window.location.hash)
    expect(await claim()).toHaveValue('Text two')
  })

  it('leaves out what was opened, but not changed', async () => {
    connect(false)
    await visit('/new')
    await claim()
    expect(onDevice()).not.toContain('unsaved')
  })

  it('can be discarded, after a question', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'It snows')
    cleanup()
    connect(true)
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'Discard “It snows”' }))
    const dialog = await screen.findByRole('dialog', { name: 'Discard this prediction?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('link', { name: 'It snows' })).toBeNull())
    expect(await screen.findByText('It is discarded.')).toBeVisible()
    expect(onDevice()).not.toContain('It snows')
    cleanup()
    await visit('/new')
    expect(await claim()).toHaveValue('')
  })

  it('leaves nothing of it to the next user', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'My secret')
    cleanup()
    sessionStorage.clear()
    connect(true)
    server['GET /api/me'] = ok(BAANI)
    remember(BAANI)
    await visit('/')
    await heading('Hello, baani')
    expect(screen.queryByText('My secret')).toBeNull()
    cleanup()
    await visit('/new')
    expect(await claim()).toHaveValue('')
    expect(onDevice()).not.toContain('My secret')
  })

  it('shows none of it once the session has ended, until the same user logs in', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'My secret')
    cleanup()
    sessionStorage.clear()
    connect(true)
    const { answer, arrive } = delayed(OMAR)
    server['GET /api/me'] = answer
    server['GET /api/tasks'] = delayed({
      invitations: [],
      groupInvitations: [],
      notices: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: [],
      payments: { toGet: 0, toPay: 0, forOthers: 0 },
      hasClaims: true,
    }).answer
    await visit('/')
    await heading('Hello, omar')
    expect(screen.queryByText('My secret')).toBeNull()
    await arrive()
    screen.getByRole('link', { name: 'My secret' })
    cleanup()
    server['GET /api/me'] = NOT_LOGGED_IN
    server['GET /api/tasks'] = NOT_LOGGED_IN
    await visit('/')
    await note('Your session has ended')
    expect(screen.queryByText('My secret')).toBeNull()
    cleanup()
    logIn()
    await visit('/')
    await screen.findByRole('link', { name: 'My secret' })
  })

  it('can be left to nobody after the session has ended', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'My secret')
    cleanup()
    connect(true)
    server['GET /api/me'] = NOT_LOGGED_IN
    server['POST /api/logout'] = { status: 204 }
    await visit('/account')
    await note('Log in again to see this page')
    await note('Logging out deletes')
    expect(screen.queryByText('My secret')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Log out on all devices' })).toBeNull()
    await userEvent.click(button('Log out'))
    await heading('Betting is a tax on bullshit')
    expect(onDevice()).not.toContain('My secret')
    expect(sent('POST /api/logout')).toEqual([{ all: false }])
  })

  it('warns before a logout that would delete it', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await claim(), 'It snows')
    cleanup()
    connect(true)
    server['POST /api/logout'] = { status: 204 }
    await visit('/account')
    await note('Logging out deletes')
    await userEvent.click(button('Log out'))
    await heading('Betting is a tax on bullshit')
    expect(onDevice()).not.toContain('It snows')
  })

  it('says in the other forms, before one types, that there is none', async () => {
    await readOnline()
    connect(false)
    for (const url of ['/wagers/RAIN#update', '/wagers/RAIN#bet', `/save${WAGER}`, '/account']) {
      await visit(url)
      await note(NO_CONNECTION)
      cleanup()
    }
  })

  it('leaves the buttons of a page that is open where they are', async () => {
    await visit('/wagers/RAIN')
    await heading('It rains')
    connect(false)
    await note('What you change is sent when there is a connection.')
    await userEvent.click(button('Update my numbers'))
    await heading('Update my numbers')
    await note(NO_CONNECTION)
  })

  it('keeps an open form when the connection goes, and when it comes back', async () => {
    await visit('/wagers/RAIN#update')
    await heading('Update my numbers')
    const why = screen.getByRole('textbox', { name: /What has changed/ })
    await userEvent.type(why, 'New forecast')
    connect(false)
    await note(NO_CONNECTION)
    connect(true)
    await waitFor(() => expect(screen.queryByText(NO_CONNECTION, { exact: false })).toBeNull())
    expect(why).toHaveValue('New forecast')
  })

  it('does not close a form when the claim has changed in the meantime', async () => {
    await readOnline()
    connect(false)
    await visit('/wagers/RAIN#update')
    await userEvent.type(
      await screen.findByRole('textbox', { name: /What has changed/ }),
      'New forecast'
    )
    server['GET /api/claims/RAIN'] = ok({
      ...RAIN,
      text: 'It pours',
      may: { ...RAIN.may, addEntry: false },
    })
    connect(true)
    await waitFor(() => expect(screen.queryByText(NO_CONNECTION, { exact: false })).toBeNull())
    expect(screen.getByRole('textbox', { name: /What has changed/ })).toHaveValue('New forecast')
    await userEvent.click(button('Cancel'))
    await heading('It pours')
  })

  it('is said on the login page', async () => {
    localStorage.clear()
    connect(false)
    await visit('/login')
    await heading('Log in')
    await note(NO_CONNECTION)
  })
})

describe('a page that is older than the server', () => {
  it('says so and keeps what was typed', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    server['POST /api/claims'] = refused(409, 'outdated_page')
    await userEvent.click(button('Save'))
    await note('There is a new version of this app')
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
    expect(JSON.stringify({ ...sessionStorage })).toContain('It snows')
  })
})
