import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  BAANI,
  connect,
  heading,
  logIn,
  ok,
  refused,
  remember,
  sent,
  server,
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

const NEW = 'POST /api/claims'
/** The answer to a new prediction */
const created = (body: unknown) => {
  const { text, probabilities } = body as Body
  return ok({
    ...RAIN,
    text,
    entries: [{ ...RAIN.entries[0], probabilities }],
  })
}
const ENTRIES = 'POST /api/claims/RAIN/entries'
const READ = 'GET /api/claims/RAIN'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const waiting = () => screen.findByRole('region', { name: 'Waiting to be sent' })
const refusal = () => screen.findByRole('region', { name: 'Not saved' })
const nothingWaits = () =>
  waitFor(() => expect(screen.queryByRole('region', { name: 'Waiting to be sent' })).toBeNull())
const onDevice = () => JSON.stringify({ ...localStorage })
const claimField = () => screen.findByRole('textbox', { name: 'What do you think will happen?' })

/** Closes the app. What only the tab has is gone. */
const close = () => {
  cleanup()
  sessionStorage.clear()
}

interface Body {
  key: string
  version?: number
  waited?: number
  text?: string
  probabilities?: number[]
}

/** The claim on the server, which takes new numbers as the real one does. */
function keepClaim(start: Claim = RAIN) {
  const state = { claim: start }
  server[READ] = () => ok(state.claim)
  server[ENTRIES] = body => {
    const { version, probabilities } = body as Body
    if (version !== state.claim.version) return refused(409, 'conflict')
    const { entries } = state.claim
    const added = { ...entries[0], id: 11 + entries.length, probabilities: probabilities! }
    state.claim = { ...state.claim, version: version + 1, entries: [...entries, added] }
    return ok(state.claim)
  }
  return state
}

async function updateTo(percent: string) {
  await userEvent.click(await screen.findByRole('button', { name: 'Update my numbers' }))
  const field = await screen.findByRole('spinbutton')
  await userEvent.clear(field)
  await userEvent.type(field, percent)
  await userEvent.click(button('Save'))
  await heading('It rains')
}

/** Opens the claim once, so that it can be read without a connection. */
async function openOffline() {
  await visit('/claims/RAIN')
  await heading('It rains')
  cleanup()
  connect(false)
  await visit('/claims/RAIN')
  await heading('It rains')
}

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  return () => {
    vi.unstubAllEnvs()
    stop()
  }
})

describe('a new prediction without a connection', () => {
  const predict = async (text: string) => {
    await userEvent.type(await claimField(), text)
    await userEvent.click(button('Save'))
    await waiting()
  }

  it('is saved on the start page as always, and sent on its own', async () => {
    connect(false)
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'You' })) // for the user alone
    await predict('It snows')
    expect(screen.getByText(/^“It snows” is saved on this device/)).toBeVisible()
    expect(await claimField()).toHaveValue('')
    expect(await claimField()).toHaveFocus()
    await predict('It hails')
    expect(within(await waiting()).getAllByRole('link')).toHaveLength(2)
    expect(screen.queryByRole('region', { name: 'Not saved yet' })).toBeNull()

    server[NEW] = created
    const before = sent('GET /api/tasks').length
    connect(true)
    await nothingWaits()
    expect(sent(NEW)).toMatchObject([{ text: 'It snows' }, { text: 'It hails' }])
    expect(sent(NEW)[0]).not.toHaveProperty('waited') // that was the way to the server
    expect(onDevice()).not.toContain('It snows')
    expect(screen.getByText(/^“It hails” is saved\. Only you see it/)).toBeVisible()
    await waitFor(() => expect(sent('GET /api/tasks').length).toBeGreaterThan(before))
  })

  it('is sent when the app is opened again, with how long it has waited', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 24, 14, 3) })
    connect(false)
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    await userEvent.click(button('Save'))
    expect(await waiting()).toHaveTextContent('It snowsNew prediction: Yes 50%24 Dec 2026, 14:03')
    expect(window.location.pathname).toBe('/')
    close()

    vi.setSystemTime(new Date(2026, 11, 24, 16, 3))
    connect(true)
    server[NEW] = created
    await visit('/')
    await waitFor(() => expect(sent(NEW)).toHaveLength(1))
    expect(sent(NEW)).toMatchObject([{ text: 'It snows', waited: 7200 }])
    await waitFor(() => expect(onDevice()).not.toContain('It snows'))
  })

  it('can be changed before it is sent, and discarded', async () => {
    connect(false)
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'You' })) // for the user alone
    await predict('It snows')
    await userEvent.click(within(await waiting()).getByRole('link', { name: 'It snows' }))
    const field = await screen.findByRole('textbox', { name: 'Claim' })
    expect(field).toHaveValue('It snows')
    expect(screen.getByText(/^This is saved on this device/)).toBeVisible()
    await userEvent.type(field, ' a lot')
    // Not sent half-written
    expect(screen.queryByText(/^This is saved on this device/)).toBeNull()
    await userEvent.click(button('Save'))
    expect(within(await waiting()).getAllByRole('link')).toHaveLength(1)
    await userEvent.click(button(/^Discard .* for “It snows a lot”/))
    const dialog = await screen.findByRole('dialog', { name: 'Discard this change?' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'Discard' }))
    await nothingWaits()
    expect(onDevice()).not.toContain('It snows')
  })

  it('says at once what the server would refuse', async () => {
    connect(false)
    await visit('/new')
    await userEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The claim is empty.')
    expect(onDevice()).not.toContain('waiting')
  })

  it('stays in the form if the browser stores nothing', async () => {
    connect(false)
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It snows')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('It snows')
  })

  it('is not for the next user', async () => {
    connect(false)
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'You' })) // for the user alone
    await predict('My secret')
    close()
    connect(true)
    remember(BAANI)
    server['GET /api/me'] = ok(BAANI)
    await visit('/')
    await heading('Hello, baani')
    expect(document.body).not.toHaveTextContent('My secret')
    expect(onDevice()).not.toContain('My secret')
    expect(sent(NEW)).toEqual([])
  })

  it('that the server refuses can be copied, and is mentioned on the other pages', async () => {
    connect(false)
    await visit('/')
    await userEvent.click(await screen.findByRole('button', { name: 'You' })) // for the user alone
    await predict('It snows')
    server[NEW] = refused(400, 'invalid_input', 'Not this one.')
    connect(true)
    expect(await refusal()).toHaveTextContent('Not this one. Copy what you still need.')
    await nothingWaits()
    cleanup()
    server['GET /api/stats'] = 'offline'
    await visit('/stats')
    expect(await screen.findByText(/^Something could not be saved/)).toBeVisible()
    expect(sent(NEW)).toHaveLength(1) // not again and again
    await userEvent.click(screen.getByRole('link', { name: 'Look at it' }))
    const user = userEvent.setup() // with a clipboard
    await user.click(within(await refusal()).getByRole('button', { name: 'Copy' }))
    expect(await screen.findByText('Copied.')).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe('It snows\nNew prediction: Yes 50%')
    await user.click(button('Remove it here'))
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Not saved' })).toBeNull())
    expect(onDevice()).not.toContain('It snows')
  })
})

describe('a change of a claim without a connection', () => {
  it('waits, and the next one builds on it', async () => {
    const state = keepClaim()
    await openOffline()
    await updateTo('80')
    expect(screen.getByText(/^Saved on this device\. It is sent when there is/)).toBeVisible()
    expect(await waiting()).toHaveTextContent('New numbers: Yes 80%')
    await userEvent.click(button('Update my numbers'))
    expect(await screen.findByRole('spinbutton')).toHaveValue(80)
    await userEvent.click(button('Cancel'))
    await updateTo('90')

    connect(true)
    await nothingWaits()
    expect(sent(ENTRIES)).toMatchObject([
      { version: 1, probabilities: [8000, 2000] },
      { version: 2, probabilities: [9000, 1000] },
    ])
    expect(state.claim.entries).toHaveLength(3)
    await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveTextContent('90% Yes'))
    expect(screen.getByText('Saved.')).toBeVisible()
  })

  it('offers nothing that does not fit to what waits', async () => {
    keepClaim()
    await openOffline()
    await userEvent.click(button('Resolve'))
    await userEvent.click(button('Yes'))
    expect(await waiting()).toHaveTextContent('Result: Yes, known since')
    for (const name of ['Update my numbers', 'Resolve', 'Make it a wager']) {
      expect(screen.queryByRole('button', { name })).toBeNull()
    }
  })

  it('can make a wager of it', async () => {
    keepClaim()
    await openOffline()
    await userEvent.click(button('Make it a wager'))
    await userEvent.type(
      await screen.findByRole('textbox', { name: 'Name of the other person' }),
      'Baani'
    )
    await userEvent.click(button('Start wager'))
    expect(await screen.findByRole('alert')).toHaveTextContent('The amount must be between')
    const amount = screen.getByRole('spinbutton', { name: 'Everyone bets at most' })
    await userEvent.clear(amount)
    await userEvent.type(amount, '10')
    await userEvent.click(button('Start wager'))
    expect(await waiting()).toHaveTextContent('Wager: You: Yes 70%; Baani: Yes 50%')
    server['POST /api/claims/RAIN/rounds'] = ok(RAIN)
    connect(true)
    await nothingWaits()
    expect(sent('POST /api/claims/RAIN/rounds')).toMatchObject([
      { version: 1, own: { maxBet: 1000 }, guests: [{ name: 'Baani', maxBet: 1000 }] },
    ])
  })

  it('is joined with another one from elsewhere if both fit together', async () => {
    const state = keepClaim()
    await openOffline()
    await updateTo('80')
    state.claim = { ...RAIN, version: 4, text: 'It rains a lot' }
    connect(true)
    await nothingWaits()
    expect(sent(ENTRIES)).toMatchObject([{ version: 1 }, { version: 4 }])
    const [first, second] = sent(ENTRIES) as Body[]
    expect(second.key).toBe(first.key)
    await heading('It rains a lot')
    expect(screen.queryByRole('region', { name: 'Not saved' })).toBeNull()
  })

  it('that does not fit leaves the choice to the user', async () => {
    const state = keepClaim()
    await openOffline()
    await updateTo('80')
    const other = { ...RAIN.entries[0], id: 12, probabilities: [1000, 9000] }
    state.claim = { ...RAIN, version: 2, entries: [...RAIN.entries, other] }
    connect(true)
    const conflict = await refusal()
    expect(conflict).toHaveTextContent('Changed on the server in the meantime')
    expect(conflict).toHaveTextContent('It rains New numbers: Yes 80%')
    expect(screen.queryByText(/^Something could not be saved/)).toBeNull() // it is right here
    expect(screen.queryByRole('button', { name: 'Update my numbers' })).toBeNull()
    expect(state.claim.entries).toHaveLength(2)

    await userEvent.click(button('Load the version of the server'))
    await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveTextContent('10% Yes'))
    expect(screen.queryByRole('region', { name: 'Not saved' })).toBeNull()
    button('Update my numbers')
    expect(onDevice()).not.toContain('waiting')
  })

  it('shows a conflict also if there is a connection', async () => {
    const state = keepClaim()
    await visit('/claims/RAIN')
    await heading('It rains')
    const other = { ...RAIN.entries[0], id: 12, probabilities: [1000, 9000] }
    state.claim = { ...RAIN, version: 2, entries: [...RAIN.entries, other] }
    await updateTo('80')
    expect(await refusal()).toHaveTextContent('New numbers: Yes 80%')
  })

  it('is made only once if the answer was lost', async () => {
    const state = keepClaim()
    const take = server[ENTRIES] as (body: unknown) => ReturnType<typeof ok>
    server[ENTRIES] = body => {
      take(body)
      server[ENTRIES] = () => ok(state.claim) // it knows the key
      return 'offline'
    }
    await visit('/claims/RAIN')
    await updateTo('80')
    await waiting()
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    await nothingWaits()
    const [first, second] = sent(ENTRIES) as Body[]
    expect(second.key).toBe(first.key)
    expect(state.claim.entries).toHaveLength(2)
  })

  it('that was sent by another tab is not listed any more', async () => {
    keepClaim()
    await openOffline()
    await updateTo('80')
    await waiting()
    const key = Object.keys(localStorage).find(name => name.includes('waiting'))!
    localStorage.removeItem(key)
    fireEvent(window, new StorageEvent('storage', { key, newValue: null }))
    await nothingWaits()
  })
})

describe('the two times of what has waited', () => {
  beforeEach(() => {
    vi.stubEnv('TZ', 'UTC')
  })
  const AT = Date.parse('2026-12-24T16:00:00Z') / 1000
  const BOTH = 'Made 24 Dec 2026, 14:00 without a connection, received 24 Dec 2026, 16:00'

  it('are both shown, for the numbers, the result and an edit', async () => {
    const times = { createdAt: AT, madeAt: AT - 7200 }
    server[READ] = ok({
      ...RAIN,
      entries: [...RAIN.entries, { ...RAIN.entries[0], id: 12, ...times }],
      editedAt: AT,
      editedMadeAt: AT - 7200,
      result: { outcome: 1, knownOn: '2026-12-24', knownAt: AT, setAt: AT, madeAt: AT - 7200 },
      score: 0.5,
    })
    await visit('/claims/RAIN')
    expect(await screen.findByRole('region', { name: 'Result' })).toHaveTextContent(BOTH)
    await userEvent.click(screen.getByRole('tab', { name: 'Log' }))
    const [last, first] = within(screen.getByRole('tabpanel')).getAllByRole('listitem')
    expect(last).toHaveTextContent(
      `${BOTH}. The first time counts. It comes from the device, so it could be faked.`
    )
    expect(first).not.toHaveTextContent('without a connection')
    await userEvent.click(screen.getByRole('tab', { name: 'Details' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent(`Last edited${BOTH}`)
  })

  it('are both shown for a wager', async () => {
    server[READ] = ok({
      ...RAIN,
      stakes: 'eur',
      participants: [
        ...RAIN.participants,
        { id: 6, kind: 'guest', name: 'Baani', username: null, leftAt: null },
      ],
      entries: [5, 6].map(participant => ({
        ...RAIN.entries[0],
        id: participant,
        participant,
        round: 1,
        createdAt: AT,
        madeAt: AT - 7200,
      })),
      rounds: [
        {
          number: 1,
          createdAt: AT,
          cancelledAt: null,
          participants: [5, 6].map(participant => ({
            participant,
            maxBet: 100,
            brier: null,
            payout: null,
            proposals: [],
          })),
        },
      ],
    })
    await visit('/claims/RAIN')
    const note = await screen.findByRole('region', { name: 'Made without a connection' })
    expect(note).toHaveTextContent(
      'made on 24 Dec 2026, 14:00 without a connection. The server got it on 24 Dec 2026, 16:00.'
    )
    expect(note).toHaveTextContent('could be faked. If you do not trust it, you can cancel the bet')
    await userEvent.click(screen.getByRole('tab', { name: 'Rounds' }))
    expect(screen.getByText(new RegExp(BOTH))).toBeVisible()
  })
})
