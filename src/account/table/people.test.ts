import { describe, expect, it } from 'vitest'
import type { ClaimSummary } from '../claims'
import type { GroupSummary } from '../groups'
import {
  account,
  everybody,
  fittingGroups,
  groupAtFirst,
  guest,
  inOrderOf,
  isFound,
  seated,
  stranger,
  usualGroup,
  usualTable,
} from './people'

const DAY = 24 * 60 * 60
const wager = (others: (string | null)[], usernames: (string | null)[], daysAgo = 0) =>
  ({
    others,
    usernames,
    invited: [],
    updatedAt: 1_800_000_000 - daysAgo * DAY,
  }) as Partial<ClaimSummary> as ClaimSummary
const group = (
  id: string,
  usernames: string[],
  lastWagerAt: number | null = null
): GroupSummary => ({
  ...{
    id,
    name: id,
    members: usernames.length + 1,
    admin: false,
    usernames,
    names: usernames,
    lastWagerAt,
  },
})
const names = (list: { name: string }[]) => list.map(f => f.name).join()

describe('whom the user knows', () => {
  it('starts with people from wagers, and has everybody once', () => {
    const known = everybody(
      [wager(['Bob B.', 'Nora', null], ['bob', null, null]), wager(['nora'], [null])], // twice
      [
        { name: 'Lea', username: 'lea' },
        { name: 'Bob B.', username: 'bob' },
      ],
      [group('CREW', ['tom', 'lea'])]
    )
    expect(names(known)).toBe('Nora,Bob B.,Lea,tom')
    expect(known.map(f => f.username)).toEqual([null, 'bob', 'lea', 'tom'])
  })

  it('calls people by their display names, also if they have only been invited', () => {
    const waits = { ...wager([], []), invited: [{ name: 'Tom', username: 'tom' }] }
    const crew = { ...group('CREW', ['tom', 'lea']), names: ['Tom', 'Lea B.'] }
    expect(names(everybody([waits], [], []))).toBe('Tom')
    expect(names(everybody([], [], [crew]))).toBe('Tom,Lea B.')
  })

  it('puts a regular partner before somebody new', () => {
    const five = Array.from({ length: 5 }, () => wager(['Bob'], ['bob'], 90)) // 2.5 now
    const twice = [wager(['Lea'], ['lea'], 1), wager(['Lea'], ['lea'], 2)]
    const all = [wager(['Tom'], ['tom']), ...twice, ...five]
    expect(names(everybody(all, [], []))).toBe('Bob,Lea,Tom')
    // Two years later nothing has changed, but one new wager weighs more than all old ones
    expect(names(everybody([wager(['Tom'], ['tom'], -730), ...twice, ...five], [], []))).toBe(
      'Tom,Bob,Lea'
    )
  })

  it('has the latest first of those with as many wagers', () => {
    const all = [wager(['Tom'], ['tom'], 5), wager(['Lea'], ['lea'], 4), wager(['Nora'], [null], 5)]
    expect(names(everybody(all, [], []))).toBe('Lea,Tom,Nora')
  })

  it('puts the members of a group in that order too', () => {
    const [a, b, c] = ['a', 'b', 'c'].map(name => account(name))
    expect(names(inOrderOf([c, b], [a, b, c]))).toBe('c,b,a')
  })

  it('finds names by the beginning of each word, without accents', () => {
    expect(isFound('jur', 'Jürgen')).toBe(true)
    expect(isFound('kl', 'Bob Kling')).toBe(true)
    expect(isFound('ob', 'Bob')).toBe(false)
    expect(isFound('', 'Bob')).toBe(true)
  })
})

describe('the seats', () => {
  const many = Array.from({ length: 12 }, (_, i) => account(`p${i}`))

  it('are enough for a few people', () => {
    expect(seated(many.slice(0, 8), [], 8)).toEqual({ seats: many.slice(0, 8), more: 0 })
  })

  it('leave one place for the others if there are more', () => {
    const { seats, more } = seated(many, [], 8)
    expect(names(seats)).toBe('p0,p1,p2,p3,p4,p5,p6')
    expect(more).toBe(5)
  })

  it('always have one for whoever is chosen, also for a stranger', () => {
    const nora = guest('Nora')
    const { seats, more } = seated(many, [many[6], many[10], nora], 8)
    expect(names(seats)).toBe('p0,p1,p2,p3,Nora,p10,p6')
    expect(more).toBe(6)
  })
})

describe('the groups that see a wager', () => {
  const crew = group('CREW', ['bob', 'lea'], 10)
  const flat = group('FLAT', ['bob', 'tom'], 20)
  const all = [crew, flat, group('ALONE', [])]

  it('are those with everybody in it who has an account', () => {
    expect(fittingGroups(all, [account('bob')])).toEqual([crew, flat])
    expect(fittingGroups(all, [account('bob'), account('lea'), guest('Nora')])).toEqual([crew])
    expect(fittingGroups(all, [account('lea'), account('tom')])).toEqual([])
    expect(fittingGroups(all, [guest('Nora')])).toEqual(all)
  })

  it('start with one, if it is clear who is in it', () => {
    const bob = account('bob')
    expect(groupAtFirst(all, [bob], 'everyone')).toBe(flat)
    expect(groupAtFirst(all, [bob], 'CREW')).toBe(crew)
    // Somebody from outside: the group sees nothing unless the user wants that
    expect(groupAtFirst(all, [bob, guest('Nora')], 'CREW')).toBeUndefined()
    expect(groupAtFirst(all, [guest('Nora')], 'CREW')).toBeUndefined()
    expect(groupAtFirst(all, [bob, account('tom')], 'CREW')).toBeUndefined()
    expect(groupAtFirst(all, [guest('Nora')], 'everyone')).toBeUndefined()
    expect(groupAtFirst(all, [bob, stranger('link', 'Zoe')], 'CREW')).toBeUndefined()
  })

  it('prefer that of the table, then the one of the last wager', () => {
    expect(usualGroup([crew, flat], 'CREW')).toBe(crew)
    expect(usualGroup([crew, flat], 'everyone')).toBe(flat)
    expect(usualGroup([], 'CREW')).toBeUndefined()
    expect(usualTable(all)).toBe('FLAT')
    expect(usualTable([])).toBe('everyone')
  })
})
