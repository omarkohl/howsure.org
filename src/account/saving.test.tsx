import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { freshWager } from '../storage/freshWager'
import { encodeWagerToHash } from '../storage/urlHash'
import type { paths } from './api-types'
import type { Claim, ClaimSummary } from './claims'
import { daysFromNow } from './days'
import {
  delayed,
  heading,
  inAnotherTab,
  logIn,
  NOT_LOGGED_IN,
  ok,
  OMAR,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
  BAANI,
  remember,
  type Answer,
  UNCHANGED,
  goByMenu,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

const hashOf = (params: Record<string, string> = {}) =>
  `#${new URLSearchParams({
    v: '2',
    c: 'It rains',
    s: 'eur',
    pn: 'Artem,Baani',
    pb: '10,10',
    ol: 'Yes,No',
    pp: '70,30,40,60',
    ...params,
  }).toString()}`

/** What the server answers after saving. The page of a claim has its own tests. */
const SAVED: Claim = {
  ...NOT_SHARED,
  id: 'RAIN',
  text: 'It rains',
  details: '',
  expectedOn: null,
  createdAt: 1_790_000_000,
  ...UNCHANGED,
  stakes: 'eur',
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [
    { id: 5, kind: 'guest', name: 'Artem', username: null, leftAt: null },
    { id: 6, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
  ],
  entries: [5, 6].map(participant => ({
    id: participant,
    participant,
    round: 1,
    createdAt: 1_790_000_000,
    probabilities: [7000, 3000],
    note: '',
    madeAt: null,
    mayDelete: false,
  })),
  rounds: [
    {
      number: 1,
      createdAt: 1_790_000_000,
      revealedAt: 1_790_000_000,
      counts: true,
      cancelledAt: null,
      mayCancel: false,
      participants: [5, 6].map(participant => ({
        participant,
        maxBet: 1000,
        brier: null,
        payout: null,
      })),
    },
  ],
  result: null,
  waiting: null,
  score: null,
  settlements: [],
  proposals: [],
  may: {
    ...NO_ROUND_WAITS,
    addEntry: true,
    addRound: false,
    edit: true,
    changeOutcomes: false,
    setResult: true,
    delete: true,
  },
}

type NewWager = paths['/wagers']['post']['requestBody']['content']['application/json']

/** Saves wagers like the server: one key makes only one claim. */
function saveWagers() {
  const saved: Record<string, Claim> = {}
  server['POST /api/wagers'] = body => {
    const { key, participants, madeAt = null, ...wager } = body as NewWager
    saved[key!] ??= {
      ...SAVED,
      text: wager.text,
      details: wager.details!,
      stakes: wager.stakes,
      outcomes: wager.outcomes.map((label, i) => ({ id: i + 1, label })),
      participants: [
        // Whoever only writes it down is in it too, without a bet
        ...(participants.every(p => p.name !== null)
          ? [{ id: 4, kind: 'you' as const, name: 'omar', username: 'omar', leftAt: null }]
          : []),
        ...participants.map((p, i) => ({
          id: i + 5,
          kind: p.name === null ? ('you' as const) : ('guest' as const),
          name: p.name ?? 'omar',
          username: p.name === null ? 'omar' : null,
          leftAt: null,
        })),
      ],
      entries: participants.map((p, i) => ({
        ...SAVED.entries[0],
        id: i + 5,
        participant: i + 5,
        probabilities: p.probabilities,
        madeAt,
      })),
      rounds: [
        {
          ...SAVED.rounds[0],
          participants: participants.map((p, i) => ({
            ...SAVED.rounds[0].participants[0],
            participant: i + 5,
            maxBet: p.maxBet,
          })),
        },
      ],
    }
    server['GET /api/claims/RAIN'] = ok(saved[key!])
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

const button = (name: string) => screen.getByRole('button', { name })
const save = () => screen.getAllByRole('link', { name: 'Save to my account' })[0]
const logInLink = () => screen.getAllByRole('link', { name: 'Log in to save it' })[0]
const person = (name: RegExp) => screen.getByRole('radio', { name })

beforeEach(() => {
  const stop = startFakeServer()
  saveWagers()
  return stop
})

describe('the calculator with an account', () => {
  beforeEach(logIn)

  it('is not where one ends up without a wager', async () => {
    await visit('/wager')
    expect(await heading('What do you think will happen?')).toBeVisible()
    expect(window.location.pathname).toBe('/new')
  })

  it('opens from the footer, also when it is reset', async () => {
    await visit('/')
    await goByMenu('Calculator without an account')
    expect(await heading('Wager Calculator')).toBeVisible()
    expect(screen.getAllByText('Not saved, only in this link')[0]).toBeVisible()
    await userEvent.click(button('Reset form'))
    await userEvent.click(await screen.findByRole('button', { name: 'Reset' }))
    fireEvent.popState(window)
    expect(await heading('Wager Calculator')).toBeVisible()
  })

  it('saves the wager of a link once the user has said who they are', async () => {
    await visit(
      `/wager${hashOf({ pn: 'Artem,Baani,Chau', pb: '10,7.5,3', ol: 'Sun,Rain,Snow', pp: ',,,50,,,20,30,50' })}`
    )
    await userEvent.click(save())
    expect(await heading('Save to my account')).toHaveFocus()
    const people = screen.getAllByRole('radio')
    expect(people.map(p => (p as HTMLInputElement).checked)).toEqual([false, false, false, false])
    expect(people.map(p => p.closest('label')!.textContent)).toEqual([
      'ArtemSun 33.34% · Rain 33.33% · Snow 33.33% · up to 10.00 €',
      'BaaniSun 50% · Rain 25% · Snow 25% · up to 7.50 €',
      'ChauSun 20% · Rain 30% · Snow 50% · up to 3.00 €',
      'None of themI only write down a wager of others. It does not count in my statistics.',
    ])
    expect(screen.getByRole('region', { name: 'Rounding' })).toHaveTextContent(
      'Your account keeps two decimals. This is rounded for Artem, as you see above. It changes no payout.'
    )

    await userEvent.click(button('Save'))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose which one you are.')
    expect(sent('POST /api/wagers')).toEqual([])
    await userEvent.click(person(/^Baani/))
    expect(screen.queryByRole('alert')).toBeNull()
    await userEvent.click(button('Save'))

    expect(await heading('It rains')).toBeVisible()
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      '/wagers/RAIN'
    )
    expect(sent('POST /api/wagers')).toMatchObject([
      { participants: [{ name: 'Artem' }, { name: null, maxBet: 750 }, { name: 'Chau' }] },
    ])
  })

  it('does not speak of a score for a wager of others', async () => {
    await visit(`/save${hashOf({ pn: 'Artem,Baani', r: '1' })}`)
    await userEvent.click(person(/^None of them/))
    expect(screen.getByRole('region', { name: 'Result' })).not.toHaveTextContent(/score/)
  })

  it('saves a wager of others with guests only', async () => {
    await visit(`/save${hashOf()}`)
    await userEvent.click(person(/^None of them/))
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toBeVisible()
    expect(sent('POST /api/wagers')).toMatchObject([
      { participants: [{ name: 'Artem' }, { name: 'Baani' }] },
    ])
  })

  it('says that a payout changes', async () => {
    await visit(`/save${hashOf({ pp: '33.335,66.665,0,100', pb: '1000,1000', r: '0' })}`)
    expect(await screen.findByRole('region', { name: 'Rounding' })).toHaveTextContent(
      /rounded for Artem.* It changes payouts by up to 0\.\d\d €\.$/
    )
    expect(screen.getByText(/^The result/)).toHaveTextContent(
      'The result Yes is saved too. It counts for the wager'
    )
  })

  it('asks from which days an old wager and its result are', async () => {
    const [made, known] = [daysFromNow(-180), daysFromNow(-20)]
    await visit(`/save${hashOf({ r: '0' })}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
    await userEvent.click(button('Another day'))
    fireEvent.change(screen.getByLabelText('Known since'), { target: { value: known } })
    // The wager is still from today, so the result was known before
    const result = () => screen.getByRole('region', { name: 'Result' })
    expect(result()).toHaveTextContent('not for your own score')

    fireEvent.change(screen.getByLabelText('Day of the wager'), { target: { value: '' } })
    await userEvent.click(button('Save'))
    expect(screen.getByRole('alert')).toHaveTextContent('Say from which day it is.')
    expect(sent('POST /api/wagers')).toEqual([])

    fireEvent.change(screen.getByLabelText('Day of the wager'), { target: { value: made } })
    expect(result()).toHaveTextContent('and for your own score')
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/wagers')).toHaveLength(1))
    expect(sent('POST /api/wagers')).toMatchObject([
      { madeAt: Date.parse(`${made}T12:00Z`) / 1000, result: { outcome: 0, knownOn: known } },
    ])
  })

  it('names what is wrong, and leads back to where it can be changed', async () => {
    await visit(`/wager${hashOf({ c: '', pb: ',10', pp: '70,20,40,60' })}`)
    await userEvent.click(save())
    const problems = within(await screen.findByRole('alert'))
    expect(problems.getAllByRole('listitem').map(li => li.textContent)).toEqual([
      'The claim is empty.',
      'Artem needs a max bet of at least 0.01.',
      'The predictions of Artem add up to 90%, not to 100%.',
    ])
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
    await userEvent.click(screen.getByRole('link', { name: 'Change it in the calculator' }))
    expect(await screen.findByRole('spinbutton', { name: 'Max bet for Baani' })).toHaveValue(10)
  })

  it('does not save guests that nobody can tell apart', async () => {
    await visit(`/save${hashOf({ pn: 'Bo,Bo,Cy', pb: '1,1,1', pp: '50,50,50,50,50,50' })}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Cy/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Two guests are called Bo.')
    await userEvent.click(button('Save'))
    expect(sent('POST /api/wagers')).toEqual([])
    await userEvent.click(screen.getAllByRole('radio', { name: /^Bo/ })[1])
    await userEvent.click(button('Save'))
    await waitFor(() => expect(sent('POST /api/wagers')).toHaveLength(1))
  })

  describe('with guests from before', () => {
    const wagerWith = (name: string, text: string, updatedAt: number): ClaimSummary => ({
      id: text,
      text,
      expectedOn: null,
      outcomes: SAVED.outcomes,
      others: [name],
      usernames: [null],
      invited: [],
      probabilities: [7000, 3000],
      updatedAt,
      result: null,
      stakes: 'eur',
      payout: null,
      score: null,
      waiting: false,
      bets: [],
      hasBet: true,
      shared: false,
      left: false,
      seenBy: null,
      proposals: [],
    })
    const who = (name: string) => screen.findByRole('combobox', { name: `Who is ${name}?` })
    const names = () =>
      (sent('POST /api/wagers') as NewWager[]).map(w => w.participants.map(p => p.name))

    beforeEach(() => {
      server['GET /api/claims?kind=wagers'] = ok({
        claims: [wagerWith('Artem', 'It snowed', 1), wagerWith('Ben', 'It hailed', 2)],
      })
    })

    const open = async (names = 'artem,Baani') => {
      const view = await visit(`/save${hashOf({ pn: names })}`)
      await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
      return view
    }

    it('proposes the one with the same name, and says who that is', async () => {
      await open()
      expect(await who('artem')).toHaveDisplayValue('Artem')
      expect(await who('artem')).toHaveAccessibleDescription('Your last wager with them: It snowed')
      await userEvent.click(button('Save'))
      expect(await heading('It rains')).toBeVisible()
      expect(names()).toEqual([['Artem', null]])
    })

    it('takes another one, also after a reload', async () => {
      const { unmount } = await open()
      await userEvent.selectOptions(await who('artem'), 'Ben')
      unmount()
      await visit(`/save${hashOf({ pn: 'artem,Baani' })}`)
      expect(await who('artem')).toHaveDisplayValue('Ben')
      await userEvent.click(button('Save'))
      expect(await heading('It rains')).toBeVisible()
      expect(names()).toEqual([['Ben', null]])
    })

    it('makes a new one, whose name nobody else has', async () => {
      await open()
      await userEvent.selectOptions(await who('artem'), 'A new guest')
      const field = screen.getByRole('textbox', { name: 'Name of the new guest' })
      expect(field).toHaveValue('artem 2')
      await userEvent.clear(field)
      await userEvent.type(field, 'BEN')
      expect(screen.getByRole('alert')).toHaveTextContent('You have a guest called Ben already.')
      await userEvent.click(button('Save'))
      expect(names()).toEqual([])
      await userEvent.type(field, ' from work')
      await userEvent.click(button('Save'))
      expect(await heading('It rains')).toBeVisible()
      expect(names()).toEqual([['BEN from work', null]])
    })

    it('does not take the same one for two people', async () => {
      await visit(`/save${hashOf({ pn: 'Artem,Cy,Baani', pb: '1,1,1', pp: '50,50,50,50,50,50' })}`)
      await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
      expect(await who('Cy')).toHaveDisplayValue('A new guest')
      await userEvent.selectOptions(await who('Cy'), 'Artem')
      expect(screen.getByRole('alert')).toHaveTextContent('Two guests are called Artem.')
    })

    it('does not save before it knows them', async () => {
      server['GET /api/claims?kind=wagers'] = refused(500, 'internal', 'Something broke.')
      await open()
      expect(await screen.findByRole('alert')).toHaveTextContent('Something broke.')
      await userEvent.click(button('Save'))
      expect(names()).toEqual([])
      server['GET /api/claims?kind=wagers'] = ok({ claims: [wagerWith('Artem', 'It snowed', 1)] })
      await userEvent.click(button('Try again'))
      expect(await who('artem')).toHaveDisplayValue('Artem')
    })
  })

  it('shows what the server says, and keeps the choice', async () => {
    server['POST /api/wagers'] = refused(400, 'invalid_input', 'Not like this.')
    const { unmount } = await visit(`/save${hashOf()}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Not like this.')
    unmount()
    await visit(`/save${hashOf()}`)
    expect(await screen.findByRole('radio', { name: /^Baani/ })).toBeChecked()
  })

  it('says so if a first try was saved with somebody else, although its answer was lost', async () => {
    loseAnswerTo('POST /api/wagers')
    await visit(`/save${hashOf()}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)
    await userEvent.click(person(/^Artem/))
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Your first try was saved/)).toHaveTextContent(
      'Your first try was saved, without your last changes. Open it, or save again to have both.'
    )
    await userEvent.click(person(/^Baani/))
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toBeVisible()
    const keys = sent('POST /api/wagers').map(body => (body as { key: string }).key)
    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it.each([
    ['saves it', SAVED],
    ['has saved something else before', { ...SAVED, text: 'It hails' }],
  ])('leaves another wager alone if the server %s late', async (_, claim) => {
    const { answer, arrive } = delayed(claim)
    server['POST /api/wagers'] = answer
    await visit(`/save${hashOf()}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
    await userEvent.click(button('Save'))
    const other = `/save${hashOf({ c: 'It snows' })}`
    act(() => {
      window.history.pushState(null, '', other)
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await screen.findByText('It snows')
    await userEvent.click(person(/^Artem/))
    await arrive()
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(other)
    expect(screen.queryByText(/^Your first try was saved/)).toBeNull()

    // As after a reload
    const { state } = window.history
    cleanup()
    await visit(other, state)
    await waitFor(() => expect(person(/^Artem/)).toBeChecked())
  })

  it('says the same if the wager was changed in the calculator in the meantime', async () => {
    loseAnswerTo('POST /api/wagers')
    await visit(`/wager${hashOf()}`)
    await userEvent.click(save())
    await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot be reached/)
    await userEvent.click(screen.getByRole('link', { name: 'Back to the calculator' }))
    const bet = await screen.findByRole('spinbutton', { name: 'Max bet for Artem' })
    await userEvent.clear(bet)
    await userEvent.type(bet, '99')
    await userEvent.tab()
    await userEvent.click(save())
    await userEvent.click(await screen.findByRole('radio', { name: /^Baani/ }))
    await userEvent.click(button('Save'))
    expect(await screen.findByText(/^Your first try was saved/)).toBeVisible()
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toBeVisible()
    const keys = sent('POST /api/wagers').map(body => (body as { key: string }).key)
    expect(keys[1]).toBe(keys[0])
    expect(keys[2]).not.toBe(keys[0])
  })

  it.each([
    ['name', { pn: 'Artem,Ba\u200bani  Li' }],
    ['result', { pn: 'Artem,Baani Li', r: '1' }],
  ])('goes on without a word if it was saved as it is, whatever its %s', async (_, params) => {
    const saved = saveWagers()
    const answer = server['POST /api/wagers']
    server['POST /api/wagers'] = body => {
      const result = (answer as (body: unknown) => Answer)(body)
      for (const claim of Object.values(saved)) {
        claim.participants = claim.participants.map(p => ({ ...p, name: 'Baani Li' })) // cleaned
        if (!('r' in params)) continue
        claim.result = { outcome: 2, knownOn: daysFromNow(0), knownAt: 0, setAt: 1, madeAt: null }
        for (const p of claim.rounds[0].participants) Object.assign(p, { brier: 0.5, payout: 0 })
      }
      return result
    }
    await visit(`/save${hashOf(params)}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toBeVisible()
  })

  it('says that a name was cleared, instead of taking the one from before', async () => {
    await visit(`/wager${hashOf()}`)
    await userEvent.clear(await screen.findByDisplayValue('Baani'))
    await userEvent.click(save())
    await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Person 2 has no name.')
    expect(screen.queryByText(/Baani/)).toBeNull()

    await userEvent.click(screen.getByRole('link', { name: 'Change it in the calculator' }))
    await userEvent.clear(await screen.findByDisplayValue('No'))
    await userEvent.click(save())
    expect(await screen.findByRole('alert')).toHaveTextContent('Outcome 2 has no name.')
  })

  it('says that there is no wager in a link', async () => {
    await visit('/save')
    expect(await screen.findByText(/There is no wager in this link/)).toBeVisible()
  })

  it('does not leave the wager to the next account of this browser', async () => {
    await visit(`/save${hashOf()}`)
    expect(await screen.findByRole('radio', { name: /^Artem/ })).toBeVisible()
    server['GET /api/me'] = ok(BAANI)
    inAnotherTab(BAANI)
    expect(await heading('Hello, baani')).toBeVisible()
    expect(window.location.search + window.location.hash).toBe('')
  })
})

describe('the login from the calculator', () => {
  const PENDING = 'howsure.login'
  const askForMail = async (email = OMAR.email) => {
    await userEvent.type(await screen.findByRole('textbox', { name: 'Email address' }), email)
    await userEvent.click(button('Send mail'))
    await heading('Look into your mail')
  }
  const enterCode = async () => {
    await userEvent.type(screen.getByRole('textbox', { name: 'Code' }), '123456')
    await userEvent.click(button('Log in'))
  }

  beforeEach(() => {
    server['POST /api/login'] = ok({ confirmation: 'ID' })
    server['POST /api/login/confirm'] = ok(OMAR)
    server['POST /api/login/lookup'] = ok({ email: OMAR.email })
  })

  it('stays the calculator without an account', async () => {
    await visit('/wager')
    expect(await heading('Wager Calculator')).toBeVisible()
    expect(screen.getByText('Not saved, only in this link')).toBeVisible()
    await userEvent.click(logInLink())
    await askForMail()
    expect(screen.queryByText(/Your wager/)).toBeNull()
    await enterCode()
    expect(await heading('Hello, omar')).toBeVisible()
  })

  it.each(['Log in to save it', 'Log in'])(
    'goes on with saving what was just typed (%s)',
    async link => {
      await visit('/wager')
      await userEvent.click(await screen.findByRole('textbox', { name: 'Claim' }))
      await userEvent.keyboard('It rains')
      // Leaves the field with the click, before the address of the page is up to date
      if (link === 'Log in') await userEvent.click(screen.getByRole('link', { name: link }))
      else {
        await userEvent.tab()
        await userEvent.click(logInLink())
      }
      await askForMail()
      expect(screen.getByText(/Your wager is only in this browser/)).toBeVisible()
      await enterCode()
      expect(await heading('Save to my account')).toBeVisible()
      expect(screen.getByText('It rains')).toBeVisible()
    }
  )

  it('goes on in the tab that the link from the mail opens, but only for the same address', async () => {
    const { unmount } = await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail('Omar@Example.org')
    unmount()
    const stored = localStorage.getItem(PENDING)!
    const other = await visit('/login#TOKEN')
    server['POST /api/login/lookup'] = ok({ email: 'baani@example.org' })
    server['POST /api/login/confirm'] = ok(BAANI)
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    expect(await heading('Hello, baani')).toBeVisible()
    expect(localStorage.getItem(PENDING)).toBeNull()
    other.unmount()

    localStorage.clear()
    localStorage.setItem(PENDING, stored)
    server['POST /api/login/confirm'] = ok({ ...OMAR, username: null })
    server['PATCH /api/me'] = ok(OMAR)
    await visit('/login#TOKEN')
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Username' }), 'omar')
    await userEvent.click(button('Save'))
    expect(await heading('Save to my account')).toBeVisible()
    expect(person(/^Artem/)).not.toBeChecked()
  })

  it.each([
    [OMAR, 'Save to my account'],
    [BAANI, 'Hello, baani'],
  ])('goes on after a login in another tab only for the same person (%o)', async (me, title) => {
    await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail()
    server['GET /api/me'] = ok(me)
    inAnotherTab(me)
    expect(await heading(title)).toBeVisible()
    if (me !== OMAR) expect(window.location.search + window.location.hash).toBe('')
  })

  it('leads whoever corrects a wrong address to their wager, also after a reload', async () => {
    await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail('omar@exampel.org')
    cleanup()
    await visit('/login', window.history.state)
    await userEvent.click(button('Send again or change the address'))
    await userEvent.clear(screen.getByRole('textbox', { name: 'Email address' }))
    await askForMail()
    await enterCode()
    expect(await heading('Save to my account')).toBeVisible()
  })

  it.each([
    ['has changed since the mail', hashOf({ pb: '99,10' }), /^Artem.*up to 99/],
    ['comes only after the mail', null, /^Artem.*up to 10/],
  ])('offers the wager as it is when the link opens, if it %s', async (_, changed, artem) => {
    await visit(changed ? `/wager${hashOf()}` : '/login')
    if (changed) await userEvent.click(logInLink())
    await askForMail()
    cleanup()
    // Back in the calculator
    await visit(`/wager${changed ?? hashOf()}`)
    await userEvent.click(logInLink())
    expect(await heading('Look into your mail')).toBeVisible()
    expect(screen.getByText(/Your wager is only in this browser/)).toBeVisible()
    cleanup()
    await visit('/login#TOKEN')
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    expect(await screen.findByRole('radio', { name: artem })).toBeVisible()
  })

  it('leads two tabs to the same wager, which is saved once', async () => {
    await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail()
    cleanup()
    const asking = window.history.state
    const saveIt = async () => {
      await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
      await userEvent.click(button('Save'))
      expect(await heading('It rains')).toBeVisible()
      cleanup()
      sessionStorage.clear() // the other tab has its own
    }
    await visit('/login#TOKEN')
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    await screen.findByRole('radio', { name: /^Artem/ })
    // Also after a reload
    cleanup()
    await visit(
      window.location.pathname + window.location.search + window.location.hash,
      window.history.state
    )
    await saveIt()
    server['GET /api/me'] = ok(OMAR)
    await visit('/login', asking)
    await saveIt()
    const keys = sent('POST /api/wagers').map(body => (body as { key: string }).key)
    expect(keys).toHaveLength(2)
    expect(keys[1]).toBe(keys[0])
  })

  it('keeps the key when the session ends while saving', async () => {
    logIn()
    await visit(`/save${hashOf()}`)
    await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
    server['POST /api/wagers'] = NOT_LOGGED_IN
    server['GET /api/me'] = NOT_LOGGED_IN
    await userEvent.click(button('Save'))
    await userEvent.click(await screen.findByRole('link', { name: 'Log in again' }))
    await askForMail()
    cleanup()
    sessionStorage.clear() // the link opens another tab
    saveWagers()
    await visit('/login#TOKEN')
    await userEvent.click(await screen.findByRole('button', { name: /^Log in as/ }))
    await userEvent.click(await screen.findByRole('radio', { name: /^Artem/ }))
    await userEvent.click(button('Save'))
    expect(await heading('It rains')).toBeVisible()
    const keys = sent('POST /api/wagers').map(body => (body as { key: string }).key)
    expect(keys[1]).toBe(keys[0])
  })

  it.each([
    ['Log in', false],
    ['Save to my account', true],
  ])('leaves the wager as it was just typed behind "back" (%s)', async (link, isMember) => {
    if (isMember) logIn()
    await visit(isMember ? `/wager${encodeWagerToHash(freshWager())}` : '/wager')
    await userEvent.click(await screen.findByRole('textbox', { name: 'Claim' }))
    await userEvent.keyboard('It rains')
    await userEvent.click(screen.getAllByRole('link', { name: link })[0])
    await heading(link)
    act(() => window.history.back())
    expect(await screen.findByRole('textbox', { name: 'Claim' })).toHaveValue('It rains')
  })

  it('forgets wager and address after 15 minutes, on whatever page the app starts', async () => {
    await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail()
    cleanup()
    const now = Date.now()
    vi.spyOn(Date, 'now').mockReturnValue(now + 14 * 60_000)
    await visit('/')
    expect(localStorage.getItem(PENDING)).toContain('It+rains')
    cleanup()
    vi.spyOn(Date, 'now').mockReturnValue(now + 16 * 60_000)
    await visit('/')
    expect(localStorage.getItem(PENDING)).toBeNull()
  })

  it('does not go on with the wager of whoever has asked for a mail before', async () => {
    await visit(`/wager${hashOf()}`)
    await userEvent.click(logInLink())
    await askForMail('baani@example.org')
    cleanup()
    await visit('/login')
    await userEvent.click(button('Send again or change the address'))
    await userEvent.clear(screen.getByRole('textbox', { name: 'Email address' }))
    await askForMail()
    await enterCode()
    expect(await heading('Hello, omar')).toBeVisible()
  })

  it('does not give a page to somebody else after a logout', async () => {
    logIn()
    await visit(`/save${hashOf()}`)
    expect(await screen.findByRole('radio', { name: /^Artem/ })).toBeVisible()
    inAnotherTab(null)
    server['GET /api/me'] = NOT_LOGGED_IN
    server['POST /api/login/confirm'] = ok(BAANI)
    const main = within(screen.getByRole('main'))
    await userEvent.click(await main.findByRole('link', { name: 'Log in' }))
    await askForMail(BAANI.email)
    await enterCode()
    expect(await heading('Hello, baani')).toBeVisible()
  })

  it('does not give a page to somebody else after the session has ended', async () => {
    remember(BAANI)
    server['GET /api/me'] = NOT_LOGGED_IN
    await visit(`/save${hashOf()}`)
    await userEvent.click(await screen.findByRole('link', { name: 'Log in again' }))
    await askForMail()
    await enterCode()
    expect(await heading('Hello, omar')).toBeVisible()
  })
})
