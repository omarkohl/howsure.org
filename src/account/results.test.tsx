import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import { beforeEach, describe, expect, it } from 'vitest'
import { answerQuestion, nextFlowQuestion } from '../components/elicit/runFlow'
import { buildHandoff, buildMultiHandoff } from '../domain/elicitation/handoff'
import { loadRun, saveRun, type RunData } from '../storage/elicitation'
import { decodeWagerFromHash, encodeWagerToHash } from '../storage/urlHash'
import {
  BAANI,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  remember,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import type { paths } from './api-types'
import { draftOfResult, toNewClaim, type Claim } from './claims'

type NewClaim = paths['/claims']['post']['requestBody']['content']['application/json']

/** Saves new claims like the server: one key makes only one claim. */
function saveNewClaims() {
  const saved: Record<string, Claim> = {}
  server['POST /api/claims'] = body => {
    const { key, text, details, outcomes, probabilities } = body as NewClaim
    const participants: Claim['participants'] = [{ id: 1, kind: 'you', name: 'omar' }]
    saved[key!] ??= {
      ...{ id: 'BRIDGE', text, details: details!, expectedOn: null, createdAt: 1, stakes: null },
      outcomes: outcomes.map((label, i) => ({ id: i + 1, label })),
      participants,
      entries: [
        {
          id: 1,
          participant: 1,
          round: null,
          createdAt: 1,
          probabilities,
          note: '',
          mayDelete: false,
        },
      ],
      ...{ rounds: [], result: null, score: null, settlements: [] },
      may: {
        ...{ addEntry: true, addRound: true, edit: true },
        ...{ changeOutcomes: true, setResult: true, delete: true },
      },
    }
    server['GET /api/claims/BRIDGE'] = ok(saved[key!])
    return ok(saved[key!])
  }
  return saved
}

/** The next request arrives, but its answer does not. */
function loseAnswerTo(request: string) {
  const answer = server[request]
  server[request] = body => {
    if (typeof answer === 'function') answer(body)
    server[request] = answer
    return 'offline'
  }
}

/** A finished run of "How sure are you?". The user has set 55.25% afterwards. */
function finish(change: Partial<RunData> = {}, answer: 'wedge' | null = null) {
  let run = {
    claim: 'The bridge opens',
    criteria: 'By noon',
    seed: 'seed',
    dropped: [],
    adjusted: '55.25',
    mode: 'quick',
    answers: [],
    ...change,
  } as RunData
  for (let q = nextFlowQuestion(run); q; q = nextFlowQuestion(run)) {
    run = answerQuestion(run, q, answer ?? (q.wedge.lt(0.5) ? 'claim' : 'wedge'))
  }
  saveRun(run)
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const claim = () => screen.findByRole('textbox', { name: 'Claim' })
const newLink = () => screen.getByRole('link', { name: 'New' })

beforeEach(startFakeServer)

describe('a result of "How sure are you?" with an account', () => {
  beforeEach(() => {
    logIn()
    finish()
  })

  it('goes on in "New" and is saved from there', async () => {
    await visit('/elicit')
    expect(screen.queryByRole('button', { name: 'Bet on this' })).toBeNull()
    await userEvent.click(button('Save or bet on this'))
    expect(await claim()).toHaveValue('The bridge opens')
    expect(window.location.pathname).toBe('/new')
    expect(screen.getByText(/^Filled in with your result/)).toHaveTextContent('Not saved yet.')
    expect(screen.getByRole('spinbutton', { name: 'Your probability for Yes' })).toHaveValue(55.25)

    server['POST /api/claims'] = 'offline'
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    cleanup()
    await visit(window.location.pathname + window.location.hash, window.history.state)
    await claim()
    await userEvent.click(button('Save'))
    const [first, second] = sent('POST /api/claims')
    expect(first).toMatchObject({
      text: 'The bridge opens',
      details: 'By noon',
      outcomes: ['Yes', 'No'],
      probabilities: [5525, 4475],
      note: '',
    })
    // The first try may have been saved, although nothing was changed before it
    expect(second).toEqual(first)
  })

  it('is not saved twice without a word if the answer was lost and it has changed since', async () => {
    const saved = saveNewClaims()
    loseAnswerTo('POST /api/claims')
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    await claim()
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reached')
    cleanup()
    finish({ adjusted: '60' })
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    await claim()
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Your first try was saved/)).toBeVisible()
    expect(Object.keys(saved)).toHaveLength(1)
    await userEvent.click(button('Save'))
    await waitFor(() => expect(Object.keys(saved)).toHaveLength(2))
  })

  it('leaves alone what the user is writing in "New"', async () => {
    await visit('/new')
    await userEvent.type(await claim(), 'Unfinished')
    cleanup()
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    expect(await claim()).toHaveValue('The bridge opens')
    await userEvent.type(await claim(), ' soon')
    await userEvent.click(newLink())
    expect(await claim()).toHaveValue('Unfinished')
    expect(screen.queryByText(/^Filled in with your result/)).toBeNull()
    cleanup()
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    expect(await claim()).toHaveValue('The bridge opens soon')
  })

  it('needs one number', async () => {
    finish({ adjusted: null }, 'wedge')
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Set your own belief above, then try again.'
    )
    expect(window.location.pathname).toBe('/elicit')
  })

  it.each([
    ['logs in', BAANI, 'Hello, baani'],
    ['would log in', null, 'New prediction'],
  ])('is not in the address for somebody else who %s', async (_, me, title) => {
    await visit('/elicit')
    await userEvent.click(button('Save or bet on this'))
    await claim()
    server['GET /api/me'] = me ? ok(me) : NOT_LOGGED_IN
    inAnotherTab(me)
    expect(await heading(title)).toBeVisible()
    expect(document.body).not.toHaveTextContent('The bridge opens')
    if (me) return
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(BAANI)
    await userEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Log in' }))
    await logInWithCode(BAANI.email)
    expect(await heading('Hello, baani')).toBeVisible()
  })

  it('goes away with the user', async () => {
    await visit('/elicit')
    expect(await screen.findByText('“The bridge opens”')).toBeVisible()
    server['GET /api/me'] = ok(BAANI)
    inAnotherTab(BAANI)
    expect(await claim()).toHaveValue('')
    expect(document.body).not.toHaveTextContent('The bridge opens')
    expect(loadRun()).toBeNull()

    finish()
    inAnotherTab(null)
    expect(await claim()).toHaveValue('')
    expect(loadRun()).toBeNull()
  })

  it('is not there for somebody else in a tab that is restored', async () => {
    await visit('/elicit')
    expect(await screen.findByText('“The bridge opens”')).toBeVisible()
    cleanup()
    remember(BAANI)
    server['GET /api/me'] = ok(BAANI)
    await visit('/elicit')
    expect(await claim()).toHaveValue('')
  })

  it('stays when the session ends', async () => {
    server['GET /api/me'] = NOT_LOGGED_IN
    await visit('/elicit')
    expect(await screen.findByRole('link', { name: 'Log in again' })).toBeVisible()
    expect(screen.getByText('“The bridge opens”')).toBeVisible()
    cleanup()
    await visit('/elicit')
    expect(await screen.findByText('“The bridge opens”')).toBeVisible()
  })
})

async function logInWithCode(email = OMAR.email) {
  await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), email)
  await userEvent.click(button('Send mail'))
  await userEvent.type(await screen.findByRole('textbox', { name: 'Code' }), '123456')
  await userEvent.click(button('Log in'))
}

describe('a result without an account', () => {
  beforeEach(() => finish())

  it('still goes to the calculator', async () => {
    await visit('/elicit')
    await userEvent.click(button('Bet on this'))
    expect(await heading('Wager Calculator')).toBeVisible()
    expect(decodeWagerFromHash(window.location.hash)!.claim).toBe('The bridge opens')
  })

  it('can be saved after the login, and is still in the tool then', async () => {
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(OMAR)
    await visit('/elicit')
    await userEvent.click(button('Log in to save it'))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), OMAR.email)
    await userEvent.click(button('Send mail'))
    expect(await screen.findByText(/Your result is only in this browser/)).toBeVisible()
    await userEvent.type(await screen.findByRole('textbox', { name: 'Code' }), '123456')
    await userEvent.click(button('Log in'))
    expect(await claim()).toHaveValue('The bridge opens')
    expect(window.location.pathname).toBe('/new')
    await userEvent.click(screen.getByRole('link', { name: 'How sure are you?' }))
    expect(await screen.findByText('“The bridge opens”')).toBeVisible()
  })

  it('survives a reload between the first login and the username', async () => {
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok({ ...OMAR, username: null })
    await visit('/elicit')
    await userEvent.click(button('Log in to save it'))
    await logInWithCode()
    expect(await heading('Choose a username')).toBeVisible()
    cleanup()
    server['GET /api/me'] = ok({ ...OMAR, username: null })
    server['PATCH /api/me'] = () => {
      server['GET /api/me'] = ok(OMAR)
      return ok(OMAR)
    }
    await visit('/login', window.history.state)
    await userEvent.type(await screen.findByRole('textbox', { name: 'Username' }), 'omar')
    await userEvent.click(button('Save'))
    expect(await claim()).toHaveValue('The bridge opens')
    await userEvent.click(screen.getByRole('link', { name: 'How sure are you?' }))
    expect(await screen.findByText('“The bridge opens”')).toBeVisible()
  })

  it('is saved once from the two tabs of a login with the link', async () => {
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(OMAR)
    server['POST /api/login/lookup'] = ok({ email: OMAR.email })
    const saved = saveNewClaims()
    await visit('/elicit')
    await userEvent.click(button('Log in to save it'))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), OMAR.email)
    await userEvent.click(button('Send mail'))
    await heading('Look into your mail')
    const asking = window.history.state
    cleanup()
    await visit('/login#TOKEN')
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    await claim()
    await userEvent.click(button('Save'))
    expect(await screen.findByText('Open prediction')).toBeVisible()
    cleanup()
    sessionStorage.clear() // the other tab has its own
    server['GET /api/me'] = ok(OMAR)
    await visit('/login', asking)
    await claim()
    await userEvent.click(button('Save'))
    expect(await screen.findByText('Open prediction')).toBeVisible()
    expect(Object.keys(saved)).toHaveLength(1)
  })
})

/** The server takes whole hundredths that add up to 10000: nothing may be rounded on the way. */
describe('the numbers of a result', () => {
  const sentFor = (wager: Parameters<typeof encodeWagerToHash>[0]) =>
    toNewClaim(draftOfResult(decodeWagerFromHash(encodeWagerToHash(wager))!)).probabilities

  it('are the ones of the bet for yes and no', () => {
    for (const probability of [
      '0.001',
      '0.123449',
      '0.12345',
      '0.5',
      '0.66666',
      '0.999',
      '0.99995',
    ]) {
      const { wager } = buildHandoff({
        claim: 'It rains',
        criteria: '',
        currency: null,
        probability: new Decimal(probability),
        band: { lo: null, hi: null },
      })
      const own = wager.predictions.map(p => p.probability.times(100).toNumber())
      expect(sentFor(wager)).toEqual(own)
      expect(own[0] + own[1]).toBe(10000)
    }
  })

  it('are the ones of the bet for several outcomes', () => {
    for (const percents of [
      ['33.33', '33.33', '33.34'],
      ['0.01', '99.98', '0.01'],
      ['50', '12.5', '12.5', '25'],
      ['12.51', '12.49', '12.5', '12.5', '12.5', '12.5', '12.5', '12.5'],
    ]) {
      const items = percents.map((percent, i) => ({ label: `Outcome, ${i}`, percent }))
      const { wager } = buildMultiHandoff({ claim: 'Who?', criteria: '', currency: null, items })
      expect(sentFor(wager)).toEqual(percents.map(p => new Decimal(p).times(100).toNumber()))
    }
  })
})
