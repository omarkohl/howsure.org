import { act, cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addGuest, inviteByLink, inviteByMail } from '../test/people'
import type { Claim } from './claims'
import {
  BAANI,
  connect,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  OMAR,
  ok,
  refused,
  remember,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
  type Answer,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import { whenItStarts } from './startRule'

const LATER = 4_000_000_000
const entry = (id: number, participant: number, round: number | null, yes: number, note = '') => ({
  ...{ id, participant, round, note, createdAt: 1_790_000_000, madeAt: null, mayDelete: false },
  probabilities: [yes, 10_000 - yes],
})

const PREDICTION: Claim = {
  ...NOT_SHARED,
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: 1_790_000_000 },
  ...UNCHANGED,
  stakes: null,
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [entry(11, 5, null, 7000)],
  ...{ rounds: [], waiting: null, result: null, score: null, settlements: [] },
  proposals: [],
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: true, edit: true, changeOutcomes: true },
    ...{ setResult: true, delete: true },
  },
}

/** Omar has invited Chau and Bo, and has typed the numbers of Devi. Chau is ready. */
const WAITING: Claim = {
  ...PREDICTION,
  version: 4,
  stakes: 'eur',
  participants: [
    PREDICTION.participants[0],
    { id: 6, kind: 'guest', name: 'Devi', username: null, leftAt: null },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau', leftAt: null },
  ],
  entries: [...PREDICTION.entries, entry(12, 5, 1, 8000, 'Dark clouds'), entry(13, 6, 1, 4000)],
  waiting: {
    number: 1,
    createdAt: 1_790_000_100,
    people: [
      { participant: 5, maxBet: 1000 },
      { participant: 6, maxBet: 1000 },
      { participant: 7, maxBet: null },
    ],
    invitations: [
      {
        id: 1,
        label: 'Bo',
        name: 'Bo',
        state: 'waiting',
        byUsername: false,
        token: 'TOKENOFBO',
        expiresAt: LATER,
      },
      {
        id: 2,
        label: 'emil',
        name: 'emil',
        state: 'out',
        byUsername: true,
        token: null,
        expiresAt: LATER,
      },
    ],
  },
  may: {
    ...{
      proposeLink: false,
      addEntry: true,
      copy: false,
      leave: false,
      addRound: false,
      addGuests: true,
      edit: true,
      changeText: false,
      proposeChange: true,
      proposeResult: false,
      changeOutcomes: false,
    },
    ...{ setResult: false, delete: false, answer: true, leaveRound: false },
    ...{ manageRound: true, startRound: true },
    ...{ shareLog: true, shareLogAnywhere: false, proposeShare: true },
  },
}

const STARTED: Claim = {
  ...WAITING,
  version: 6,
  entries: [...WAITING.entries, entry(14, 7, 1, 1000, 'Look at the sky')],
  waiting: null,
  rounds: [
    {
      ...{ number: 1, createdAt: 1_790_000_100, revealedAt: 1_790_000_200 },
      counts: true,
      cancelledAt: null,
      mayCancel: false,
      participants: [1000, 1000, 500].map((maxBet, i) => ({
        ...{ participant: 5 + i, maxBet, brier: null, payout: null },
      })),
    },
  ],
  may: {
    ...WAITING.may,
    answer: false,
    startRound: false,
    ...{ manageRound: false, withdrawRound: false },
  },
}

const OFFER = {
  inviter: { name: 'Baani', username: 'baani77' },
  joined: null as string | null,
  claim: {
    ...{ text: 'It rains', details: 'In Berlin', expectedOn: '2026-12-31', stakes: 'eur' },
    outcomes: ['Yes', 'No'],
    people: [
      { kind: 'account', name: 'Baani', username: 'baani77', leftAt: null },
      { kind: 'guest', name: 'Devi', username: null, leftAt: null },
    ],
    invited: ['Emil'],
    ...{ terms: 'TERMS1', groups: [] },
  },
  guest: null as null | { name: string; wagers: unknown[] },
  answered: false,
}

const TOKEN = 'QWERTZUIOPASDFGHJKLYXCVBNM'
const CLAIM = 'GET /api/claims/RAIN'
const ROUNDS = 'POST /api/claims/RAIN/rounds'
const ANSWER = 'PUT /api/claims/RAIN/rounds/1/answer'
const LOOKUP = 'POST /api/invitations/lookup'
const JOIN = 'POST /api/invitations/join'

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const field = (name: string | RegExp) => screen.getByRole('textbox', { name })
const number = (name: string | RegExp) => screen.getByRole('spinbutton', { name })
const dialog = () => screen.findByRole('dialog')
const confirm = async (name: string) =>
  userEvent.click(within(await dialog()).getByRole('button', { name }))
const now = () => screen.findByRole('region', { name: /^Waiting for/ })
const people = async () => within(await now()).getAllByRole('listitem')

async function enter(element: HTMLElement, text: string) {
  await userEvent.clear(element)
  await userEvent.type(element, text)
}

/** Everything that the browser keeps between two pages */
async function stored(): Promise<string> {
  const texts = [JSON.stringify(localStorage), JSON.stringify(sessionStorage)]
  for (const name of await caches.keys()) {
    const cache = await caches.open(name)
    for (const { url } of await cache.keys()) {
      const { pathname, search } = new URL(url)
      texts.push(await (await cache.match(pathname + search))!.text())
    }
  }
  return texts.join('\n')
}

const withGustav: Claim = {
  ...WAITING,
  participants: [
    ...WAITING.participants,
    { id: 8, kind: 'guest', name: 'Gustav', username: null, leftAt: null },
  ],
}

/** In the field that finds people */
const choose = async (typed: string, option: string | RegExp) => {
  await userEvent.type(await screen.findByRole('combobox'), typed)
  await userEvent.click(await screen.findByRole('option', { name: option }))
}

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  server['POST /api/guests/link'] = ok({ token: 'SECRET', expiresAt: LATER })
  server[CLAIM] = ok(PREDICTION)
  server['GET /api/people'] = ok({ people: [] })
  return stop
})

describe('inviting', () => {
  it('sends who is invited, each in the way that the user has chosen', async () => {
    server[ROUNDS] = ok(WAITING)
    server['GET /api/people'] = ok({
      people: [
        { name: 'Bob', username: 'bob778' },
        { name: 'chau', username: 'chau' },
      ],
    })
    await visit('/wagers/RAIN?view=bet')
    await click('Bob')
    await inviteByMail('Emil@Example.org', 'Emil')
    await inviteByLink('Aunt Zoe')
    // Whoever is invited chooses their own amount
    await enter(number('You bet at most'), '10')
    await click('Create wager')

    expect(await now()).toBeVisible()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    expect(sent(ROUNDS)).toEqual([
      {
        key: expect.any(String),
        version: 1,
        stakes: 'cookies',
        own: { probabilities: [7000, 3000], note: '', maxBet: 1000 },
        guests: [],
        invitations: [
          { kind: 'username', text: 'bob778' },
          { kind: 'email', text: 'Emil@Example.org', name: 'Emil' },
          { kind: 'link', text: 'Aunt Zoe' },
        ],
      },
    ])
    expect(await stored()).not.toContain('Example.org')
  })

  // The page can get this at the same time as the news that the wager waits
  it('says that the link is on its way by mail', async () => {
    window.localStorage.setItem('howsure.stakes', 'usd') // to have an amount of 10 to tap
    const invited = structuredClone(WAITING)
    invited.waiting!.invitations = [
      {
        id: 1,
        label: 'Zoe',
        name: 'Zoe',
        state: 'waiting',
        byUsername: false,
        token: 'Z',
        expiresAt: LATER,
      },
    ]
    server[ROUNDS] = ok(invited)
    server['POST /api/links/mail'] = { status: 204 }
    await visit('/wagers/RAIN')
    await click('Make it a wager')
    await inviteByMail('zoe@example.org', 'Zoe')
    await click('10')
    await click('Create wager')
    expect(await screen.findByText(/A link is on its way to zoe@example.org\.$/)).toBeVisible()
  })

  it('has room for eight people', async () => {
    await visit('/wagers/RAIN?view=bet')
    await heading('What do the others think?')
    for (const name of ['Ada', 'Bea', 'Cem', 'Dora', 'Emil', 'Finn', 'Gina']) await addGuest(name)
    expect(screen.getByText('A wager has room for 8 people, you included.')).toBeVisible()
  })

  it('says what is wrong before anything is sent', async () => {
    await visit('/wagers/RAIN?view=bet')
    await heading('What do the others think?')
    await inviteByLink('x'.repeat(51))
    await click('Create wager')
    expect(await screen.findByRole('alert')).toHaveTextContent('longer than 50 characters')
    await enter(number('You bet at most'), '0')
    await click('Create wager')
    expect(await screen.findByRole('alert')).toHaveTextContent('Say how much is at stake.')
    expect(sent(ROUNDS)).toEqual([])
  })

  it('waits on the device without a connection', async () => {
    server['GET /api/people'] = ok({ people: [{ name: 'Bob', username: 'bob778' }] })
    await visit('/wagers/RAIN?view=bet')
    await click('Bob')
    connect(false)
    await click('Create wager')
    const waiting = await screen.findByRole('region', { name: 'Waiting to be sent' })
    expect(waiting).toHaveTextContent('Wager: You: Yes 70%; invited: bob778')
    server[ROUNDS] = ok(WAITING)
    server[CLAIM] = ok(WAITING)
    connect(true)
    expect(await now()).toBeVisible()
    expect(sent(ROUNDS)).toMatchObject([{ invitations: [{ kind: 'username', text: 'bob778' }] }])
  })
})

describe('a wager that waits for people', () => {
  beforeEach(() => {
    server[CLAIM] = ok(WAITING)
  })

  it('shows who has answered, and only the numbers that the user has typed', async () => {
    await visit('/wagers/RAIN')
    expect(await now()).toHaveAccessibleName('Waiting for Bo')
    expect(screen.getByText(/Participants see it/)).toBeVisible()
    const [bo, you, devi, chau, emil] = await people()
    expect(you).toHaveTextContent(/^You.*80% Yes.*up to 10\.00 €.*Dark clouds/)
    expect(devi).toHaveTextContent(/^Devi.*40% Yes/)
    expect(chau).toHaveTextContent(/^ChauReady, numbers hidden$/)
    expect(bo).toHaveTextContent(/^BoNo numbers yet/)
    expect(emil).toHaveTextContent(/^emilNot taking part/)
    expect(within(chau).queryByRole('button')).toBeNull()
    // No result before the start, and nothing private beside the numbers of the round
    expect(screen.queryByRole('button', { name: 'Resolve' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Add a private entry' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'Log' }))
    const card = screen.getByRole('main')
    expect(card).toHaveTextContent('Wager · waiting')
    expect(card).toHaveTextContent('You Yes 80%')
    expect(card).toHaveTextContent('Devi Yes 40%')
  })

  it('has a link for each person, to copy or to share', async () => {
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator', Object.assign(navigator, { clipboard: { writeText } }))
    const share = vi.fn(async () => {})
    await visit('/wagers/RAIN')
    await click('Copy invitation link for Bo')
    expect(writeText).toHaveBeenCalledWith(`${location.origin}/join#TOKENOFBO`)
    expect(await screen.findByText('Copied.')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Share invitation link/ })).toBeNull()

    cleanup()
    Object.assign(navigator, { share })
    await visit('/wagers/RAIN')
    await click('Share invitation link for Bo')
    expect(share).toHaveBeenCalledWith({ url: `${location.origin}/join#TOKENOFBO` })
    Object.assign(navigator, { share: undefined })

    writeText.mockRejectedValueOnce(new Error('not allowed'))
    await click('Copy invitation link for Bo')
    expect(await screen.findByRole('textbox', { name: 'Invitation link for Bo' })).toHaveValue(
      `${location.origin}/join#TOKENOFBO`
    )
  })

  it('keeps no link on the device', async () => {
    server[ANSWER] = { status: 500, body: { error: { code: 'internal', message: 'No' } } }
    const { unmount } = await visit('/wagers/RAIN')
    await now()
    await waitFor(async () => expect(await stored()).toContain('Dark clouds'))
    await click('Change my numbers')
    connect(false)
    await userEvent.click(button('Save'))
    await screen.findByRole('region', { name: 'Waiting to be sent' })
    expect(await stored()).not.toContain('TOKENOFBO')

    unmount()
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/This is from .* and can be out of date/)).toBeVisible()
    expect(await now()).toHaveTextContent('You see the link when there is a connection.')
    for (const name of [/^Copy/, /^Start/, /^Withdraw/, /^Invite/, /^New invitation link/]) {
      expect(screen.queryByRole('button', { name })).toBeNull()
    }
  })

  it('gives a new link', async () => {
    const renewed = structuredClone(WAITING)
    renewed.waiting!.invitations[1] = {
      ...{
        id: 2,
        label: 'emil',
        name: 'emil',
        state: 'waiting',
        byUsername: true,
        token: 'NEW',
        expiresAt: LATER,
      },
    }
    server['POST /api/claims/RAIN/invitations/2'] = ok(renewed)
    await visit('/wagers/RAIN')
    await click('New invitation link for emil')
    expect(
      await screen.findByRole('button', { name: 'Copy invitation link for emil' })
    ).toBeVisible()
    expect(sent('POST /api/claims/RAIN/invitations/2')).toEqual([{ version: 4 }])
    // The one of Bo still works, so the user has to know what happens to it
    server['POST /api/claims/RAIN/invitations/1'] = ok(WAITING)
    await click('New invitation link for Bo')
    expect(await dialog()).toHaveTextContent('The old link stops working')
    await confirm('New link')
    await waitFor(() => expect(sent('POST /api/claims/RAIN/invitations/1')).toHaveLength(1))
  })

  it('takes an invitation back, and says what follows', async () => {
    server['DELETE /api/claims/RAIN/invitations/1?version=4&then=starts'] = ok(STARTED)
    await visit('/wagers/RAIN')
    await click('Withdraw the invitation of Bo')
    expect(await dialog()).toHaveTextContent('so the wager starts at once')
    await confirm('Withdraw')
    expect(await screen.findByText('The wager has started.')).toBeVisible()
    expect(await heading('It rains')).toHaveFocus()
  })

  it('invites one more person', async () => {
    const PLACE = 'POST /api/claims/RAIN/invitations'
    server[PLACE] = refused(400, 'invalid_input', 'bob778 is there already.')
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('bob778', 'Invite the user bob778')
    await click('Invite')
    expect(await screen.findByRole('alert')).toHaveTextContent('bob778 is there already.')
    // Without a connection nothing waits: only the server can make a link
    server[PLACE] = 'offline'
    await click('Invite')
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    server[PLACE] = ok(WAITING)
    await click('Invite')
    expect(await now()).toBeVisible()
    const [, first, ...others] = sent(PLACE)
    expect(first).toEqual({
      ...{ kind: 'username', text: 'bob778', version: 4, key: expect.any(String) },
    })
    // The first of these can have arrived all the same: the server takes a key only once
    expect(others).toEqual([first])
  })

  it('adds a guest whose numbers the user types, and leaves the own answer as it is', async () => {
    const ANSWER = 'PUT /api/claims/RAIN/rounds/1/answer'
    server[ANSWER] = ok(withGustav)
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('Gustav', /^Add Gustav as a guest/)
    await click('Next')
    await heading('What does Gustav say?')
    await click('Add Gustav')
    expect(await screen.findByRole('alert')).toHaveTextContent('Say how much is at stake')
    await click('5')
    await click('Add Gustav')
    expect(await now()).toBeVisible()
    expect(sent(ANSWER)).toEqual([
      {
        ...{ key: expect.any(String), version: 4 },
        own: { probabilities: [8000, 2000], note: 'Dark clouds', maxBet: 1000 },
        guests: [
          { participant: 6, probabilities: [4000, 6000], maxBet: 1000 },
          { name: 'Gustav', probabilities: [5000, 5000], maxBet: 500 },
        ],
      },
    ])
    // The link is there at once, for later
    expect(await screen.findByRole('region', { name: 'Gustav can join later' })).toBeVisible()
    expect(await screen.findByRole('button', { name: 'Copy guest link for Gustav' })).toBeVisible()
    expect(sent('POST /api/links/mail')).toEqual([])
  })

  it('sends the link of a guest to their address, and says so', async () => {
    server['PUT /api/claims/RAIN/rounds/1/answer'] = ok(withGustav)
    server['POST /api/links/mail'] = { status: 204 }
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('Gustav', /^Add Gustav as a guest/)
    await click('Next')
    await click('5')
    const address = await screen.findByRole('textbox', { name: /^Email address of Gustav/ })
    await userEvent.type(address, 'gustav')
    await click('Add Gustav')
    expect(await screen.findByRole('alert')).toHaveTextContent('is not an email address')
    await userEvent.type(address, '@example.org')
    await click('Add Gustav')
    expect(await screen.findByText(/on its way to gustav@example.org/)).toBeVisible()
    expect(sent('POST /api/links/mail')).toEqual([{ token: 'SECRET', email: 'gustav@example.org' }])
  })

  it('lets a guest answer alone after all, and sends them the link', async () => {
    const invited = structuredClone(WAITING)
    invited.waiting!.invitations.push({
      ...{
        id: 3,
        label: 'Gustav',
        name: 'Gustav',
        state: 'waiting',
        byUsername: false,
        token: 'G',
        expiresAt: LATER,
      },
    })
    server['POST /api/claims/RAIN/invitations'] = ok(invited)
    server['POST /api/links/mail'] = { status: 204 }
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('Gustav', /^Add Gustav as a guest/)
    await click('Next')
    await click('Invite Gustav to the app')
    expect(screen.queryByRole('spinbutton')).toBeNull()
    await userEvent.type(field(/^Email address of Gustav/), 'gustav@example.org')
    await click('Add Gustav')
    expect(await screen.findByText(/on its way to gustav@example.org/)).toBeVisible()
    expect(
      await screen.findByRole('button', { name: 'Copy invitation link for Gustav' })
    ).toBeVisible()
    expect(sent('POST /api/claims/RAIN/invitations')[0]).toMatchObject({
      ...{ kind: 'email', text: 'gustav@example.org', name: 'Gustav' },
    })
    expect(sent('POST /api/links/mail')).toEqual([{ token: 'G', email: 'gustav@example.org' }])
  })

  it('sends an invitation by mail, and says why if that is not possible', async () => {
    const invited = structuredClone(WAITING)
    invited.waiting!.invitations.push({
      ...{
        id: 3,
        label: 'Zoe',
        name: 'Zoe',
        state: 'waiting',
        byUsername: false,
        token: 'Z',
        expiresAt: LATER,
      },
    })
    server['POST /api/claims/RAIN/invitations'] = ok(invited)
    server['POST /api/links/mail'] = refused(409, 'mail_refused', 'This person wants no mails.')
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('zoe@example.org', /by mail$/)
    // The others must not see the address
    await userEvent.type(
      await screen.findByRole('textbox', { name: /^What do you call/ }),
      '{Enter}'
    )
    expect(await screen.findByText('Say what you call this person.')).toBeVisible()
    await userEvent.type(field(/^What do you call zoe@/), 'Zoe{Enter}')
    expect(
      await screen.findByText(/^We send a link to zoe@example.org\..*also takes over/)
    ).toBeVisible()
    await click('Invite')
    expect(await screen.findByText('Saved. This person wants no mails.')).toBeVisible()
    expect(sent('POST /api/links/mail')).toEqual([{ token: 'Z', email: 'zoe@example.org' }])
  })

  it('offers the people that the user knows, but not those who are there already', async () => {
    server['GET /api/people'] = ok({
      people: [
        { name: 'Zoe', username: 'zoe' },
        { name: 'Chau', username: 'chau' },
      ],
    })
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await userEvent.click(await screen.findByRole('combobox'))
    expect(await screen.findByRole('option', { name: /Zoe/ })).toBeVisible()
    expect(screen.queryByRole('option', { name: /Chau/ })).toBeNull()
  })

  it('takes the numbers of somebody who has a link but tells them to the user', async () => {
    const answered = structuredClone(withGustav)
    answered.participants[3].name = 'Bo'
    answered.waiting!.invitations.shift()
    server[ANSWER] = ok(answered)
    await visit('/wagers/RAIN')
    await now()
    // Whoever has an account answers for themselves
    expect(screen.queryByRole('button', { name: 'Enter their numbers myself: emil' })).toBeNull()
    await click('Enter their numbers myself: Bo')
    await heading('What does Bo say?')
    expect(screen.queryByRole('textbox', { name: /^Email address/ })).toBeNull()
    expect(screen.getByText(/Nobody is missing any more, so the wager starts/)).toBeVisible()
    await click('5')
    await click('Save and start')
    await waitFor(() => expect(sent(ANSWER)).toHaveLength(1))
    expect(sent(ANSWER)[0]).toMatchObject({
      own: { probabilities: [8000, 2000], note: 'Dark clouds', maxBet: 1000 },
      guests: [{ participant: 6 }, { invitation: 1, probabilities: [5000, 5000], maxBet: 500 }],
    })
    expect(await screen.findByRole('region', { name: 'Bo can join later' })).toBeVisible()
  })

  it('makes a link for a guest who answers themselves', async () => {
    const PLACE = 'POST /api/claims/RAIN/invitations'
    server[PLACE] = ok(WAITING)
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('Gustav', 'Invite Gustav with a link')
    await click('Invite')
    expect(await now()).toBeVisible()
    expect(sent(PLACE)[0]).toMatchObject({ kind: 'link', text: 'Gustav' })
  })

  it('says that a friend with an account needs no link', async () => {
    server['GET /api/people'] = ok({ people: [{ name: 'Bo', username: 'bo' }] })
    const invited = structuredClone(WAITING)
    invited.waiting!.invitations[0].label = 'bo'
    server[CLAIM] = ok(invited)
    await visit('/wagers/RAIN')
    expect(await screen.findByText('Bo sees the invitation in the app.')).toBeVisible()
    expect(screen.getByText('Send a link as well')).toBeVisible()
  })

  it('does not start the wager by withdrawing an invitation if somebody has joined since', async () => {
    const two = structuredClone(WAITING)
    two.waiting!.invitations[1] = {
      ...{
        id: 2,
        label: 'emil',
        name: 'emil',
        state: 'waiting',
        byUsername: true,
        token: 'T',
        expiresAt: LATER,
      },
    }
    server[CLAIM] = ok(two)
    const REMOVE = 'DELETE /api/claims/RAIN/invitations/1?version=4&then=waits'
    server[REMOVE] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Withdraw the invitation of Bo')
    expect(await dialog()).toHaveTextContent('goes on waiting for the others')
    server[CLAIM] = ok({ ...WAITING, version: 5 })
    await confirm('Withdraw')
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('has changed in the meantime')
    expect(alert).not.toHaveTextContent('Nothing was saved') // nobody knows after a lost answer
    expect(await now()).toHaveAccessibleName('Waiting for Bo')
    expect(sent(REMOVE)).toHaveLength(1)
  })

  it('shows who is invited already when another invitation is made', async () => {
    const PLACE = 'POST /api/claims/RAIN/invitations'
    server[PLACE] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Invite someone else')
    await choose('zoe@example.org', /by mail$/)
    await userEvent.type(await screen.findByRole('textbox', { name: /^What do/ }), 'Zoe{Enter}')
    const changed = structuredClone(WAITING)
    changed.version = 5
    changed.waiting!.invitations.push({
      ...{
        id: 3,
        label: 'Invited by email',
        name: 'Invited by email',
        state: 'waiting',
        byUsername: false,
        token: 'Z',
        expiresAt: LATER,
      },
    })
    server[CLAIM] = ok(changed)
    await click('Invite')
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed in the meantime')
    expect(screen.getByText(/^Who takes part/)).toHaveTextContent(
      'Bo (no numbers yet), Invited by email (no numbers yet)'
    )
    expect(button('Remove Zoe')).toBeVisible()
  })

  it('cannot start with the old numbers while the new ones wait', async () => {
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    server[ANSWER] = 'offline'
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/Your last numbers are not sent yet/)).toBeVisible()
    expect(button('Copy invitation link for Bo')).toBeVisible() // the page has the present state
    for (const name of [/^Start/, /^Withdraw the invitation/]) {
      expect(screen.queryByRole('button', { name })).toBeNull()
    }
  })

  it('has no private entry before the start, and says why', async () => {
    await visit('/wagers/RAIN?view=update')
    expect(await now()).toHaveTextContent('New private numbers are possible again after the start')
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
  })

  it('stays as it is if a look at the server fails or takes long', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    await visit('/wagers/RAIN')
    await now()
    const start = button('Start without Bo')
    start.focus()
    const loads = () => sent(CLAIM).length
    server[CLAIM] = refused(500, 'internal')
    let before = loads()
    await act(() => vi.advanceTimersByTimeAsync(20_000))
    expect(loads()).toBe(before + 1)
    expect(start).toHaveFocus()

    const slow = delayed({ ...WAITING, version: 5 })
    server[CLAIM] = slow.answer
    before = loads()
    await act(() => vi.advanceTimersByTimeAsync(24_000))
    expect(loads()).toBe(before + 1)
    expect(start).toHaveFocus()
    expect(screen.queryByText(/This is from .* and can be out of date/)).toBeNull()
    await slow.arrive()
    expect(start).toHaveFocus()

    server[CLAIM] = ok(STARTED)
    await act(() => vi.advanceTimersByTimeAsync(20_000))
    expect(await screen.findByText('The wager has started.')).toBeVisible()
  })

  it('does not change under an open form', async () => {
    const slow = delayed({ ...WAITING, version: 5 })
    await visit('/wagers/RAIN')
    await now()
    server[CLAIM] = slow.answer
    const loads = sent(CLAIM).length
    document.dispatchEvent(new Event('visibilitychange'))
    await waitFor(() => expect(sent(CLAIM).length).toBeGreaterThan(loads))
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    await slow.arrive()
    server[ANSWER] = ok(STARTED)
    await userEvent.click(button('Save'))
    await screen.findByText('The wager has started.')
    expect(sent(ANSWER)).toMatchObject([{ version: 4 }])
  })

  it('starts without the missing ones only after a look at the present state', async () => {
    const START = 'POST /api/claims/RAIN/rounds/1/start'
    server[START] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Start without Bo')
    expect(await dialog()).toHaveTextContent('Devi and Chau')
    const joined = structuredClone(WAITING)
    joined.version = 5
    joined.participants.push({ id: 8, kind: 'account', name: 'Bo', username: 'bo', leftAt: null })
    joined.waiting!.people.push({ participant: 8, maxBet: null })
    joined.waiting!.invitations = [
      {
        id: 3,
        label: 'Zoe',
        name: 'Zoe',
        state: 'waiting',
        byUsername: false,
        token: 'Z',
        expiresAt: LATER,
      },
    ]
    server[CLAIM] = ok(joined)
    await confirm('Start')
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed in the meantime')
    expect(sent(START)).toEqual([{ version: 4 }]) // never again by itself
    expect(await now()).toHaveAccessibleName('Waiting for Zoe')

    server[START] = ok(STARTED)
    await click('Start without Zoe')
    await confirm('Start')
    expect(await screen.findByText('The wager has started.')).toBeVisible()
    expect(sent(START)).toEqual([{ version: 4 }, { version: 5 }])
    expect(screen.getByRole('list', { name: 'Who says what' })).toHaveTextContent('10% Yes')
    // Nobody can say alone what happened
    expect(screen.queryByRole('button', { name: 'Resolve' })).toBeNull()
  })

  it('asks for the version that the user has seen, even if the page has a newer one', async () => {
    const START = 'POST /api/claims/RAIN/rounds/1/start'
    server[START] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Start without Bo')
    await dialog()
    const newer = { ...WAITING, version: 5 }
    server[CLAIM] = ok(newer)
    const loads = sent(CLAIM).length
    document.dispatchEvent(new Event('visibilitychange')) // back in the app: it looks again
    await waitFor(() => expect(sent(CLAIM).length).toBeGreaterThan(loads))
    await confirm('Start')
    await screen.findByRole('alert')
    expect(sent(START)).toEqual([{ version: 4 }])
  })

  it('becomes a prediction again when it is withdrawn', async () => {
    server['DELETE /api/claims/RAIN/rounds/1?version=4'] = ok(PREDICTION)
    await visit('/wagers/RAIN')
    await click('Withdraw the wager')
    expect(await dialog()).toHaveTextContent('all links stop working')
    await confirm('Withdraw')
    expect(await screen.findByText(/It is a prediction again/)).toBeVisible()
    expect(button('Make it a wager')).toBeVisible()
  })

  it('replaces the own numbers and those of guests', async () => {
    server[ANSWER] = ok(WAITING)
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    expect(number('Your probability for Yes')).toHaveValue(80)
    expect(field('Why? (optional)')).toHaveValue('Dark clouds')
    await enter(number('Your probability for Yes'), '60')
    await enter(number('Devi’s probability for Yes'), '30')
    await enter(number('You and your guests bet at most'), '5')
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Saved/)).toBeVisible()
    expect(sent(ANSWER)).toEqual([
      {
        ...{ key: expect.any(String), version: 4 },
        own: { probabilities: [6000, 4000], note: 'Dark clouds', maxBet: 500 },
        guests: [{ participant: 6, probabilities: [3000, 7000], maxBet: 500 }],
      },
    ])
  })

  it('leaves the numbers in the form if something has changed, and sends nothing by itself', async () => {
    server[ANSWER] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    const changed = structuredClone(WAITING)
    changed.version = 5
    changed.waiting!.invitations = [
      {
        id: 3,
        label: 'Zoe',
        name: 'Zoe',
        state: 'waiting',
        byUsername: false,
        token: 'Z',
        expiresAt: LATER,
      },
    ]
    const slow = delayed(changed)
    const loads = sent(CLAIM).length
    server[CLAIM] = () => (sent(CLAIM).length === loads + 1 ? ok(changed) : slow.answer)
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent(CLAIM)).toHaveLength(loads + 2))
    await new Promise(resolve => setTimeout(resolve, 50))
    expect(number('Your probability for Yes')).toHaveValue(60)
    await slow.arrive()
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed in the meantime')
    expect(screen.getByText(/^Who takes part/)).toHaveTextContent('Zoe (no numbers yet)')
    expect(number('Your probability for Yes')).toHaveValue(60)
    expect(sent(ANSWER)).toHaveLength(1)
    server[ANSWER] = ok({ ...changed, version: 6 })
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Saved/)).toBeVisible()
    expect(sent(ANSWER)[1]).toMatchObject({ version: 5, own: { probabilities: [6000, 4000] } })
  })

  it('does not replace other own numbers before the user has seen them', async () => {
    server[ANSWER] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    const changed = structuredClone(WAITING)
    changed.version = 5
    changed.entries[1].probabilities = [3300, 6700]
    server[CLAIM] = ok(changed)
    await userEvent.click(button('Save'))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('perhaps on another device')
    expect(alert).toHaveTextContent('You: Yes 33%')
    expect(number('Your probability for Yes')).toHaveValue(60)

    // What was typed survives a reload
    cleanup()
    await visit('/wagers/RAIN?view=answer')
    await waitFor(() => expect(number('Your probability for Yes')).toHaveValue(60))
    await click('Cancel')
    expect(await now()).toHaveTextContent('33%')
    expect(sent(ANSWER)).toHaveLength(1)
  })

  it('says what came too late once the wager has started', async () => {
    server[ANSWER] = refused(409, 'conflict')
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    server[CLAIM] = ok(STARTED)
    await userEvent.click(button('Save'))
    const refusal = await screen.findByRole('region', { name: 'Not saved' })
    expect(refusal).toHaveTextContent('Yes 60%')
    expect(refusal).toHaveTextContent('Dark clouds')
    await userEvent.click(button('Load the version of the server'))
    expect(await screen.findByRole('list', { name: 'Who says what' })).toHaveTextContent('80% Yes')
    expect(sent(ANSWER)).toHaveLength(1)
  })

  it('does not send an answer again that has waited and does not fit any more', async () => {
    await visit('/wagers/RAIN')
    await click('Change my numbers')
    await enter(number('Your probability for Yes'), '60')
    connect(false)
    await userEvent.click(button('Save'))
    const waiting = await screen.findByRole('region', { name: 'Waiting to be sent' })
    expect(waiting).toHaveTextContent('Numbers for the wager: You: Yes 60%')
    server[ANSWER] = refused(409, 'conflict')
    server[CLAIM] = ok({ ...WAITING, version: 5 })
    connect(true)
    expect(await screen.findByRole('region', { name: 'Not saved' })).toHaveTextContent('Yes 60%')
    expect(sent(ANSWER)).toHaveLength(1)
  })

  it('tells when it has started while the page was open', async () => {
    await visit('/wagers/RAIN')
    await now()
    server[CLAIM] = ok(STARTED)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(await screen.findByText('The wager has started.')).toBeVisible()
  })

  it('lets somebody else leave', async () => {
    const guest: Claim = {
      ...WAITING,
      participants: [
        { id: 5, kind: 'account', name: 'Baani', username: 'baani', leftAt: null },
        { id: 7, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
      ],
      entries: [entry(14, 7, 1, 1000)],
      waiting: {
        ...WAITING.waiting!,
        people: [
          { participant: 5, maxBet: null },
          { participant: 7, maxBet: 500 },
        ],
        invitations: [
          {
            id: 1,
            label: 'Bo',
            name: 'Bo',
            state: 'waiting',
            byUsername: false,
            token: null,
            expiresAt: null,
          },
        ],
      },
      may: {
        ...WAITING.may,
        edit: false,
        startRound: false,
        leaveRound: true,
        ...{ manageRound: false, withdrawRound: false },
      },
    }
    server[CLAIM] = ok(guest)
    server['DELETE /api/claims/RAIN/rounds/1/answer?version=4'] = { status: 204 }
    server['GET /api/claims?kind=wagers'] = ok({ claims: [] })
    await visit('/wagers/RAIN')
    expect((await people()).map(li => li.textContent)).toEqual([
      'BoNo numbers yet',
      'BaaniReady, numbers hidden',
      expect.stringMatching(/^You10% YesBets up to 5\.00 €Ready\. Only you see this/),
    ])
    for (const name of [/^Copy/, /^Start/, /^Withdraw/, /^Invite/, /^New invitation link/]) {
      expect(screen.queryByRole('button', { name })).toBeNull()
    }
    await click('Do not take part any more')
    expect(await dialog()).toHaveTextContent('Your numbers are deleted')
    await confirm('Do not take part')
    expect(await heading('Wagers and predictions')).toBeVisible()
    expect(await stored()).not.toContain('It rains')
  })

  it('lets the owner change only the day once others have agreed', async () => {
    server['PATCH /api/claims/RAIN'] = ok(WAITING)
    await visit('/wagers/RAIN?view=edit')
    expect(await heading('Edit')).toBeVisible()
    expect(screen.queryByRole('textbox', { name: 'Claim' })).toBeNull()
    expect(screen.getByText(/only the day can change/)).toBeVisible()
    expect(screen.getByLabelText(/^When do you expect the result/)).toBeVisible()
  })

  it('tells two people of the same name apart', async () => {
    const [you, , chau] = WAITING.participants
    server[CLAIM] = ok({
      ...STARTED,
      participants: [you, { ...chau, id: 6, username: 'chau2' }, chau],
    })
    await visit('/wagers/RAIN')
    const table = await screen.findByRole('list', { name: 'Who says what' })
    expect(table).toHaveTextContent('Chau (chau2)')
    expect(table).toHaveTextContent('Chau (chau)')
  })
})

/** The answer to a request to join: with the numbers of an earlier one, if that had come through */
const joinedWith = (yes: number, maxBet: number, note = '', base = WAITING): Claim => {
  const claim = structuredClone(base)
  claim.entries[1] = entry(12, 5, 1, yes, note)
  const [me] = claim.waiting?.people ?? claim.rounds[0].participants
  me.maxBet = maxBet
  return claim
}

describe('the link of an invitation', () => {
  beforeEach(() => {
    server[LOOKUP] = ok(OFFER)
  })

  it('shows only who invites without a login', async () => {
    localStorage.clear()
    server['GET /api/me'] = refused(401, 'not_logged_in')
    server[LOOKUP] = ok({ ...OFFER, claim: null })
    server['POST /api/invitations/decline'] = { status: 204 }
    await visit(`/join#${TOKEN}`)
    expect(await heading('Baani (baani77) invites you to a wager')).toBeVisible()
    expect(document.title).toBe('Invitation – HowSure Tools')
    expect(sent(LOOKUP)).toEqual([{ token: TOKEN }])
    await click('Do not take part')
    expect(await dialog()).toHaveTextContent('Baani sees that you do not take part')
    await confirm('Do not take part')
    expect(await heading('You do not take part')).toHaveFocus()
    expect(sent('POST /api/invitations/decline')).toEqual([{ token: TOKEN }])

    cleanup()
    await visit(`/join#${TOKEN}`)
    await userEvent.click(await screen.findByRole('link', { name: 'Log in or create an account' }))
    expect(await heading('Log in')).toBeVisible()
    expect(screen.getByText('After the login, you are back at your invitation.')).toBeVisible()
    expect(history.state).toMatchObject({ returnTo: `/join#${TOKEN}` })
  })

  it('is forgotten by the browser after the login on the way', async () => {
    localStorage.clear()
    server['GET /api/me'] = refused(401, 'not_logged_in')
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(OMAR)
    await visit(`/join#${TOKEN}`)
    await userEvent.click(await screen.findByRole('link', { name: 'Log in or create an account' }))
    const address = await screen.findByRole('textbox', { name: 'Email address' })
    await userEvent.type(address, 'omar@example.org{Enter}')
    const code = await screen.findByRole('textbox', { name: 'Code' })
    server['GET /api/me'] = ok(OMAR)
    await userEvent.type(code, '123456{Enter}')
    expect(await screen.findByRole('button', { name: 'Take part' })).toBeVisible()
    expect(await stored()).not.toContain(TOKEN)
    inAnotherTab(null)
    expect(await screen.findByText(/You are not logged in/)).toBeVisible()
    expect(await stored()).not.toContain(TOKEN)
  })

  it('takes numbers, amount and note in one step', async () => {
    server[JOIN] = ok(joinedWith(2500, 750, 'Sunny'))
    server[CLAIM] = ok(WAITING)
    await visit(`/join#${TOKEN}`)
    expect(await heading('Baani (baani77) invites you to a wager')).toBeVisible()
    expect(screen.getByRole('heading', { level: 2, name: 'It rains' })).toBeVisible()
    expect(screen.getByText('In Berlin')).toBeVisible()
    const others = within(screen.getByRole('list', { name: 'Who takes part' }))
    expect(others.getAllByRole('listitem').map(li => li.textContent)).toEqual([
      expect.stringMatching(/^You/),
      expect.stringMatching(/Baani ready$/),
      expect.stringMatching(/Devi guest ready$/),
      expect.stringMatching(/Emil hm…$/),
    ])
    expect(screen.getByText(/^You take part as/)).toHaveTextContent('You take part as omar')

    await click('Take part')
    expect(await screen.findByRole('alert')).toHaveTextContent('The amount must be between')
    // At the field too, as the button is far below it
    const [atField, atButton] = screen.getAllByText(/^The amount must be between/)
    expect(atButton).toHaveAttribute('role', 'alert')
    const amount = number('You bet at most')
    expect(amount.compareDocumentPosition(atField)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    const note = field('Why do you think so? (optional)')
    expect(atField.compareDocumentPosition(note)).toBe(Node.DOCUMENT_POSITION_PRECEDING)
    await enter(number('Your probability for Yes'), '25')
    await enter(number('You bet at most'), '7.50')
    await userEvent.type(field('Why do you think so? (optional)'), 'Sunny')
    await click('Take part')
    expect(await now()).toBeVisible()
    expect(screen.getByText('You take part.')).toBeVisible()
    expect(location.pathname + location.hash).toBe('/wagers/RAIN')
    expect(sent(JOIN)).toEqual([
      {
        ...{ token: TOKEN, terms: 'TERMS1', note: 'Sunny', maxBet: 750 },
        probabilities: [2500, 7500],
      },
    ])
    const after = await stored()
    expect(after).not.toContain(TOKEN)
    expect(after).not.toContain('Sunny')
  })

  it('shows a changed claim before it takes the numbers', async () => {
    server[JOIN] = refused(409, 'conflict')
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    await enter(number('You bet at most'), '7.50')
    const claim = { ...OFFER.claim, text: 'It snows', terms: 'TERMS2' }
    server[LOOKUP] = ok({ ...OFFER, claim })
    await click('Take part')
    expect(await screen.findByRole('heading', { level: 2, name: 'It snows' })).toBeVisible()
    expect(screen.getByRole('alert')).toHaveTextContent('has changed')
    expect(sent(JOIN)).toHaveLength(1)
    expect(number('Your probability for Yes')).toHaveValue(25)

    // Also if the user comes back later
    cleanup()
    await visit(`/join#${TOKEN}`)
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed')
    expect(number('Your probability for Yes')).toHaveValue(25)
    server[JOIN] = ok(joinedWith(2500, 750))
    server[CLAIM] = ok(WAITING)
    await click('Take part')
    await now()
    expect(sent(JOIN)[1]).toMatchObject({ terms: 'TERMS2', probabilities: [2500, 7500] })
  })

  it('keeps what was typed when there is no connection, and never sends it by itself', async () => {
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    await enter(number('You bet at most'), '7.50')
    connect(false)
    await click('Take part')
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    connect(true)
    expect(number('Your probability for Yes')).toHaveValue(25)
    expect(sent(JOIN)).toEqual([])
    expect(await stored()).not.toContain(TOKEN)
  })

  it.each<[string, Answer]>([
    ['used, too old or withdrawn', refused(410, 'invitation_over')],
    ['cut off', refused(400, 'invalid_request')],
  ])('says what to do with one that is %s', async (_, answer) => {
    server[LOOKUP] = answer
    await visit(`/join#${TOKEN}`)
    expect(await heading('This invitation does not work any more')).toBeVisible()
    expect(screen.getByText(/Ask for a new link/)).toBeVisible()
  })

  it('does not lose the numbers if the invitation ends in the meantime', async () => {
    server[JOIN] = refused(410, 'invitation_over')
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    await enter(number('You bet at most'), '7.50')
    await userEvent.type(field('Why do you think so? (optional)'), 'Sunny')
    server[LOOKUP] = refused(410, 'invitation_over')
    await click('Take part')
    expect(await heading('This invitation does not work any more')).toBeVisible()
    expect(screen.getByText(/Yes 25%/)).toHaveTextContent('Sunny')
    cleanup()
    sessionStorage.clear()
  })

  it('shows what was typed also if the invitation ends before a reload', async () => {
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    await userEvent.type(field('Why do you think so? (optional)'), 'Sunny')
    server[LOOKUP] = refused(410, 'invitation_over')
    for (let reloads = 0; reloads < 2; reloads++) {
      const kept = { ...sessionStorage }
      cleanup()
      Object.assign(sessionStorage, kept) // a reload does not leave the page as a link does
      await visit(`/join#${TOKEN}`)
      expect(await heading('This invitation does not work any more')).toBeVisible()
      expect(screen.getByText(/Yes 25%/)).toHaveTextContent('Sunny')
    }
    cleanup()
    expect(await stored()).not.toContain('Sunny')
  })

  it('does not say that numbers are saved if the server has those of an earlier try', async () => {
    const saved = joinedWith(8000, 750)
    server[CLAIM] = ok(saved)
    server[JOIN] = 'offline'
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '80')
    await enter(number('You bet at most'), '7.50')
    await click('Take part')
    await screen.findByRole('alert')
    await enter(number('Your probability for Yes'), '25')
    server[JOIN] = ok(saved)
    await click('Take part')
    expect(await heading('Change my numbers')).toBeVisible()
    expect(screen.getByText(/with the numbers of your first try/)).toBeVisible()
    expect(number('Your probability for Yes')).toHaveValue(25)
    server[ANSWER] = ok(joinedWith(2500, 750))
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Saved/)).toBeVisible()
    expect(sent(ANSWER)).toMatchObject([{ own: { probabilities: [2500, 7500], maxBet: 750 } }])
  })

  it('shows the numbers that came too late if the wager has started with those of an earlier try', async () => {
    server[JOIN] = ok(joinedWith(8000, 750, '', STARTED))
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    await enter(number('You bet at most'), '7.50')
    server[LOOKUP] = ok({ ...OFFER, joined: 'RAIN' })
    await click('Take part')
    expect(await heading('You take part already')).toBeVisible()
    expect(screen.getByText(/Yes 25%/)).toBeVisible()
  })

  it('knows whoever takes part already, and the one who has sent it', async () => {
    server[LOOKUP] = ok({ ...OFFER, joined: 'RAIN' })
    await visit(`/join#${TOKEN}`)
    expect(await heading('You take part already')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Open the wager' })).toHaveAttribute(
      'href',
      '/wagers/RAIN'
    )
    cleanup()
    server[LOOKUP] = ok({ ...OFFER, inviter: { name: 'omar', username: 'omar' }, joined: 'RAIN' })
    await visit(`/join#${TOKEN}`)
    expect(await heading('This link is for somebody else')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Take part' })).toBeNull()
  })

  it('works also if whoever has invited has no account any more', async () => {
    server[LOOKUP] = ok({ ...OFFER, inviter: { name: null, username: null } })
    await visit(`/join#${TOKEN}`)
    expect(await heading('You are invited to a wager')).toBeVisible()
  })

  it('is not for the next person in the same browser', async () => {
    await visit(`/join#${TOKEN}`)
    await screen.findByRole('heading', { level: 2, name: 'It rains' })
    await enter(number('Your probability for Yes'), '25')
    const { state } = history
    const lookups = sent(LOOKUP).length

    inAnotherTab(null) // omar logs out, and the page still belongs to him
    expect(await screen.findByText(/You are not logged in/)).toBeVisible()
    expect(sessionStorage).toHaveLength(0)
    cleanup()
    await visit(`/join#${TOKEN}`, state)
    expect(await screen.findByText(/You are not logged in/)).toBeVisible()
    expect(sent(LOOKUP)).toHaveLength(lookups)
    cleanup()

    remember(BAANI)
    server['GET /api/me'] = ok(BAANI)
    await visit(`/join#${TOKEN}`, state)
    expect(await heading('Hello, baani')).toBeVisible()
    expect(sent(LOOKUP)).toHaveLength(lookups)
  })
})

describe('the link of somebody who is a guest too', () => {
  const guest = {
    name: 'Zoe',
    wagers: [
      {
        ...{
          text: 'It snowed',
          createdAt: 1_800_000_000,
          madeAt: null,
          stakes: 'eur',
          maxBet: 500,
        },
        ...{ outcomes: ['Yes', 'No'], probabilities: [4000, 6000], others: [] },
      },
    ],
  }

  it('says which wagers come along', async () => {
    server[LOOKUP] = ok({ ...OFFER, guest })
    await visit(`/join#${TOKEN}`)
    const part = await screen.findByRole('region', { name: 'Are you Zoe?' })
    expect(part).toHaveTextContent(/If you take part, these wagers become yours too/)
    expect(part).toHaveTextContent('It snowed')
  })

  it('leads to these wagers if the inviter has typed the numbers', async () => {
    server[LOOKUP] = ok({ ...OFFER, claim: null, answered: true })
    server['POST /api/guests/lookup'] = ok({ inviter: OFFER.inviter, accepted: false, guest })
    await visit(`/join#${TOKEN}`)
    await heading('Are you Zoe?')
    expect(sent('POST /api/guests/lookup')).toEqual([{ token: TOKEN }])
    expect(screen.getByRole('button', { name: 'Yes, these are mine' })).toBeVisible()
  })

  it('does so too if that happens while somebody types here', async () => {
    server[LOOKUP] = ok(OFFER)
    server[JOIN] = refused(410, 'invitation_over')
    server['POST /api/guests/lookup'] = ok({ inviter: OFFER.inviter, accepted: false, guest })
    await visit(`/join#${TOKEN}`)
    await click('5')
    server[LOOKUP] = ok({ ...OFFER, claim: null, answered: true })
    await click('Take part')
    await heading('Are you Zoe?')
  })
})

describe('when a wager starts', () => {
  it('is said to whoever joins, before they send anything', async () => {
    logIn()
    server[LOOKUP] = ok(OFFER)
    await visit(`/join#${TOKEN}`)
    const form = await screen.findByRole('form', { name: 'Your numbers' })
    expect(form).toHaveTextContent(whenItStarts())
    expect(form).toHaveTextContent('After that, all who take part see them, and the wager counts.')
  })
})
