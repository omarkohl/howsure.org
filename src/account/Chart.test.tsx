import { UNCHANGED } from '../test/fakeServer'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Chart from './Chart'
import type { Claim } from './claims'
import { NO_ROUND_WAITS, NOT_SHARED } from '../test/noRound'

const DAY = 86_400
const time = (day: string) => new Date(`${day}T12:00`).getTime() / 1000

const claim = (change: Partial<Claim> = {}): Claim => ({
  ...NOT_SHARED,
  id: 'SNOW',
  text: 'It snows',
  details: '',
  expectedOn: '2026-12-31',
  createdAt: time('2026-12-01'),
  ...UNCHANGED,
  stakes: null,
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 1, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [entry(1, 1, '2026-12-01', 4000), entry(2, 1, '2026-12-11', 7000)],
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
  ...change,
})

const entry = (id: number, participant: number, day: string, yes: number) => ({
  id,
  participant,
  round: null,
  createdAt: time(day),
  probabilities: [yes, 10_000 - yes],
  note: '',
  madeAt: null,
  mayDelete: true,
})

const chart = () => screen.getByRole('img', { name: /over time/ })
/** The lines, without the marks and in whole pixels. */
const lines = () =>
  [...chart().querySelectorAll('path[fill="none"]')].map(p =>
    p.getAttribute('d')!.replace(/[\d.]+/g, n => String(Math.round(Number(n))))
  )
const texts = () => [...chart().querySelectorAll('text')].map(t => t.textContent)

describe('Chart', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: time('2026-12-16') * 1000 })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('draws steps up to the day of the expected result', () => {
    render(<Chart claim={claim()} />)
    // 1 Dec at 34, 31 Dec at 346, a third of the way for 11 Dec; 0% at 166, 100% at 10
    expect(lines()).toEqual(['M34 104H138V57H346'])
    expect(texts()).toEqual(['0%', '50%', '100%', '1 Dec', '31 Dec'])
  })

  it.each([
    ['without an expected day', null, '16 Dec'],
    ['after the expected day', '2026-12-12', '16 Dec'],
    ['long before the expected day', '2027-12-31', '16 Dec'],
    ['in another year', '2027-01-20', '20 Jan 2027'],
  ])('ends well %s', (_, expectedOn, label) => {
    render(<Chart claim={claim({ expectedOn })} />)
    expect(texts()[4]).toBe(label)
  })

  it('shows a first number that is brand new', () => {
    const now = time('2026-12-16')
    const first = { ...entry(1, 1, '2026-12-16', 4000), createdAt: now + 5 } // the server is ahead
    render(<Chart claim={claim({ expectedOn: null, entries: [first] })} />)
    expect(lines()).toEqual(['M34 104H346'])
    expect(texts()).toHaveLength(4)
  })

  it('ends when the result was known, without the numbers after that', () => {
    const result = {
      outcome: 1,
      knownOn: '2026-12-06',
      knownAt: time('2026-12-06') + DAY / 2,
      setAt: 1,
      madeAt: null,
    }
    const { rerender } = render(<Chart claim={claim({ result })} />)
    expect(lines()).toEqual(['M34 104H346'])
    expect(texts().slice(3)).toEqual(['1 Dec', '6 Dec']) // not the 7th, where the day ends
    expect(screen.getAllByRole('cell', { hidden: true })).toHaveLength(2)

    const before = {
      ...result,
      knownOn: '2026-11-30',
      knownAt: time('2026-11-30') + DAY / 2,
      setAt: 1,
      madeAt: null,
    }
    rerender(<Chart claim={claim({ result: before })} />)
    expect(screen.getByText('The result was known before the first number.')).toBeVisible()
  })

  it('ends at 24:00 if the result was known on the day of the first number', () => {
    const at = (hour: number) => new Date(2026, 11, 1, hour).getTime() / 1000
    const entries = [{ ...entry(1, 1, '2026-12-01', 4000), createdAt: at(15) }]
    const result = { outcome: 1, knownOn: '2026-12-01', knownAt: at(24), setAt: 1, madeAt: null }
    const { rerender } = render(<Chart claim={claim({ entries, result })} />)
    expect(texts().slice(3)).toEqual(['15:00', '24:00'])
    // The same day, before it was over
    rerender(<Chart claim={claim({ entries, result: { ...result, knownAt: at(17) } })} />)
    expect(texts().slice(3)).toEqual(['15:00', '17:00'])
  })

  it('shows a number from when it was made, not from when the server got it', async () => {
    const late = { ...entry(1, 1, '2026-12-11', 4000), madeAt: time('2026-12-01') }
    const result = {
      outcome: 1,
      knownOn: '2026-12-10',
      knownAt: time('2026-12-10'),
      setAt: 1,
      madeAt: null,
    }
    render(<Chart claim={claim({ entries: [late], result })} />)
    expect(texts().slice(3)).toEqual(['1 Dec', '10 Dec'])
    await userEvent.click(screen.getByText('The numbers as a table'))
    expect(screen.getByRole('cell', { name: '1 Dec 2026, 12:00' })).toBeVisible()
  })

  it('has a table with the same numbers, for the outcome that is picked', async () => {
    const outcomes = ['Sun', 'Rain', 'Snow'].map((label, id) => ({ id, label }))
    const entries = [{ ...entry(1, 1, '2026-12-01', 0), probabilities: [5000, 3333, 1667] }]
    render(<Chart claim={claim({ outcomes, entries })} />)
    await userEvent.click(screen.getByText('The numbers as a table'))
    const cells = () => screen.getAllByRole('cell').map(c => c.textContent)
    expect(cells()).toEqual(['1 Dec 2026, 12:00', '50%'])
    await userEvent.click(screen.getByRole('button', { name: 'Snow' }))
    expect(cells()).toEqual(['1 Dec 2026, 12:00', '16.67%'])
    expect(screen.getByRole('table', { name: 'Probability of “Snow”' })).toBeVisible()
    expect(lines()).toEqual(['M34 140H346'])
  })

  it('gives every person a line and a shape of their own, and all numbers at one time', () => {
    render(
      <Chart
        claim={claim({
          participants: [
            { id: 1, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
            { id: 2, kind: 'guest', name: 'Baani', username: null, leftAt: null },
            { id: 3, kind: 'deleted', name: null, username: null, leftAt: null },
          ],
          entries: [
            entry(1, 1, '2026-12-01', 4000),
            entry(2, 2, '2026-12-01', 2000),
            entry(3, 1, '2026-12-11', 7000),
            entry(4, 3, '2026-12-16', 9000),
          ],
        })}
      />
    )
    expect(lines()).toHaveLength(3)
    const shapes = [...chart().querySelectorAll('path:not([fill="none"])')].map(p =>
      p.getAttribute('d')
    )
    expect(new Set(shapes).size).toBe(3)
    expect(screen.queryByText('only you see it')).toBeNull()
    const names = within(screen.getByRole('figure'))
    const person = (name: string) => names.getByText(name).parentElement!.parentElement
    expect(person('You')).toHaveTextContent('You70%')
    expect(person('Deleted account')).toHaveTextContent('90%')

    // The pointer is nearest to 1 Dec
    vi.spyOn(chart(), 'getBoundingClientRect').mockReturnValue({ left: 0, width: 358 } as DOMRect)
    fireEvent.pointerMove(chart(), { clientX: 60 })
    expect(names.getByText('1 Dec 2026, 12:00')).toBeVisible()
    expect(person('You')).toHaveTextContent('You40%')
    expect(person('Baani')).toHaveTextContent('Baani20%')
    expect(person('Deleted account')).not.toHaveTextContent('%')
    // A finger that lifts leaves too, but the user still wants to read
    fireEvent.pointerLeave(chart(), { pointerType: 'touch' })
    expect(names.getByText('1 Dec 2026, 12:00')).toBeVisible()
    fireEvent.pointerLeave(chart(), { pointerType: 'mouse' })
    expect(names.queryByText('1 Dec 2026, 12:00')).toBeNull()
  })

  it('names only people with a number, and says that a late bet counts', () => {
    render(
      <Chart
        claim={claim({
          participants: [
            { id: 1, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
            { id: 2, kind: 'guest', name: 'Baani', username: null, leftAt: null },
          ],
          entries: [
            entry(1, 1, '2026-12-01', 4000),
            { ...entry(2, 1, '2026-12-11', 7000), round: 1 },
            { ...entry(3, 2, '2026-12-11', 2000), round: 1 },
          ],
          rounds: [
            {
              number: 1,
              createdAt: time('2026-12-11'),
              revealedAt: time('2026-12-11'),
              counts: true,
              cancelledAt: null,
              mayCancel: false,
              participants: [],
            },
          ],
          result: {
            outcome: 1,
            knownOn: '2026-12-05',
            knownAt: time('2026-12-05'),
            setAt: 1,
            madeAt: null,
          },
        })}
      />
    )
    expect(lines()).toHaveLength(1)
    expect(screen.getByRole('figure')).not.toHaveTextContent('Baani')
    expect(screen.getByText(/The bet counts all the same/)).toBeVisible()
  })

  it('has hollow marks for what only the user sees of a wager', () => {
    const participants = [1, 2].map(participant => ({
      participant,
      maxBet: 1000,
      brier: null,
      payout: null,
    }))
    render(
      <Chart
        claim={claim({
          participants: [
            { id: 1, kind: 'you', name: 'omar', username: 'omar', leftAt: null },
            { id: 2, kind: 'guest', name: 'Baani', username: null, leftAt: null },
          ],
          rounds: [
            {
              number: 1,
              createdAt: time('2026-12-01'),
              revealedAt: time('2026-12-01'),
              counts: true,
              cancelledAt: null,
              mayCancel: false,
              participants,
            },
          ],
          entries: [
            { ...entry(1, 1, '2026-12-01', 4000), round: 1 },
            { ...entry(2, 2, '2026-12-01', 2000), round: 1 },
            entry(3, 1, '2026-12-11', 7000),
          ],
        })}
      />
    )
    const fills = [...chart().querySelectorAll('path:not([fill="none"])')].map(p =>
      p.getAttribute('fill')
    )
    expect(fills).toEqual(['#257de0', '#ffffff', '#f47230'])
    expect(screen.getByText('only you see it')).toBeVisible()
  })

  it('brings one of many lines to the front, first that of the user', async () => {
    const people = [1, 2, 3, 4, 5].map(id => ({
      ...{ id, kind: id === 2 ? ('you' as const) : ('guest' as const), name: `P${id}` },
      username: null,
      leftAt: null,
    }))
    const entries = people.map(({ id }) => entry(id, id, '2026-12-01', id * 1000))
    render(<Chart claim={claim({ participants: people, entries })} />)
    const strong = () =>
      [...chart().querySelectorAll('g[opacity="1"] path[fill="none"]')].map(p =>
        p.getAttribute('stroke')
      )
    expect(screen.getByRole('button', { name: /^You/ })).toHaveAttribute('aria-pressed', 'true')
    expect(strong()).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /^P5/ }))
    expect(screen.getByRole('button', { name: /^You/ })).toHaveAttribute('aria-pressed', 'false')
    expect(strong()).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: /^P5/ }))
    expect(strong()).toHaveLength(5)
  })

  it('names the rounds in the table, and puts what arrived late where it was made', () => {
    const round = (number: number, cancelledAt: number | null) => ({
      ...{ number, createdAt: 1, revealedAt: 1, counts: true, cancelledAt, mayCancel: false },
      participants: [],
    })
    const entries = [
      { ...entry(1, 1, '2026-12-11', 4000), round: 1 },
      { ...entry(2, 1, '2026-12-12', 7000), round: 2, madeAt: time('2026-12-06') },
    ]
    render(<Chart claim={claim({ entries, rounds: [round(1, null), round(2, 5)] })} />)
    const rows = screen.getAllByRole('row', { hidden: true })
    expect(rows[1]).toHaveTextContent(/6 Dec.*round 2 \(cancelled\)70%/)
    expect(rows[2]).toHaveTextContent(/11 Dec.*round 1/)
  })
})
