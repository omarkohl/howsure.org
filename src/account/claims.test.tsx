import { pick as pickOption, dropdown } from '../test/choose'
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { paths } from './api-types'
import type { Claim } from './claims'
import {
  choose,
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  senders,
  sent,
  server,
  STORED,
  startFakeServer,
  visit,
  BAANI,
  remember,
  UNCHANGED,
  type Answer,
  goByMenu,
  openMenu,
  turnOnShortcuts,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

type NewClaim = paths['/claims']['post']['requestBody']['content']['application/json']

const RAIN: Claim = {
  ...NOT_SHARED,
  id: 'RAIN',
  text: 'It rains',
  details: 'In Berlin',
  expectedOn: '2026-12-31',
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
      probabilities: [7000, 3000],
      note: 'Clouds',
      madeAt: null,
      mayDelete: true,
    },
    {
      id: 12,
      participant: 5,
      round: null,
      createdAt: 1_790_100_000,
      probabilities: [4250, 5750],
      note: '',
      madeAt: null,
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
    changeOutcomes: false,
    setResult: true,
    delete: true,
  },
}

/** The same claim with only the first entry, so that everything can change. */
const FRESH: Claim = {
  ...RAIN,
  entries: [{ ...RAIN.entries[0], mayDelete: false }],
  may: { ...RAIN.may, changeOutcomes: true },
}

/** Saves new claims like the server, all with the same id; one key makes only one claim. */
function saveNewClaims() {
  const saved: Record<string, Claim> = {}
  server['POST /api/claims'] = body => {
    const { key, text, details, expectedOn, outcomes, probabilities, note } = body as NewClaim
    saved[key!] ??= {
      ...FRESH,
      text,
      details: details!,
      expectedOn: expectedOn!,
      outcomes: outcomes.map((label, i) => ({ id: i + 1, label })),
      entries: [{ ...FRESH.entries[0], probabilities, note: note! }],
    }
    server['GET /api/claims/RAIN'] = ok(saved[key!])
    return ok(saved[key!])
  }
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

/** The claim in a list */
const summaryOf = ({ id, text, expectedOn, outcomes, result, stakes }: Claim) => ({
  id,
  text,
  expectedOn,
  outcomes,
  result,
  stakes,
  others: [],
  usernames: [],
  invited: [],
  bets: [],
  payout: null,
  proposals: [],
  score: null,
  probabilities: [4250, 5750],
  updatedAt: 1_790_100_000,
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const field = (name: string | RegExp) => screen.getByRole('textbox', { name })
const announced = () => screen.getAllByRole('status').map(status => status.textContent)
const number = (outcome: string) =>
  screen.getByRole('spinbutton', { name: `Your probability for ${outcome}` })

async function enter(element: HTMLElement, text: string) {
  await userEvent.clear(element)
  await userEvent.type(element, text)
}

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  return stop
})

describe('a new prediction', () => {
  it('is sent trimmed and in hundredths, then its page opens', async () => {
    saveNewClaims()
    await visit('/new')
    expect(await heading('What do you think will happen?')).toBeVisible()
    expect(field('Claim')).toHaveAttribute('enterkeyhint', 'next')
    await userEvent.type(field('Claim'), '  It rains ')
    await enter(number('Yes'), '70.5')
    expect(screen.getByText('29.5%')).toBeVisible()
    const day = screen.getByLabelText('When do you expect the result? (optional)')
    expect(day).toHaveAccessibleDescription(/reminded/)
    fireEvent.change(day, { target: { value: '2199-01-01' } })
    await userEvent.type(field('Why do you think so? (optional)'), 'Clouds ')
    await userEvent.click(button('Save'))

    expect(await heading('It rains')).toHaveFocus()
    expect(screen.getByText(/Only you see it/)).toBeVisible()
    expect(window.location.search + window.location.hash).toBe('')
    expect(window.location.pathname).toBe('/wagers/RAIN')
    expect(sent('POST /api/claims')).toEqual([
      {
        key: expect.stringMatching(/^[\da-f-]{36}$/),
        text: 'It rains',
        details: '',
        expectedOn: '2199-01-01',
        outcomes: ['Yes', 'No'],
        probabilities: [7050, 2950],
        note: 'Clouds',
      },
    ])
  })

  it('can be cleared, also after a reload', async () => {
    await visit('/new')
    await heading('What do you think will happen?')
    expect(screen.queryByRole('button', { name: 'Clear form' })).toBeNull()
    await userEvent.type(field('Claim'), 'It rains')
    await enter(number('Yes'), '70')
    await userEvent.click(button('Clear form'))
    const dialog = within(await screen.findByRole('dialog', { name: 'Clear the form?' }))
    await userEvent.click(dialog.getByRole('button', { name: 'Cancel' }))
    expect(field('Claim')).toHaveValue('It rains')
    await userEvent.click(button('Clear form'))
    const again = within(await screen.findByRole('dialog', { name: 'Clear the form?' }))
    await userEvent.click(again.getByRole('button', { name: 'Clear form' }))
    await waitFor(() => expect(field('Claim')).toHaveValue(''))
    expect(number('Yes')).toHaveValue(50)
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Clear form' })).toBeNull())
    cleanup()
    await visit('/new')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('')
  })

  describe('whose first try was saved, although its answer was lost', () => {
    const firstTry = async () => {
      saveNewClaims()
      const answer = server['POST /api/claims'] as (body: unknown) => Answer
      server['POST /api/claims'] = body => {
        answer(body)
        server['POST /api/claims'] = 'offline'
        return 'offline'
      }
      await visit('/new')
      await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains')
      await userEvent.click(button('Save'))
      await heading('Hello, omar')
      // On its own it is tried again only later
      const waiting = within(await screen.findByRole('region', { name: 'Waiting to be sent' }))
      await userEvent.click(waiting.getByRole('link', { name: 'It rains' }))
      expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It rains')
      server['POST /api/claims'] = answer
    }
    const keys = () => sent('POST /api/claims').map(body => (body as NewClaim).key)

    it('is not saved twice, also after a reload', async () => {
      await firstTry()
      cleanup()
      await visit('/')
      await waitFor(() => expect(JSON.stringify({ ...localStorage })).not.toContain('It rains'))
      expect(keys().length).toBeGreaterThan(1)
      expect(new Set(keys()).size).toBe(1)

      await visit('/new')
      expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('')
    })

    it('says so if something has changed since', async () => {
      await firstTry()
      await enter(number('Yes'), '80')
      await userEvent.click(button('Save'))
      expect(await screen.findByText(/^Your first try was saved/)).toHaveTextContent(
        'Your first try was saved, without your last changes. Open it, or save again to have both.'
      )
      expect(screen.getByRole('link', { name: 'Open it' })).toHaveAttribute('href', '/wagers/RAIN')
      expect(field('Claim')).toHaveValue('It rains')
      await userEvent.click(button('Save'))
      expect(await screen.findByText('Open prediction')).toBeVisible()
      expect(new Set(keys()).size).toBe(2)
    })
  })

  it('can have other outcomes, whose numbers must add up', async () => {
    server['POST /api/claims'] = refused(400, 'invalid_input')
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'Weather')
    await userEvent.click(screen.getByText('Other outcomes, details'))
    await userEvent.click(button('Add Outcome'))
    const labels = () => screen.getAllByPlaceholderText('Outcome label')
    await enter(labels()[2], 'Maybe')
    expect(number('Yes')).toHaveValue(33.34)
    await enter(number('Yes'), '50')
    expect(number('No')).toHaveValue(25)
    await enter(number('No'), '30')
    await enter(number('Maybe'), '40')
    expect(screen.getByText('Probabilities must sum to 100%')).toBeVisible()

    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('The numbers must add up to 100%.')
    expect(screen.getAllByText('The numbers must add up to 100%.')).toHaveLength(2) // at the field too
    expect(field('Claim')).toHaveValue('Weather')
    await userEvent.click(button('Normalize'))
    expect(number('Yes')).toHaveValue(41.67)
    expect(screen.queryByText('Probabilities must sum to 100%')).toBeNull()
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/claims')).toHaveLength(1))
    expect(sent('POST /api/claims')[0]).toMatchObject({
      outcomes: ['Yes', 'No', 'Maybe'],
      probabilities: [4167, 2500, 3333],
    })
  })

  it('keeps the details open while their text is replaced', async () => {
    await visit('/new')
    await userEvent.click(await screen.findByText('Other outcomes, details'))
    const details = field('Details (optional)')
    await userEvent.type(details, 'ab{Backspace}{Backspace}')
    expect(details).toBeVisible()
    await userEvent.type(details, 'c', { skipClick: true })
    expect(details).toHaveValue('c')
  })

  it('is created once, however often one clicks', async () => {
    saveNewClaims()
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains')
    const save = button('Save')
    fireEvent.click(save)
    fireEvent.click(save)
    expect(await screen.findByText('Open prediction')).toBeVisible()
    expect(sent('POST /api/claims')).toHaveLength(1)
  })

  it('survives the end of the session: after the login the form is as it was', async () => {
    server['POST /api/claims'] = NOT_LOGGED_IN
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains')
    await enter(number('Yes'), '70.5')
    await userEvent.click(button('Save'))
    expect(await screen.findByText('Message of not_logged_in')).toBeVisible()

    server['GET /api/me'] = NOT_LOGGED_IN
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(OMAR)
    await userEvent.click(screen.getByRole('link', { name: 'Log in again' }))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), OMAR.email)
    await userEvent.click(button('Send mail'))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Code' }), '123456')
    await userEvent.click(button('Log in'))

    expect(await heading('What do you think will happen?')).toBeVisible()
    expect(field('Claim')).toHaveValue('It rains')
    expect(number('Yes')).toHaveValue(70.5)
  })

  describe('after a reload', () => {
    const typed = async () => {
      const { unmount } = await visit('/new')
      await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'Secret')
      unmount()
    }

    it('shows nothing of it if the session has ended, until the same user logs in', async () => {
      await typed()
      server['GET /api/me'] = NOT_LOGGED_IN
      const { unmount } = await visit('/new')
      expect(await screen.findByText('Log in again to see this page.')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('Your session has ended')
      expect(screen.queryByRole('textbox')).toBeNull()
      unmount()
      server['GET /api/me'] = ok(OMAR)
      await visit('/new')
      expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('Secret')
    })

    it('waits for the server, but shows it without a connection', async () => {
      await typed()
      const { answer, arrive } = delayed(OMAR)
      server['GET /api/me'] = answer
      const { unmount } = await visit('/new')
      expect(await heading('Loading…')).toBeVisible()
      await arrive()
      expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('Secret')
      unmount()
      server['GET /api/me'] = 'offline'
      await visit('/new')
      expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('Secret')
    })
  })

  it('is not left behind for the next user', async () => {
    server['POST /api/logout'] = { status: 204 }
    const { unmount } = await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'Secret')
    await goByMenu('Account')
    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }))
    expect(await heading('Betting is a tax on bullshit')).toBeVisible()
    unmount()
    logIn()
    await visit('/new')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('')
  })
})

describe('another user in the same browser', () => {
  const claim = () => screen.findByRole('textbox', { name: 'Claim' })

  it('does not get the draft of a tab that is restored', async () => {
    const { unmount } = await visit('/new')
    await userEvent.type(await claim(), 'Secret')
    unmount()
    remember(BAANI)
    server['GET /api/me'] = ok(BAANI)
    await visit('/new')
    expect(await claim()).toHaveValue('')
    expect(JSON.stringify(sessionStorage)).not.toContain('Secret')
  })

  it.each([
    ['at once', null],
    [
      'when the user comes back to the tab',
      () => document.dispatchEvent(new Event('visibilitychange')),
    ],
    ['when the browser brings the page back', () => window.dispatchEvent(new Event('pageshow'))],
  ])('empties a form that is open, %s', async (_, comeBack) => {
    await visit('/new')
    await userEvent.type(await claim(), 'Secret')
    inAnotherTab(BAANI, comeBack === null)
    if (comeBack) {
      expect(field('Claim')).toHaveValue('Secret')
      act(() => void comeBack())
    }
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This browser is logged in as baani now, no longer as omar.'
    )
    expect(field('Claim')).toHaveValue('')
    expect(JSON.stringify(sessionStorage)).not.toContain('Secret')

    await userEvent.click(button('OK'))
    expect(screen.queryByRole('alert')).toBeNull()
    saveNewClaims()
    await userEvent.type(field('Claim'), 'It rains')
    await userEvent.click(button('Save'))
    expect(await screen.findByText('Open prediction')).toBeVisible()
    expect(senders('POST /api/claims')).toEqual([BAANI.key])
  })

  it('does not get what was meant for the first one, even if the page has noticed nothing', async () => {
    server['POST /api/claims'] = refused(409, 'other_account')
    await visit('/new')
    await userEvent.type(await claim(), 'Secret')
    server['GET /api/me'] = ok(BAANI)
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('logged in as baani now')
    expect(field('Claim')).toHaveValue('')
    expect(senders('POST /api/claims')).toEqual([OMAR.key])
    expect(localStorage.getItem(STORED)).toContain('baani')
  })

  it('keeps what they type when an answer for the first one arrives late', async () => {
    const { answer, arrive } = delayed(FRESH)
    server['POST /api/claims'] = answer
    await visit('/new')
    await userEvent.type(await claim(), 'Secret')
    await userEvent.click(button('Save'))
    server['GET /api/me'] = ok(BAANI)
    inAnotherTab(BAANI)
    await userEvent.type(await claim(), 'My own')
    await arrive()
    expect(field('Claim')).toHaveValue('My own')
    expect(window.location.pathname).toBe('/new')
    expect(JSON.stringify(sessionStorage)).toContain('My own')
  })

  it('does not see the claim that is open', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await visit('/wagers/RAIN')
    expect(await heading('It rains')).toBeVisible()
    server['GET /api/claims/RAIN'] = refused(404, 'not_found')
    inAnotherTab(BAANI)
    expect(await heading('Page not found')).toBeVisible()
    expect(document.body).not.toHaveTextContent('It rains')
    await waitFor(() => expect(document.title).toBe('Page not found – HowSure Tools'))
    inAnotherTab(null)
    expect(await screen.findByText(/You are not logged in/)).toBeVisible()
  })

  it('does not read the claim in the title of the tab after a logout', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await visit('/wagers/RAIN')
    expect(await heading('It rains')).toBeVisible()
    inAnotherTab(null)
    await waitFor(() => expect(document.title).toBe('HowSure Tools'))
  })
})

describe('the form', () => {
  it('goes from the claim to the number with Enter, instead of saving 50%', async () => {
    saveNewClaims()
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'It rains{Enter}')
    expect(number('Yes')).toHaveFocus()
    expect(sent('POST /api/claims')).toEqual([])
    await userEvent.keyboard('70{Enter}')
    expect(await screen.findByText('Open prediction')).toBeVisible()
    expect(sent('POST /api/claims')).toMatchObject([{ probabilities: [7000, 3000] }])
  })

  it('leaves Enter alone while a word is being composed', async () => {
    await visit('/new')
    await userEvent.type(await screen.findByRole('textbox', { name: 'Claim' }), 'あめ')
    fireEvent.keyDown(field('Claim'), { key: 'Enter', isComposing: true })
    expect(field('Claim')).toHaveFocus()
  })

  it('starts in the first field, also when it is opened from another page', async () => {
    await visit('/')
    await goByMenu('New wager')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveFocus()
    expect(announced()).toContain('What do you think will happen?')
  })
})

describe('the lists', () => {
  const list = (kind: string) => `GET /api/claims?kind=${kind}`

  it('show predictions and wagers, open and finished', async () => {
    server[list('predictions')] = ok({ claims: [summaryOf(RAIN)] })
    server[list('wagers')] = ok({ claims: [] })
    await visit('/wagers')
    expect(await heading('Wagers and predictions')).toBeVisible()
    await openMenu()
    const nav = within(screen.getByRole('navigation', { name: 'Main' }))
    for (const link of nav.getAllByRole('link', { current: 'page' })) {
      expect(link).toHaveTextContent('Wagers and predictions')
    }
    await userEvent.keyboard('{Escape}')
    const link = await screen.findByRole('link', { name: /It rains/ })
    expect(link).toHaveTextContent('Yes 42.5%')
    expect(link).toHaveTextContent('Result expected on 31 Dec 2026')
    expect(link).toHaveAttribute('href', '/wagers/RAIN')

    await userEvent.click(button('Finished'))
    expect(await screen.findByText('Nothing matches this search.')).toBeVisible()
    expect(button('Finished')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(document.title).toBe('Wagers and predictions – HowSure Tools'))
  })

  it('can be asked for again after a failure', async () => {
    server[list('predictions')] = refused(500, 'internal')
    await visit('/wagers')
    expect(await screen.findByRole('alert')).toHaveTextContent('Message of internal')
    server[list('predictions')] = ok({ claims: [] })
    await userEvent.click(button('Try again'))
    expect(await screen.findByText(/^There is nothing yet/)).toBeVisible()
  })
})

describe('the page of a claim', () => {
  it('sends the user to its heading once it is there', async () => {
    server['GET /api/claims?kind=predictions'] = ok({ claims: [summaryOf(RAIN)] })
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await visit('/wagers')
    await userEvent.click(await screen.findByRole('link', { name: /It rains/ }))
    expect(await heading('It rains')).toHaveFocus()
    expect(announced()).toContain('It rains')

    server['GET /api/claims/RAIN'] = refused(500, 'internal')
    await goByMenu('Wagers and predictions')
    await userEvent.click(await screen.findByRole('link', { name: /It rains/ }))
    expect(await heading('This page could not be loaded')).toHaveFocus()
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await userEvent.click(button('Try again'))
    expect(await heading('It rains')).toHaveFocus()
  })

  it('leaves the focus where the user has moved it in the meantime', async () => {
    server['GET /api/claims?kind=predictions'] = ok({ claims: [summaryOf(RAIN)] })
    let arrive = () => {}
    const after = new Promise<void>(resolve => {
      arrive = resolve
    })
    server['GET /api/claims/RAIN'] = { status: 200, body: RAIN, after }
    await visit('/wagers')
    await userEvent.click(await screen.findByRole('link', { name: /It rains/ }))
    const [wagers] = screen.getAllByRole('link', { name: 'Wagers and predictions' })
    wagers.focus()
    arrive()
    expect(await heading('It rains')).toBeVisible()
    await waitFor(() => expect(announced()).toContain('It rains'))
    expect(wagers).toHaveFocus()
  })

  it('drops new numbers that were not saved once there are newer ones', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    const { unmount } = await visit('/wagers/RAIN?view=update')
    await enter(await screen.findByRole('spinbutton'), '10')
    unmount()
    const again = await visit('/wagers/RAIN?view=update')
    expect(await screen.findByRole('spinbutton')).toHaveValue(10)
    again.unmount()

    const newer = { ...RAIN.entries[1], id: 13, probabilities: [9000, 1000] }
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, entries: [...RAIN.entries, newer] })
    await visit('/wagers/RAIN?view=update')
    expect(await screen.findByRole('spinbutton')).toHaveValue(90)
  })

  it('drops an edit that was not saved once the claim is another one', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    const { unmount } = await visit('/wagers/RAIN?view=edit')
    await enter(await screen.findByRole('textbox', { name: 'Claim' }), 'It pours')
    unmount()
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, details: 'In Hamburg' })
    await visit('/wagers/RAIN?view=edit')
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It rains')
  })

  describe('an edit that was not saved', () => {
    const newer = { ...RAIN.entries[1], id: 13, probabilities: [9000, 1000], note: 'Storm' }

    it('stays when the user updates the numbers', async () => {
      server['GET /api/claims/RAIN'] = ok(FRESH)
      server['PATCH /api/claims/RAIN'] = ok(FRESH)
      const { unmount } = await visit('/wagers/RAIN?view=edit')
      await enter(await screen.findByRole('textbox', { name: /^Details/ }), 'In Hamburg')
      unmount()
      // One entry is replaced by another one, so the outcomes can still change
      server['GET /api/claims/RAIN'] = ok({ ...FRESH, entries: [newer] })
      await visit('/wagers/RAIN?view=edit')
      expect(await screen.findByRole('textbox', { name: /^Details/ })).toHaveValue('In Hamburg')
      await userEvent.click(button('Add Outcome'))
      expect(number('Yes')).toHaveValue(90)
      expect(field('Why? (optional)')).toHaveValue('Storm')
    })

    it('loses added outcomes when they cannot change any more', async () => {
      server['GET /api/claims/RAIN'] = ok(FRESH)
      const { unmount } = await visit('/wagers/RAIN?view=edit')
      await userEvent.click(await screen.findByRole('button', { name: 'Add Outcome' }))
      const labels = () => screen.getAllByPlaceholderText('Outcome label')
      await enter(labels()[0], 'Rain')
      await enter(labels()[2], 'Snow')
      unmount()
      server['GET /api/claims/RAIN'] = ok({ ...RAIN, entries: [...RAIN.entries, newer] })
      server['PATCH /api/claims/RAIN'] = ok(RAIN)
      await visit('/wagers/RAIN?view=edit')
      expect(await screen.findByText(/older numbers for them.*not add or remove any/)).toBeVisible()
      expect(labels().map(l => (l as HTMLInputElement).value)).toEqual(['Rain', 'No'])
      expect(screen.queryByRole('spinbutton')).toBeNull()
      await userEvent.click(button('Save'))
      await waitFor(() => expect(sent('PATCH /api/claims/RAIN')).toHaveLength(1))
      expect(sent('PATCH /api/claims/RAIN')[0]).not.toHaveProperty('entry')
    })
  })

  it('keeps the log open for coming back', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    const { unmount } = await visit('/wagers/RAIN')
    expect(await heading('It rains')).toBeVisible()
    await waitFor(() => expect(document.title).toBe('It rains – HowSure Tools'))
    expect(screen.getByRole('main')).toHaveTextContent('42.5% Yes')

    await userEvent.click(screen.getByRole('button', { name: 'Log' }))
    const entries = within(screen.getByRole('region', { name: 'Log' })).getAllByRole('listitem')
    expect(entries.map(e => /Yes [\d.]+%/.exec(e.textContent)![0])).toEqual([
      'Yes 42.5%',
      'Yes 70%',
    ])
    unmount()
    await visit(window.location.pathname + window.location.search + window.location.hash)
    expect(await screen.findByRole('button', { name: 'Log' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })

  it('takes new numbers, starting with the last ones', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await visit('/wagers/RAIN')
    await userEvent.click(await screen.findByRole('button', { name: 'Update my numbers' }))
    expect(await heading('Update my numbers')).toHaveFocus()
    expect(number('Yes')).toHaveValue(42.5)
    await enter(number('Yes'), '10')
    await userEvent.type(field('What has changed? (optional)'), 'Sun')

    server['POST /api/claims/RAIN/entries'] = refused(500, 'internal', 'Something went wrong.')
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong.')
    expect(number('Yes')).toHaveValue(10)

    const added = { ...RAIN.entries[1], id: 13, probabilities: [1000, 9000], note: 'Sun' }
    server['POST /api/claims/RAIN/entries'] = ok({ ...RAIN, entries: [...RAIN.entries, added] })
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toHaveFocus()
    expect(screen.getByText('Saved.')).toBeVisible()
    expect(screen.getByRole('main')).toHaveTextContent('10% Yes')
    expect(sent('POST /api/claims/RAIN/entries')).toEqual([
      { key: expect.any(String), version: 1, probabilities: [1000, 9000], note: 'Sun' },
      { key: expect.any(String), version: 1, probabilities: [1000, 9000], note: 'Sun' },
    ])
  })

  it('forgets what was typed once it is saved', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    server['POST /api/claims/RAIN/entries'] = ok(RAIN)
    await visit('/wagers/RAIN?view=update')
    await userEvent.type(await screen.findByRole('textbox', { name: /What has changed/ }), 'Sun')
    await userEvent.click(button('Save'))
    expect(await screen.findByText('Saved.')).toBeVisible()
    await userEvent.click(button('Update my numbers'))
    expect(field(/What has changed/)).toHaveValue('')
  })

  it('deletes an entry after a question', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    server['DELETE /api/claims/RAIN/entries/12'] = ok(FRESH)
    await visit('/wagers/RAIN?view=log')
    await userEvent.click((await screen.findAllByRole('button', { name: /^Delete the entry/ }))[0])
    const dialog = await screen.findByRole('dialog', { name: 'Delete this entry?' })
    expect(dialog).toHaveTextContent('Yes 42.5%')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    expect(await screen.findByText('The entry is deleted.')).toBeVisible()
    expect(screen.queryByRole('button', { name: /^Delete the entry/ })).toBeNull()
  })

  it('edits text and labels, but not the set of outcomes once there are older numbers', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    server['PATCH /api/claims/RAIN'] = ok({ ...RAIN, text: 'It pours' })
    await visit('/wagers/RAIN?view=details')
    await choose('Edit')
    expect(screen.queryByRole('button', { name: 'Add Outcome' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Remove No' })).toBeNull()
    await enter(field('Claim'), 'It pours')
    await enter(screen.getAllByPlaceholderText('Outcome label')[0], 'Of course')
    await userEvent.clear(screen.getByLabelText('When do you expect the result? (optional)'))
    await userEvent.click(button('Save'))
    expect(await heading('It pours')).toBeVisible()
    expect(sent('PATCH /api/claims/RAIN')).toEqual([
      {
        key: expect.any(String),
        version: 1,
        text: 'It pours',
        details: 'In Berlin',
        expectedOn: null,
        outcomes: [
          { id: 1, label: 'Of course' },
          { id: 2, label: 'No' },
        ],
      },
    ])
  })

  it.each([
    ['Anybody with the public link sees', { link: { token: 'T', notes: false, createdAt: 1 } }],
    ['Choir sees', { logGroups: [{ id: 'G', name: 'Choir', members: 2, member: true, since: 1 }] }],
  ])('reminds of who reads the text while it is edited: %s', async (who, seen) => {
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, ...seen })
    await visit('/wagers/RAIN?view=edit')
    expect(await screen.findByText(`${who} the text and the details too.`)).toBeVisible()
  })

  it('says nothing of that if nobody else sees it', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    await visit('/wagers/RAIN?view=edit')
    await screen.findByRole('textbox', { name: 'Claim' })
    expect(screen.queryByText(/the text and the details too/)).toBeNull()
  })

  it('leaves the spaces around the text, which decides who gets a rest, unless the text changes', async () => {
    server['GET /api/claims/RAIN'] = ok({ ...RAIN, text: 'It rains ' })
    server['PATCH /api/claims/RAIN'] = ok(RAIN)
    const edit = async (name: string, text: string) => {
      await visit('/wagers/RAIN?view=edit')
      await enter(await screen.findByRole('textbox', { name }), text)
      await userEvent.click(button('Save'))
      await heading('It rains')
      cleanup()
    }
    await edit('Details (optional)', 'In Hamburg')
    await edit('Claim', ' It pours ')
    expect(sent('PATCH /api/claims/RAIN')).toMatchObject([
      { text: 'It rains ', details: 'In Hamburg' },
      { text: 'It pours' },
    ])
  })

  it('asks for new numbers when outcomes are added or removed', async () => {
    server['GET /api/claims/RAIN'] = ok(FRESH)
    server['PATCH /api/claims/RAIN'] = ok(FRESH)
    await visit('/wagers/RAIN?view=edit')
    await userEvent.click(await screen.findByRole('button', { name: 'Remove No' }))
    // Not possible with two outcomes: first a third one
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('slider')).toBeNull()
    await userEvent.click(button('Add Outcome'))
    await enter(screen.getAllByPlaceholderText('Outcome label')[2], 'Maybe')
    await userEvent.click(button('Remove No'))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    await enter(number('Yes'), '60')
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('PATCH /api/claims/RAIN')).toHaveLength(1))
    expect(sent('PATCH /api/claims/RAIN')[0]).toMatchObject({
      outcomes: [{ id: 1, label: 'Yes' }, { label: 'Maybe' }],
      entry: { probabilities: [6000, 4000], note: 'Clouds' },
    })
  })

  describe('result', () => {
    const YES = {
      outcome: 1,
      knownOn: '2026-11-15',
      knownAt: 1_794_700_000,
      setAt: 1,
      madeAt: null,
    }
    const TOO_LATE = 'Does not count: the result was known already.'
    const FINISHED: Claim = {
      ...RAIN,
      result: YES,
      score: 0.1834,
      may: { ...RAIN.may, addEntry: false },
    }

    beforeEach(() => {
      vi.stubEnv('TZ', 'Europe/Berlin')
      vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2026-11-15T08:00:00+01:00') })
      return () => {
        vi.useRealTimers()
        vi.unstubAllEnvs()
      }
    })

    it('takes one click if it happened today', async () => {
      server['GET /api/claims/RAIN'] = ok(RAIN)
      server['PUT /api/claims/RAIN/result'] = ok(FINISHED)
      await visit('/wagers/RAIN')
      await userEvent.click(await screen.findByRole('button', { name: 'Resolve' }))
      expect(screen.getByRole('heading', { name: 'What happened?' })).toHaveFocus()
      expect(screen.getByText(/Known since today/)).toBeVisible()
      await userEvent.click(button('Yes'))

      expect(await screen.findByText('The result is saved.')).toBeVisible()
      expect(sent('PUT /api/claims/RAIN/result')).toEqual([
        { key: expect.any(String), version: 1, outcome: 1, knownOn: '2026-11-15' },
      ])
      expect(await heading('It rains')).toHaveFocus()
      expect(screen.getByText('Finished prediction: Yes')).toBeVisible()
      const card = within(screen.getByRole('region', { name: 'Result' }))
      expect(card.getByText('Known since 15 Nov 2026')).toBeVisible()
      expect(card.getByText(/^Your score/)).toHaveTextContent(
        'Your score: 0.18. Better than a blind guess, which gets 0.50.'
      )
      expect(screen.queryByRole('button', { name: 'Update my numbers' })).toBeNull()
    })

    it.each([
      ['on a later day', 30 * 86_400, null, 'Known since 15 Nov 2026, entered 15 Dec 2026'],
      ['at once', 2, null, 'Known since 15 Nov 2026'],
      ['late, and says so elsewhere', 30 * 86_400, YES.knownAt, 'Known since 15 Nov 2026'],
    ])('says when it was entered: %s', async (_, wait, madeAt, text) => {
      const result = { ...YES, setAt: YES.knownAt + wait, madeAt }
      server['GET /api/claims/RAIN'] = ok({ ...FINISHED, result })
      await visit('/wagers/RAIN')
      expect(await screen.findByText(/^Known since/)).toHaveTextContent(new RegExp(`^${text}$`))
    })

    it('can be from an earlier day, and invalid', async () => {
      server['GET /api/claims/RAIN'] = ok(RAIN)
      server['PUT /api/claims/RAIN/result'] = refused(400, 'invalid_input', 'Not this day.')
      await visit('/wagers/RAIN')
      await userEvent.click(await screen.findByRole('button', { name: 'Resolve' }))
      await userEvent.click(button('Another day'))
      fireEvent.change(screen.getByLabelText('Known since'), { target: { value: '2026-10-25' } })
      await userEvent.click(button('No valid result'))
      expect(await screen.findByRole('alert')).toHaveTextContent('Not this day.')

      server['PUT /api/claims/RAIN/result'] = ok({
        ...FINISHED,
        result: { ...YES, outcome: null },
        score: null,
      })
      await userEvent.click(button('No valid result'))
      expect(await screen.findByText('Finished prediction: no valid result')).toBeVisible()
      expect(screen.getByText('Without a valid result there is no score.')).toBeVisible()
      expect(sent('PUT /api/claims/RAIN/result')[1]).toEqual({
        key: expect.any(String),
        version: 1,
        outcome: null,
        knownOn: '2026-10-25',
        knownAt: Date.parse('2026-10-26T00:00:00+01:00') / 1000,
      })
    })

    it('can be changed and removed, and marks the numbers that came too late', async () => {
      const early = { ...FINISHED, result: { ...YES, knownAt: 1_790_050_000 } }
      server['GET /api/claims/RAIN'] = ok(early)
      server['DELETE /api/claims/RAIN/result'] = ok(RAIN)
      await visit('/wagers/RAIN?view=log')
      const log = await screen.findByRole('region', { name: 'Log' })
      const late = within(log).getByText(TOO_LATE)
      expect(late.closest('li')).toHaveTextContent('Yes 42.5%')
      await userEvent.click(button('More'))
      await userEvent.click(button('Change result'))
      expect(screen.getByLabelText('Known since')).toHaveValue('2026-11-15')
      await userEvent.click(button('Cancel'))
      await userEvent.click(button('More'))
      await userEvent.click(button('Change result'))
      await userEvent.click(button('Remove the result'))
      expect(await screen.findByText('Open prediction')).toBeVisible()
      expect(button('Update my numbers')).toBeVisible()
    })

    it('says also above the log that the last number came too late', async () => {
      server['GET /api/claims/RAIN'] = ok({
        ...FINISHED,
        result: { ...YES, knownAt: 1_790_050_000 },
      })
      await visit('/wagers/RAIN')
      const now = await screen.findByRole('main')
      expect(within(now).getByText(TOO_LATE)).toBeVisible()
    })

    it('leaves the numbers and the outcomes as they are', async () => {
      server['GET /api/claims/RAIN'] = ok(FINISHED)
      await visit('/wagers/RAIN?view=update')
      expect(await screen.findByText('Finished prediction: Yes')).toBeVisible()
      expect(screen.queryByRole('heading', { name: 'Update my numbers' })).toBeNull()
      expect(window.location.search + window.location.hash).toBe('') // it would open on its own once the result is gone

      await userEvent.click(screen.getByRole('button', { name: 'Details' }))
      await choose('Edit')
      expect(screen.getByText(/There is a result.*not add or remove any/)).toBeVisible()
    })

    it('warns that the score changes if a number is deleted', async () => {
      const late = { ...FINISHED, result: { ...YES, knownAt: 1_790_050_000 } }
      server['GET /api/claims/RAIN'] = ok(late)
      await visit('/wagers/RAIN?view=log')
      const buttons = await screen.findAllByRole('button', { name: /^Delete the entry/ })
      await userEvent.click(buttons[0]) // the one that does not count
      expect(screen.getByRole('dialog')).not.toHaveTextContent('score')
      await userEvent.click(button('Cancel'))
      await userEvent.click(buttons[1])
      expect(screen.getByRole('dialog')).toHaveTextContent('Your score changes with it.')
    })

    it('shows in the list', async () => {
      server['GET /api/claims?kind=predictions'] = ok({
        claims: [summaryOf(FINISHED)],
      })
      await visit('/wagers#is:finished')
      expect(await screen.findByRole('link', { name: /It rains/ })).toHaveTextContent('Result: Yes')
    })
  })

  it('goes to the list after the claim is deleted', async () => {
    server['GET /api/claims/RAIN'] = ok(RAIN)
    // The first answer is lost, so the second one says that there is no such claim
    server['DELETE /api/claims/RAIN'] = refused(404, 'not_found')
    loseAnswerTo('DELETE /api/claims/RAIN')
    server['GET /api/claims?kind=predictions'] = ok({ claims: [] })
    await visit('/wagers/RAIN?view=details')
    const remove = async () => {
      await choose('Delete prediction')
      const dialog = await screen.findByRole('dialog', { name: 'Delete this prediction?' })
      await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
    }
    await remove()
    expect(await screen.findByText(/cannot be reached/)).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await remove()
    expect(await heading('Wagers and predictions')).toHaveFocus()
  })

  it('says the same for an unknown claim as for one of somebody else', async () => {
    server['GET /api/claims/OTHER'] = refused(404, 'not_found')
    await visit('/wagers/OTHER')
    expect(await heading('Page not found')).toBeVisible()
    expect(
      screen.getByText(/This page does not exist, or it is not shared with you\./)
    ).toBeVisible()
  })

  it('asks a stranger to log in, and tells nothing about the claim', async () => {
    localStorage.clear()
    await visit('/wagers/RAIN')
    expect(await screen.findByText(/You are not logged in\./)).toBeVisible()
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('the statistics', () => {
  const STATS = 'GET /api/me/stats'
  let count = 0
  const finished = (change: object) => ({
    id: `C${++count}`,
    text: `Claim ${count}`,
    outcome: 0,
    knownOn: '2026-12-01',
    knownAt: 200,
    stakes: null,
    payout: null,
    proposals: [],
    score: 0.18,
    duels: [],
    numbers: [{ from: 100, probabilities: [7000, 3000] }],
    ...change,
  })
  const tile = (name: string) => screen.getByText(name).closest('div')
  const pick = (name: string) => userEvent.click(screen.getByRole('button', { name }))
  const amount = () => screen.getByText(/^(\d+ of )?\d+ results?/)

  beforeEach(() => {
    count = 0
    vi.setSystemTime(new Date(2026, 11, 24, 12))
  })

  it('say what will be there', async () => {
    server[STATS] = ok({ claims: [] })
    await visit('/')
    await goByMenu('My statistics')
    expect(await screen.findByText(/^Nothing is finished yet/)).toBeVisible()
    expect(await heading('My statistics')).toHaveFocus()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('show numbers and charts, and the same as tables', async () => {
    const claims = Array.from({ length: 12 }, (_, i) =>
      finished(i < 9 ? {} : { outcome: 1, score: 0.98 })
    )
    server[STATS] = ok({ claims })
    await visit('/stats')
    expect(await screen.findByText('12 results')).toBeVisible()
    expect(tile('Average score')).toHaveTextContent(
      '0.38Better than a blind guess, which gets 0.50.'
    )
    expect(tile('Lead over a blind guess')).toHaveTextContent('+24%')
    expect(tile('Your favorite happened')).toHaveTextContent(
      '75%9 of 12 times. You gave it 70% on average. That fits well.'
    )
    expect(tile('Changing your mind')).toHaveTextContent('–')
    expect(screen.getByRole('img', { name: /^The scores, one result after/ })).toBeVisible()
    expect(screen.getByRole('img', { name: /^What was said against what happened/ })).toBeVisible()
    const rows = within(
      screen.getByRole('table', { name: 'What was said against what happened' })
    ).getAllByRole('row')
    expect([...rows[1].children].map(cell => cell.textContent)).toEqual([
      '70–80%',
      '70%',
      '75%',
      '12',
    ])

    expect(screen.getByRole('link', { name: 'See these in the table' })).toHaveAttribute(
      'href',
      '/wagers#is:finished+is:mine'
    )
  })

  it('can be filtered by kind and time, also with keys, and remember it', async () => {
    turnOnShortcuts()
    server[STATS] = ok({
      claims: [
        finished({ knownOn: '2025-06-01' }),
        finished({ knownOn: '2026-02-01', stakes: 'eur', payout: 500 }),
        finished({ stakes: 'eur', payout: -150, score: null }),
      ],
    })
    await visit('/stats')
    expect(await screen.findByText(/^3 results\. With fewer than 10/)).toBeVisible()
    const money = () => screen.getByRole('table', { name: /^Wins, losses/ })
    expect(money()).toHaveTextContent('+3.50 €11')
    await pick('Last 12 months')
    expect(amount()).toHaveTextContent('2 of 3 results')
    await userEvent.keyboard('p')
    expect(amount()).toHaveTextContent('0 of 3 results')
    await pick('Show everything')
    await pick('Wagers')
    await pick('Last 3 months')
    expect(amount()).toHaveTextContent('1 of 3 results')
    expect(screen.getByText(/^There is no score/)).toBeVisible()
    expect(money()).toHaveTextContent('−1.50 €01')
    cleanup()
    await visit(window.location.pathname + window.location.search + window.location.hash)
    expect(await screen.findByText(/^1 of 3 results\./)).toBeVisible()
    expect(screen.getByRole('button', { name: 'Wagers', pressed: true })).toBeVisible()
  })

  it('can be searched like the table, for a person too', async () => {
    const bob = { name: 'Bob', username: 'bob', lead: 0.1 }
    server[STATS] = ok({
      claims: [finished({ stakes: 'eur', payout: 100, duels: [bob] }), finished({ text: 'Snow' })],
    })
    await visit('/stats')
    await screen.findByText(/^2 results/)
    const search = screen.getByRole('searchbox', { name: 'Search' })
    await userEvent.type(search, 'with:bob')
    expect(amount()).toHaveTextContent('1 of 2 results')
    await userEvent.clear(search)
    await userEvent.type(search, 'snow')
    expect(amount()).toHaveTextContent('1 of 2 results')
    expect(window.location.hash).toBe('#snow')
    expect(screen.queryByRole('group', { name: 'State' })).toBeNull()
  })

  describe('of somebody else', () => {
    const bet = (name: string, yes: number, brier: number, payout: number, username = null) => ({
      ...{ kind: name === 'omar' ? 'you' : username ? 'account' : 'guest', name, username },
      ...{ probabilities: [yes, 10000 - yes], brier, payout },
    })
    const bob = 'bob' as unknown as null
    /** In a group, without the user */
    const theirs = (id: string, ...bets: object[]) => ({
      ...{ id, text: id, expectedOn: null, sharedAt: 9, logs: [] },
      outcomes: OUTCOMES,
      result: { outcome: 1, knownOn: '2026-07-01', knownAt: 50, setAt: 50, madeAt: null },
      wager: { people: [], ...{ waiting: false, disputed: false, stakes: 'eur' }, bets },
    })
    const OUTCOMES = ['Yes', 'No'].map((label, i) => ({ id: i + 1, label }))

    beforeEach(() => {
      server[STATS] = ok({ claims: [finished({})] })
      server['GET /api/shared'] = ok({
        groups: [
          {
            ...{ id: 'G', name: 'Choir' },
            shared: [
              theirs('Sun', bet('Bob', 9000, 0.02, 300, bob), bet('Nora', 4000, 0.72, -300)),
              theirs('Fog', bet('Bob', 2000, 1.28, -100, bob), bet('Nora', 5000, 0.5, 100)),
            ],
          },
          { ...{ id: 'E', name: 'Empty' }, shared: [] },
        ],
      })
    })

    it('are a choice away, and count what they said in wagers', async () => {
      await visit('/stats')
      const whose = await screen.findByRole('button', { name: /^Statistics of( |$)/ })
      await pickOption(whose, 'Bob')
      expect(await heading('Statistics of Bob')).toBeVisible()
      expect(screen.getByText(/^2 results/)).toBeVisible()
      expect(tile('Average score')).toHaveTextContent('0.65')
      expect(screen.getByText(/^On average Bob is 85% sure, and right 50%/)).toBeVisible()
      expect(screen.queryByText('Changing your mind')).toBeNull()
      expect(screen.getByRole('row', { name: /Nora ?guest 2 1 1$/ })).toBeVisible()
      expect(screen.getByRole('table', { name: /^Wins, losses/ })).toHaveTextContent('+2.00 €11')
      // Exactly these are in the table
      expect(screen.getByRole('link', { name: 'Table' })).toHaveAttribute(
        'href',
        '/wagers#is:finished+of:bob+show:bob'
      )
      // The menu has those of the user
      await goByMenu('My statistics')
      expect(await heading('My statistics')).toBeVisible()
    })

    it('can ask who else reads them', async () => {
      await visit('/wagers#all')
      await userEvent.click(await screen.findByRole('button', { name: 'More filters' }))
      const seenBy = await screen.findByRole('button', { name: /^Seen by( |$)/ })
      await pickOption(seenBy, 'any group')
      expect(window.location.hash).toBe('#is:in-group')
      await pickOption(seenBy, 'the public link')
      expect(window.location.hash).toBe('#is:public')
      await pickOption(seenBy, 'Choir')
      expect(window.location.hash).toBe('#group:Choir')
    })

    it('are offered where the user has no results', async () => {
      await visit('/stats#group:Choir')
      expect(await screen.findByText(/^You have no results here/)).toBeVisible()
      await pick('Nora (guest)')
      expect(await heading('Statistics of Nora')).toBeVisible()
      expect(amount()).toHaveTextContent('2 results')
      await pickOption(dropdown('Seen by'), 'Empty')
      expect(screen.getByText('Nothing matches this search.')).toBeVisible()
    })
  })

  it('say when the numbers are too different for a chart', async () => {
    server[STATS] = ok({ claims: [finished({})] })
    await visit('/stats')
    expect(await screen.findByText(/spread out too much/)).toBeVisible()
    expect(screen.queryByRole('img')).toBeNull()
  })
})
