import { describe, expect, it } from 'vitest'
import type { ClaimSummary } from './claims'
import type { Group } from './groups'
import { startLists, type Item, type Tasks } from './startLists'
import { account } from './table/people'

const claim = (id: string, usernames: string[], rest: Partial<ClaimSummary> = {}) =>
  ({
    ...{ id, text: id, usernames, others: usernames, invited: [], expectedOn: null, result: null },
    ...{
      stakes: usernames.length > 0 ? 'eur' : null,
      proposals: [],
      waiting: false,
      left: false,
      seenBy: null,
    },
    ...rest,
  }) as unknown as ClaimSummary
const known = (knownOn: string) => ({ result: { knownOn } }) as Partial<ClaimSummary>
const LATER = Date.now() / 1000 + 1000
const from = (username: string) => ({
  id: 1,
  inviter: { name: username, username },
  expiresAt: LATER,
})

const listsOf = (rest: {
  tasks?: Partial<Tasks>
  wagers?: ClaimSummary[]
  predictions?: ClaimSummary[]
  group?: Group
  chosen?: string[]
}) =>
  startLists({
    tasks: {
      ...{
        invitations: [],
        groupInvitations: [],
        notices: [],
        rounds: [],
        proposals: [],
        results: [],
      },
      ...{ latest: [], hasClaims: true, payments: {}, ...rest.tasks },
    } as unknown as Tasks,
    wagers: rest.wagers ?? [],
    predictions: rest.predictions ?? [],
    group: rest.group ?? null,
    chosen: (rest.chosen ?? []).map(name => account(name)),
  })
const ids = (items: Item[]) => items.map(({ id }) => id).join()

const DUE = claim('due', ['ben'], { expectedOn: '2020-01-01' })
const ASKED = claim('asked', ['zoe'], {
  proposals: [{ kind: 'result', disputed: false, voted: false }],
})

describe('the lists of the start page', () => {
  it('have each claim once: to do, open or with a result', () => {
    const disputed = claim('disputed', ['ben'], {
      ...known('2026-01-01'),
      proposals: [{ kind: 'result', disputed: true, voted: true }],
    })
    const { toDo, hiddenToDo, open, results } = listsOf({
      tasks: { results: [DUE], proposals: [ASKED, disputed] },
      wagers: [
        DUE,
        ASKED,
        disputed,
        claim('no day', ['ben']),
        claim('old', ['ben'], known('2025-01-01')),
      ],
      predictions: [
        claim('soon', [], { expectedOn: '2199-01-01' }),
        claim('new', [], known('2026-01-01')),
      ],
    })
    expect([ids(toDo.due.map(c => ({ id: c.id, claim: c }))), toDo.asked[0].id]).toEqual([
      'due',
      'asked',
    ])
    expect(ids(open.items)).toBe('soon,no day,disputed')
    expect(ids(results.items)).toBe('new,old')
    expect([hiddenToDo, open.hidden, results.hidden]).toEqual([0, 0, 0])
  })

  it('say how many are not with those who are chosen', () => {
    const { toDo, hiddenToDo, open, results } = listsOf({
      tasks: {
        ...{ results: [DUE], proposals: [ASKED] },
        ...({ invitations: [from('ben'), from('zoe')] } as Partial<Tasks>),
      },
      wagers: [
        claim('a', ['ben', 'zoe']),
        claim('b', ['zoe']),
        claim('c', ['zoe'], known('2026-01-01')),
      ],
      predictions: [claim('alone', [])],
      chosen: ['ben'],
    })
    expect([toDo.due.length, toDo.asked.length, toDo.invitations.length]).toEqual([1, 0, 1])
    expect(hiddenToDo).toBe(2)
    expect([ids(open.items), open.hidden]).toEqual(['a', 2])
    expect([ids(results.items), results.hidden]).toEqual(['', 1])
  })

  it('say it at the table of a group too, but hide nothing there that the user has to do', () => {
    const people = (...names: string[]) => names.map(username => ({ kind: 'account', username }))
    const group = {
      members: [{ username: 'ben' }],
      shared: [
        { id: 'theirs', expectedOn: null, result: null, wager: { people: people('ben', 'kim') } },
      ],
    } as unknown as Group
    const { hiddenToDo, open } = listsOf({
      tasks: { proposals: [ASKED] },
      wagers: [claim('a', ['ben']), claim('b', ['zoe'])],
      group,
    })
    expect(hiddenToDo).toBe(0)
    expect([ids(open.items), open.hidden]).toEqual(['a,theirs', 1])
  })
})
