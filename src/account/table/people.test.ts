import { describe, expect, it } from 'vitest'
import type { ClaimSummary } from '../claims'
import type { GroupSummary } from '../groups'
import {
  account,
  byRecency,
  everybody,
  fittingGroups,
  groupAtFirst,
  guest,
  isFound,
  seated,
  stranger,
  usualGroup,
  usualTable,
} from './people'

const wager = (others: (string | null)[], usernames: (string | null)[]) =>
  ({ others, usernames }) as ClaimSummary
const group = (
  id: string,
  usernames: string[],
  lastWagerAt: number | null = null
): GroupSummary => ({
  ...{ id, name: id, members: usernames.length + 1, admin: false, usernames, lastWagerAt },
})
const names = (list: { name: string }[]) => list.map(f => f.name).join()

describe('whom the user knows', () => {
  it('starts with the latest wagers, and has everybody once', () => {
    const known = everybody(
      [wager(['Bob B.', 'Nora', null], ['bob', null, null]), wager(['nora'], [null])],
      [
        { name: 'Lea', username: 'lea' },
        { name: 'Bob B.', username: 'bob' },
      ],
      [group('CREW', ['tom', 'lea'])]
    )
    expect(names(known)).toBe('Bob B.,Nora,Lea,tom')
    expect(known.map(f => f.username)).toEqual(['bob', null, 'lea', 'tom'])
  })

  it('puts the members of a group in that order too', () => {
    const [a, b, c] = ['a', 'b', 'c'].map(name => account(name))
    expect(names(byRecency([a, b, c], [c, b]))).toBe('c,b,a')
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
