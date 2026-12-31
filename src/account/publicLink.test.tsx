import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  choose,
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import { HOUR, MINE, RESULT, STARTED, WAGER } from '../test/sharedClaims'
import type { Claim } from './claims'
import type { Proposal } from './proposals'
import type { PublicClaim } from './publicClaim'

const SNOW = 'GET /api/claims/SNOW'
const PROPOSALS = 'POST /api/claims/SNOW/proposals'
const RENEW = 'POST /api/claims/SNOW/link'
const END = 'DELETE /api/claims/SNOW/link'
const LOOKUP = 'POST /api/links/lookup'

const LINK = { token: 'TOKEN', notes: false, createdAt: STARTED + 6 * HOUR }
const can = (claim: Claim): Claim => ({ ...claim, may: { ...claim.may, proposeLink: true } })
const OWN = can(MINE)
const SHARED = can(WAGER)
const PROPOSAL: Proposal = {
  ...{ id: 7, kind: 'link', proposer: 8, createdAt: STARTED + 9 * HOUR, madeAt: null },
  ...{ round: null, change: null, result: null, share: null, endsAt: STARTED + 177 * HOUR },
  link: { notes: false },
  voters: [
    { participant: 5, agrees: null, silentUntil: null },
    { participant: 8, agrees: true, silentUntil: null },
  ],
}

const click = async (role: 'button' | 'link', name: string) =>
  userEvent.click(await screen.findByRole(role, { name }))
const confirm = async (name: string) =>
  userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name }))
const page = () => screen.getByRole('main')

const writeText = vi.fn(() => Promise.resolve())
beforeEach(() => {
  startFakeServer()
  writeText.mockClear()
  vi.stubGlobal('navigator', Object.assign(navigator, { clipboard: { writeText } }))
})
afterEach(() => vi.unstubAllGlobals())

describe('the public link of a claim', () => {
  beforeEach(() => logIn())

  it('of the own prediction is there at once, after the page has said what it shows', async () => {
    server[SNOW] = ok(OWN)
    server[PROPOSALS] = ok({ ...OWN, link: LINK })
    await visit('/wagers/SNOW?view=details')
    await choose('Make a public link')
    await heading('Make a public link')
    expect(page()).toHaveTextContent(/without an account/)
    expect(page()).toHaveTextContent(/No usernames/)
    expect(screen.getByRole('checkbox', { name: 'Show the notes too' })).not.toBeChecked()
    await click('button', 'Make the link')

    await heading('It snows')
    expect(sent(PROPOSALS)).toEqual([
      expect.objectContaining({ kind: 'link', link: { notes: false } }),
    ])
    expect(await screen.findByText(/There is a public link now/)).toBeVisible()
    expect(await screen.findByText('The public link is copied.')).toBeVisible()
    expect(writeText).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/\/public\/TOKEN$/))
    expect(page()).toHaveTextContent('Anybody with the link sees it')
    expect(await screen.findByRole('button', { name: 'Copy public link' })).toBeVisible()
  })

  it('shows the notes only if the user wants it', async () => {
    server[SNOW] = ok(OWN)
    server[PROPOSALS] = ok({ ...OWN, link: { ...LINK, notes: true } })
    await visit('/wagers/SNOW?view=publish')
    await userEvent.click(await screen.findByRole('checkbox', { name: 'Show the notes too' }))
    await click('button', 'Make the link')
    await heading('It snows')
    expect(sent(PROPOSALS)).toEqual([expect.objectContaining({ link: { notes: true } })])
  })

  it('of a wager needs the yes of the others, and says so before', async () => {
    server[SNOW] = ok(SHARED)
    const mine = { ...PROPOSAL, proposer: 5 }
    server[PROPOSALS] = ok({ ...WAGER, proposals: [mine] })
    await visit('/wagers/SNOW?view=publish')
    await heading('Make a public link')
    expect(page()).toHaveTextContent(/Baani K\. have to say yes within 7 days\. Silence is no yes/)
    expect(screen.queryByRole('checkbox')).toBeNull()
    await click('button', 'Propose')
    await heading('It snows')
    expect(page()).toHaveTextContent('You propose a public link to this wager')
    expect(screen.queryByRole('button', { name: /^Copy public link/ })).toBeNull()
    expect(writeText).not.toHaveBeenCalled() // there is none yet
  })

  it('asks the user with everything that it would show', async () => {
    server[SNOW] = ok({ ...WAGER, proposals: [PROPOSAL] })
    await visit('/wagers/SNOW')
    const question = await screen.findByRole('region', {
      name: 'Baani K. proposes a public link to this wager',
    })
    expect(question).toHaveTextContent(/without an account/)
    expect(question).toHaveTextContent('Not the notes.')
    expect(question).toHaveTextContent(/Silence does not count/)
    expect(screen.getByRole('button', { name: 'Agree' })).toBeVisible()
  })

  it('is replaced after a warning', async () => {
    server[SNOW] = ok({ ...SHARED, link: LINK })
    server[RENEW] = ok({ ...SHARED, link: { ...LINK, token: 'NEW' } })
    await visit('/wagers/SNOW?view=details')
    await click('button', 'Replace the link')
    expect(await screen.findByRole('dialog')).toHaveTextContent(/stops working for everybody/)
    expect(sent(RENEW)).toHaveLength(0)
    await confirm('Replace')
    expect(await screen.findByText(/The public link is a new one now/)).toBeVisible()
    expect(await screen.findByText('The public link is copied.')).toBeVisible()
    expect(writeText).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/\/public\/NEW$/))
  })

  it('is ended by one alone, who learns that a new one needs all', async () => {
    server[SNOW] = ok({ ...SHARED, link: LINK })
    server[END] = ok(SHARED)
    await visit('/wagers/SNOW?view=details')
    await click('button', 'End the link')
    expect(await screen.findByRole('dialog')).toHaveTextContent(/all have to agree again/)
    await confirm('End it')
    expect(await screen.findByText('The public link does not work any more.')).toBeVisible()
    expect(sent(END)).toHaveLength(1)
  })
})

describe('the public page', () => {
  const PREDICTION: PublicClaim = {
    ...{ text: 'It snows', details: 'In the city', expectedOn: null, stakes: null },
    ...{ editedAt: null, editedMadeAt: null, versions: [], outcomes: MINE.outcomes },
    people: [{ id: 1, name: null, score: null }],
    entries: [
      {
        ...{ id: 1, person: 1, round: null, note: '' },
        createdAt: STARTED,
        madeAt: null,
        probabilities: [7000, 3000],
      },
      {
        ...{ id: 2, person: 1, round: null, note: '' },
        createdAt: STARTED + HOUR,
        madeAt: null,
        probabilities: [8000, 2000],
      },
    ],
    ...{ rounds: [], waiting: false, result: null, proposed: false, settlements: [] },
  }
  const BET: PublicClaim = {
    ...PREDICTION,
    stakes: 'eur',
    people: [
      { id: 1, name: 'Omar K.', score: null },
      { id: 2, name: 'Paul', score: null },
    ],
    entries: [
      { ...PREDICTION.entries[0], round: 1 },
      { ...PREDICTION.entries[1], round: 1, person: 2, probabilities: [3000, 7000] },
    ],
    rounds: [
      {
        ...{ number: 1, createdAt: STARTED, revealedAt: STARTED, counts: true, cancelledAt: null },
        bets: [
          { person: 1, maxBet: 1000, brier: 0.18, payout: 500 },
          { person: 2, maxBet: 1000, brier: 0.98, payout: -500 },
        ],
      },
    ],
    result: RESULT,
    settlements: [{ from: 2, to: 1, amount: 500, receivedAt: null }],
  }

  it('shows a wager without a login, with nothing to do or to follow', async () => {
    server[LOOKUP] = ok(BET)
    await visit('/public/TOKEN')
    await heading('It snows')
    expect(sent(LOOKUP)[0]).toEqual({ token: 'TOKEN' })
    expect(page()).toHaveTextContent('Paul')
    expect(page()).toHaveTextContent('Omar K.')
    expect(page()).toHaveTextContent(/5\.00/)
    expect(page()).toHaveTextContent('You can only read this.')
    const names = within(page())
      .getAllByRole('button')
      .map(b => b.textContent)
    expect(names.filter(n => /Agree|Update|Resolve|Received|Take part|Log in/.test(n!))).toEqual([])
    expect(
      within(page())
        .queryAllByRole('link')
        .map(a => a.getAttribute('href'))
        .filter(href => /user|wagers|groups|guest|join/.test(href!))
    ).toEqual([])
    await click('button', 'Log')
    await click('button', 'Details')
    expect(page()).toHaveTextContent('In the city')
    // A reload keeps both
    expect(window.location.search + window.location.hash).toBe('?view=details')
  })

  it('says what HowSure is without leaving the page', async () => {
    server[LOOKUP] = ok(BET)
    await visit('/public/TOKEN')
    await heading('It snows')
    await click('button', 'What is HowSure?')
    const sheet = within(screen.getByRole('dialog', { name: 'What is HowSure?' }))
    expect(sheet.getByText(/how likely/)).toBeInTheDocument()
    expect(sheet.getByRole('link', { name: 'Short lessons on belief and bets' })).toHaveAttribute(
      'href',
      '/learn'
    )
    expect(window.location.pathname).toBe('/public/TOKEN')
    await click('button', 'Close')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('still opens the first links, which had the token behind the #', async () => {
    server[LOOKUP] = ok(BET)
    await visit('/public#TOKEN')
    await heading('It snows')
    expect(sent(LOOKUP)[0]).toEqual({ token: 'TOKEN' })
  })

  it('has a number for somebody without a display name, and all their numbers', async () => {
    server[LOOKUP] = ok(PREDICTION)
    await visit('/public/TOKEN')
    await heading('It snows')
    expect(page()).toHaveTextContent('Person 1')
    await click('button', 'Log')
    expect(page()).toHaveTextContent('70%')
    expect(page()).toHaveTextContent('80%')
  })

  it('says that a wager waits', async () => {
    server[LOOKUP] = ok({ ...PREDICTION, people: [], entries: [], waiting: true })
    await visit('/public/TOKEN')
    await heading('It snows')
    expect(page()).toHaveTextContent(/It waits for answers/)
  })

  it('says that a result is proposed', async () => {
    server[LOOKUP] = ok({ ...BET, result: null, settlements: [], proposed: true })
    await visit('/public/TOKEN')
    expect(await screen.findByText(/A result is proposed/)).toBeVisible()
  })

  it('says whom to ask if the link is over', async () => {
    server[LOOKUP] = refused(410, 'public_link_over')
    await visit('/public/TOKEN')
    await heading('This link does not work any more')
    expect(page()).toHaveTextContent(/Ask whoever sent it to you/)
  })
})
