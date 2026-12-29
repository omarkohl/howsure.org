import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  connect,
  delayed,
  heading,
  logIn,
  ok,
  refused,
  sent,
  server,
  startFakeServer,
  UNCHANGED,
  visit,
} from '../test/fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'
import type { Claim } from './claims'
import { groupsOf, groupsOfOthers, type Payment, type PaymentOfOthers } from './payments'
import { settlementsOf, settlementsWithoutBet } from './proposals'

const DAY = 1_800_000_000
const numbers = (participant: number, percent: number, round = 1) => ({
  ...{ id: participant * 10 + round, participant, round, createdAt: DAY, madeAt: null, note: '' },
  ...{ probabilities: [percent * 100, 10000 - percent * 100], mayDelete: false },
})
const result = (outcome: number | null) => ({
  ...{ outcome, knownOn: '2027-01-15', knownAt: DAY, setAt: DAY, madeAt: null },
})

/** Omar has won 4.50 from Chau. */
const WON: Claim = {
  ...NOT_SHARED,
  ...{ id: 'RAIN', text: 'It rains', details: '', expectedOn: null, createdAt: DAY },
  ...{ ...UNCHANGED, stakes: 'eur' },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [
    { id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
    { id: 7, kind: 'account', name: 'Chau', username: 'chau', leftAt: null },
  ],
  entries: [numbers(5, 80), numbers(7, 30)],
  rounds: [
    {
      ...{ number: 1, createdAt: DAY - 9, revealedAt: DAY - 9 },
      ...{ counts: true, cancelledAt: null, mayCancel: false },
      participants: [
        { participant: 5, maxBet: 1000, brier: 800, payout: 450 },
        { participant: 7, maxBet: 1000, brier: 9800, payout: -450 },
      ],
    },
  ],
  ...{ waiting: null, result: result(1), score: null, proposals: [] },
  settlements: [{ id: 3, from: 7, to: 5, amount: 450, receivedAt: null, mayMark: true }],
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: false, addRound: false, edit: true, changeOutcomes: false },
    ...{ setResult: false, proposeResult: true, delete: false },
  },
}
const received = (claim: Claim, version = 2): Claim => ({
  ...{ ...claim, version },
  settlements: claim.settlements.map(s => ({ ...s, receivedAt: DAY })),
})
/** After a correction to No, Omar has lost 5.50 */
const CORRECTED: Claim = {
  ...received(WON, 3),
  result: result(2),
  settlements: [
    { ...WON.settlements[0], receivedAt: DAY },
    { id: 4, from: 5, to: 7, amount: 1000, receivedAt: null, mayMark: false },
  ],
}

const CLAIM = 'GET /api/claims/RAIN'
const MARK = 'PUT /api/claims/RAIN/settlements/3/received'
const UNDO = 'DELETE /api/claims/RAIN/settlements/3/received'

const button = (name: string | RegExp) => screen.queryByRole('button', { name })
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))
const card = (name: string) => screen.findByRole('region', { name })

beforeEach(() => {
  startFakeServer()
  logIn()
})

describe('the payments of a wager', () => {
  it('are marked as received, and that can be undone', async () => {
    server[CLAIM] = ok(WON)
    server[MARK] = ok(received(WON))
    server[UNDO] = ok({ ...WON, version: 3 })
    await visit('/wagers/RAIN')
    expect(await card('Result')).toHaveTextContent('Chau pays you 4.50 €')
    await click('Received: 4.50 € from Chau')
    expect(await screen.findByText('Marked: Chau has paid you 4.50 €.')).toBeVisible()
    expect(await card('Result')).toHaveTextContent(/Chau has paid you 4.50 €.*Received on/)
    expect(sent(MARK)).toHaveLength(1)
    expect(button(/^Received/)).toBeNull()
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
    await click('Not received: 4.50 € from Chau')
    expect(await screen.findByText('Not received yet: 4.50 € from Chau.')).toBeVisible()
    expect(button('Received: 4.50 € from Chau')).toBeVisible()
  })

  it('are only marked by whoever may', async () => {
    server[CLAIM] = ok(CORRECTED)
    await visit('/wagers/RAIN')
    const shown = await card('Result')
    expect(shown).toHaveTextContent('Chau has paid you 4.50 €')
    expect(shown).toHaveTextContent('You pay Chau 10.00 €')
    expect(shown).toHaveTextContent('What is received counts already. This is still to pay:')
    expect(button(/^(Received|Paid)/)).toBeNull()
    expect(shown).toHaveTextContent('Chau says when it has arrived')
  })

  it('are called paid by whoever pays a guest', async () => {
    server[CLAIM] = ok({
      ...WON,
      participants: [
        WON.participants[0],
        { id: 7, kind: 'guest', name: 'Baani', username: null, leftAt: null },
      ],
      settlements: [{ ...WON.settlements[0], from: 5, to: 7 }],
    })
    await visit('/wagers/RAIN')
    await card('Result')
    expect(button('Paid: 4.50 € to Baani')).toBeVisible()
  })

  it('that others have changed are loaded again', async () => {
    server[CLAIM] = ok(WON)
    server[MARK] = () => {
      server[CLAIM] = ok({
        ...CORRECTED,
        settlements: [{ ...CORRECTED.settlements[1], amount: 550 }],
      })
      return refused(410, 'payment_over')
    }
    await visit('/wagers/RAIN')
    await click(/^Received/)
    expect(await screen.findByRole('alert')).toHaveTextContent('has changed in the meantime')
    expect(await card('Result')).toHaveTextContent('You pay Chau 5.50 €')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus() // the button is gone
  })

  it('stay if the result is cleared', async () => {
    server[CLAIM] = ok({ ...received(WON), result: null })
    await visit('/wagers/RAIN')
    const shown = await card('Payments')
    expect(shown).toHaveTextContent('Chau has paid you 4.50 €')
    expect(shown).toHaveTextContent('counts for the next result')
  })
})

describe('what a result would change', () => {
  const yes = { outcome: 1, knownOn: '2027-01-15', allRounds: true }

  it('counts what is received', () => {
    expect(settlementsOf(received(WON), yes)).toEqual([])
    expect(settlementsOf(received(WON), { ...yes, outcome: 2 })).toEqual([
      { from: 5, to: 7, amount: 1000 },
    ])
    expect(settlementsOf(received(WON), { ...yes, outcome: null })).toEqual([
      { from: 5, to: 7, amount: 450 },
    ])
  })

  it('counts it also if a round is cancelled', () => {
    expect(settlementsWithoutBet(received(WON))).toEqual([{ from: 5, to: 7, amount: 450 }])
  })

  it('says so before it is proposed', async () => {
    server[CLAIM] = ok(received(WON))
    await visit('/wagers/RAIN')
    await click('More')
    await click('Correct the result')
    await heading('Correct the result')
    await click('No')
    const follows = await card('What follows')
    expect(follows).toHaveTextContent('You pay Chau 10.00 €')
    expect(follows).toHaveTextContent(
      'This counts what is received already: Chau has paid you 4.50 €.'
    )
    await click('No valid result')
    expect(follows).toHaveTextContent('You pay Chau 4.50 €')
  })
})

const payment = (change: Partial<Payment>): Payment => ({
  ...{ id: 1, claim: 'RAIN', text: 'It rains', stakes: 'eur', toGet: true, kind: 'account' },
  ...{ name: 'Chau', username: 'chau', amount: 450, mayMark: true },
  ...change,
})

const party = (kind: 'account' | 'guest' | 'deleted', name: string | null) => ({
  ...{ kind, name, username: kind === 'account' ? name!.toLowerCase() : null },
})
/** Chau has to pay a guest of Omar. */
const ofOthers = (change: Partial<PaymentOfOthers>): PaymentOfOthers => ({
  ...{ id: 3, claim: 'RAIN', text: 'It rains', stakes: 'eur', amount: 450 },
  ...{ from: party('account', 'Chau'), to: party('guest', 'Nora') },
  ...change,
})
const list = (payments: Payment[], forOthers: PaymentOfOthers[] = []) => ok({ payments, forOthers })

describe('groups of payments', () => {
  const totals = (payments: Partial<Payment>[]) =>
    groupsOf(payments.map((p, id) => payment({ id, ...p }))).map(g => `${g.name}: ${g.total}`)

  it('have one person and one unit each', () => {
    expect(
      totals([
        {},
        { stakes: 'usd' },
        { amount: 50 },
        { username: 'chau2' },
        { kind: 'guest', username: null },
        { amount: 100, kind: 'guest', username: null },
      ])
    ).toEqual([
      'Chau (chau): 5.00 €',
      'Chau (chau): 4.50 $',
      'Chau (chau2): 4.50 €',
      'Chau (without an account): 5.50 €',
    ])
  })

  it('add up what is really exchanged', () => {
    expect(
      totals([
        { stakes: 'cookies', amount: 140 },
        { stakes: 'cookies', amount: 140 },
      ])
    ).toEqual(['Chau (chau): 2 cookies'])
  })

  it('mix neither deleted accounts nor units that only the details name', () => {
    const deleted = { kind: 'deleted', name: null, username: null, leftAt: null } as const
    expect(totals([deleted, deleted])).toHaveLength(2)
    expect(totals([{ stakes: 'other' }, { stakes: 'other', claim: 'SNOW' }])).toHaveLength(2)
  })
})

describe('groups of payments between others', () => {
  it('have one payer, one receiver and one unit each', () => {
    const groups = groupsOfOthers([
      ofOthers({ id: 1 }),
      ofOthers({ id: 2, amount: 50, claim: 'SNOW' }),
      ofOthers({ id: 3, stakes: 'usd' }),
      ofOthers({ id: 4, to: party('guest', 'Tom') }),
      ofOthers({ id: 5, from: party('guest', 'Chau') }),
      ofOthers({ id: 6, from: party('guest', 'Tom'), to: party('deleted', null) }),
    ])
    expect(groups.map(g => `${g.name}: ${g.total}`)).toEqual([
      'Chau (chau) pays Nora: 5.00 €',
      'Chau (chau) pays Nora: 4.50 $',
      'Chau (chau) pays Tom: 4.50 €',
      'Chau (without an account) pays Nora: 4.50 €',
      'Tom (without an account) pays Deleted account: 4.50 €',
    ])
  })
})

describe('the page of open payments', () => {
  const LIST = 'GET /api/payments'
  const all = [
    payment({ id: 3 }),
    payment({ id: 4, claim: 'SNOW', text: 'It snows', amount: 50 }),
    payment({ id: 5, claim: 'WIND', text: 'It blows', toGet: false, mayMark: false }),
  ]

  it('has what the user owes and gets, apart', async () => {
    server[LIST] = list(all)
    await visit('/payments')
    await heading('Open payments')
    const owed = await card('You owe')
    expect(owed).toHaveTextContent('Chau (chau)4.50 €')
    expect(within(owed).getByRole('link', { name: 'It blows' })).toHaveAttribute(
      'href',
      '/wagers/WIND'
    )
    expect(within(owed).queryByRole('button')).toBeNull()
    expect(await card('You get')).toHaveTextContent('Chau (chau)5.00 €')
  })

  it('marks one and takes it back', async () => {
    let rest = all
    server[LIST] = () => list(rest)
    server[MARK] = () => {
      rest = all.slice(1)
      return ok(received(WON))
    }
    server[UNDO] = () => {
      rest = all
      return ok(WON)
    }
    await visit('/payments')
    await click('Received: 4.50 € from Chau, It rains')
    const message = await screen.findByText('Marked: Chau has paid you 4.50 €.')
    expect(message).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull())
    await click('Undo')
    expect(await screen.findByRole('link', { name: 'It rains' })).toBeVisible()
    expect(sent(UNDO)).toHaveLength(1)
  })

  it('marks all of a person at once', async () => {
    let rest = all
    server[LIST] = () => list(rest)
    const drop = (id: number) => () => {
      rest = rest.filter(p => p.id !== id)
      return ok(WON)
    }
    server[MARK] = drop(3)
    server['PUT /api/claims/SNOW/settlements/4/received'] = drop(4)
    await visit('/payments')
    await click('All received: 5.00 € from Chau (chau)')
    expect(await screen.findByText('Marked: Chau (chau) has paid you 5.00 €.')).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('region', { name: 'You get' })).toBeNull())
    expect(sent('PUT /api/claims/SNOW/settlements/4/received')).toHaveLength(1)
  })

  it('shows how it is now if a payment has changed', async () => {
    server[LIST] = list(all)
    server[MARK] = () => {
      server[LIST] = list(all.slice(1))
      return refused(410, 'payment_over')
    }
    await visit('/payments')
    await click('Received: 4.50 € from Chau, It rains')
    expect(await screen.findByRole('alert')).toHaveTextContent('Message of payment_over')
    await waitFor(() => expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull())
    expect(screen.queryByText(/^Marked/)).toBeNull()
    expect(document.body).not.toHaveFocus()
  })

  describe('if only some of several can be changed', () => {
    const MARK_SNOW = 'PUT /api/claims/SNOW/settlements/4/received'
    const UNDO_SNOW = 'DELETE /api/claims/SNOW/settlements/4/received'
    const ALL = 'All received: 5.00 € from Chau (chau)'
    /** The server, where `open` are the ids of the open payments */
    let open: number[]
    const change = (id: number, isReceived: boolean) => () => {
      open = isReceived ? open.filter(other => other !== id) : [...open, id]
      return ok(WON)
    }
    beforeEach(() => {
      open = [3, 4, 5]
      server[LIST] = () => list(all.filter(p => open.includes(p.id)))
      server[MARK] = change(3, true)
      server[MARK_SNOW] = change(4, true)
      server[UNDO] = change(3, false)
      server[UNDO_SNOW] = change(4, false)
    })

    it('says which are marked, and takes these back', async () => {
      server[MARK_SNOW] = refused(410, 'payment_over')
      await visit('/payments')
      await click(ALL)
      expect(await screen.findByText('Marked: 1 of 2 payments.')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('“It snows”: Message of payment_over')
      expect(document.body).not.toHaveFocus()
      await waitFor(() => expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull())
      await click('Undo')
      expect(await screen.findByRole('link', { name: 'It rains' })).toBeVisible()
      expect(screen.queryByRole('alert')).toBeNull()
      expect(sent(UNDO)).toHaveLength(1)
      expect(sent(UNDO_SNOW)).toHaveLength(0)
    })

    it('can still take back what an undo has left', async () => {
      server[UNDO_SNOW] = refused(500, 'internal')
      await visit('/payments')
      await click(ALL)
      await click('Undo')
      expect(await screen.findByText('Still marked: 1 of 2 payments.')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('“It snows”: Message of internal')
      server[UNDO_SNOW] = change(4, false)
      await click('Undo')
      expect(await screen.findByRole('link', { name: 'It snows' })).toBeVisible()
      expect(button('Undo')).toBeNull()
      expect(sent(UNDO)).toHaveLength(1)
    })

    it('can take back all if the undo has changed nothing', async () => {
      server[UNDO] = refused(500, 'internal')
      await visit('/payments')
      await click(ALL)
      await click('Undo')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of internal')
      expect(screen.getByText('Marked: Chau (chau) has paid you 5.00 €.')).toBeVisible()
      expect(button('Undo')).toBeVisible()
    })

    /** The server saves it, but nobody hears of that. */
    const silently = (action: () => unknown) => () => {
      action()
      return 'offline' as const
    }

    it('takes back also what may be marked, as the answer was lost', async () => {
      server[MARK_SNOW] = silently(change(4, true))
      await visit('/payments')
      await click(ALL)
      expect(await screen.findByText('Marked: at least 1 of 2 payments.')).toBeVisible()
      await waitFor(() => expect(screen.queryByRole('region', { name: 'You get' })).toBeNull())
      await click('Undo')
      expect(await screen.findByText('Undone: not marked as received any more.')).toBeVisible()
      expect(await screen.findByRole('link', { name: 'It rains' })).toBeVisible()
      expect(await screen.findByRole('link', { name: 'It snows' })).toBeVisible()
    })

    it('does not say how many if the first answer was lost', async () => {
      server[MARK] = silently(change(3, true))
      await visit('/payments')
      await click(ALL)
      expect(await screen.findByText('1 of 2 payments may be marked as received.')).toBeVisible()
      expect(button('Undo')).toBeVisible()
    })

    it('takes back a single one that may be marked', async () => {
      server[MARK] = silently(change(3, true))
      await visit('/payments')
      await click('Received: 4.50 € from Chau, It rains')
      expect(await screen.findByText('It may be marked as received.')).toBeVisible()
      await waitFor(() => expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull())
      expect(screen.queryByRole('alert')).toBeNull() // the server is there again
      server[UNDO] = silently(change(3, false))
      await click('Undo')
      expect(await screen.findByText('It may still be marked as received.')).toBeVisible()
      server[UNDO] = ok(WON)
      await click('Undo')
      expect(await screen.findByText('Undone: not marked as received any more.')).toBeVisible()
    })

    it('says how many can still be marked if the answer to an undo was lost', async () => {
      server[UNDO] = silently(change(3, false))
      await visit('/payments')
      await click(ALL)
      await click('Undo')
      expect(await screen.findByText('Still marked: at most 2 of 2 payments.')).toBeVisible()
      server[UNDO] = ok(WON)
      await click('Undo')
      expect(await screen.findByRole('link', { name: 'It snows' })).toBeVisible()
    })

    it('does not offer to take back what does not exist any more', async () => {
      server[UNDO] = refused(410, 'payment_over')
      await visit('/payments')
      await click('Received: 4.50 € from Chau, It rains')
      await click('Undo')
      expect(await screen.findByRole('alert')).toHaveTextContent('Message of payment_over')
      expect(button('Undo')).toBeNull()
      expect(screen.queryByText(/^Marked/)).toBeNull()
    })
  })

  describe('with payments between others', () => {
    const between = [ofOthers({}), ofOthers({ id: 4, claim: 'SNOW', text: 'It snows', amount: 50 })]
    const own = [payment({ id: 5, claim: 'WIND', text: 'It blows' })]
    const MARK_SNOW = 'PUT /api/claims/SNOW/settlements/4/received'

    it('has them apart from what the user owes and gets', async () => {
      server[LIST] = list(own, between)
      await visit('/payments')
      const shown = await card('Between others')
      expect(shown).toHaveTextContent('Chau (chau) pays Nora5.00 €')
      expect(await card('You get')).toHaveTextContent('Chau (chau)4.50 €')
      expect(screen.queryByRole('region', { name: 'You owe' })).toBeNull()
    })

    it('marks one and takes it back', async () => {
      let rest = between
      server[LIST] = () => list([], rest)
      server[MARK] = () => {
        rest = between.slice(1)
        return ok(WON)
      }
      server[UNDO] = () => {
        rest = between
        return ok(WON)
      }
      await visit('/payments')
      await click('Received: 4.50 € from Chau to Nora, It rains')
      expect(await screen.findByText('Marked: Chau has paid Nora 4.50 €.')).toBeVisible()
      expect(document.body).not.toHaveFocus()
      await waitFor(() => expect(screen.queryByRole('link', { name: 'It rains' })).toBeNull())
      await click('Undo')
      expect(await screen.findByRole('link', { name: 'It rains' })).toBeVisible()
    })

    it('says which are marked if one has changed', async () => {
      server[LIST] = list([], between)
      server[MARK] = ok(WON)
      server[MARK_SNOW] = refused(410, 'payment_over')
      await visit('/payments')
      await click('All received: 5.00 € from Chau (chau) to Nora')
      expect(await screen.findByText('Marked: 1 of 2 payments.')).toBeVisible()
      expect(screen.getByRole('alert')).toHaveTextContent('“It snows”: Message of payment_over')
      expect(button('Undo')).toBeVisible()
    })
  })

  it('keeps its buttons while a payment is marked, and sends it only once', async () => {
    const { answer, arrive } = delayed(WON)
    server[LIST] = list(all)
    server[MARK] = answer
    await visit('/payments')
    const name = 'Received: 4.50 € from Chau, It rains'
    await click(name)
    expect(button(name)).toHaveFocus()
    await click(name)
    await arrive()
    expect(await screen.findByText('Marked: Chau has paid you 4.50 €.')).toBeVisible()
    expect(sent(MARK)).toHaveLength(1)
  })

  it('says that nothing is open', async () => {
    server[LIST] = list([])
    await visit('/payments')
    expect(await screen.findByText(/No payment is open/)).toBeVisible()
  })

  it('is a copy without a connection, where nothing can be marked', async () => {
    server[LIST] = list(all)
    await visit('/payments')
    await card('You get')
    cleanup()
    connect(false)
    await visit('/payments')
    expect(await screen.findByText(/You need a connection/)).toBeVisible()
    expect(button(/received/i)).toBeNull()
  })
})

describe('the start page', () => {
  const tasks = (toGet: number, toPay: number, forOthers = 0) => ({
    ...{
      invitations: [],
      groupInvitations: [],
      notices: [],
      rounds: [],
      proposals: [],
      results: [],
      latest: [],
      hasClaims: true,
    },
    payments: { toGet, toPay, forOthers },
  })

  it('counts the open payments', async () => {
    server['GET /api/tasks'] = ok(tasks(1, 2))
    await visit('/')
    const section = await card('Open payments')
    expect(section).toHaveTextContent('You owe 2 payments. You get 1 payment.')
    expect(within(section).getByRole('link')).toHaveAttribute('href', '/payments')
    expect(screen.queryByText(/Nothing waits for you/)).toBeNull()
  })

  it.each([
    [1, 'You owe 2 payments. 1 payment between others waits until you mark it as received.'],
    [2, 'You owe 2 payments. 2 payments between others wait until you mark them as received.'],
  ])('counts %i payments between others apart', async (forOthers, text) => {
    server['GET /api/tasks'] = ok(tasks(0, 2, forOthers))
    await visit('/')
    expect(await card('Open payments')).toHaveTextContent(text)
  })

  it('does not say that the user owes or gets what is between others', async () => {
    server['GET /api/tasks'] = ok(tasks(0, 0, 1))
    await visit('/')
    const section = await card('Open payments')
    expect(section).toHaveTextContent(
      '1 payment between others waits until you mark it as received.'
    )
    expect(section).not.toHaveTextContent(/You (owe|get)/)
    expect(screen.queryByText(/Nothing waits for you/)).toBeNull()
  })

  it('has nothing about them if none is open', async () => {
    server['GET /api/tasks'] = ok(tasks(0, 0))
    await visit('/')
    expect(await screen.findByText(/Nothing waits for you/)).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Open payments' })).toBeNull()
  })
})
