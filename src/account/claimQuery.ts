import type { ClaimSummary } from './claims'
import type { ProposalState } from './proposals'

/**
 * What the table with everything shows. The filters on the page write the same text that one can type, such as
 * `is:open with:bob rain`. So people can learn it, and the address can hold it.
 */

/** What the table can show for each person */
export const VALUES = ['numbers', 'score', 'payout'] as const
export type Value = (typeof VALUES)[number]

/** What somebody has said in a wager that has started, and what came of it */
export interface Bet {
  isYou: boolean
  name: string | null
  username: string | null
  numbers: number[]
  score: number | null
  payout: number | null
}

/** A claim in the table: a prediction or wager of the user, or one that a group shows them */
export interface Row {
  id: string
  text: string
  isWager: boolean
  /** The user takes part, or has written it down */
  isMine: boolean
  /** Without the user. Null: a deleted account */
  /** Of `people`, the last ones: who has not answered */
  invited: string[]
  people: { name: string | null; username: string | null }[]
  outcomes: ClaimSummary['outcomes']
  /** Of the user. Empty: none, or they are on the page of the claim only */
  numbers: number[]
  expectedOn: string | null
  result: { outcome: number | null; knownOn: string; knownAt?: number } | null
  waiting: boolean
  left: boolean
  state: ProposalState | null
  isDue: boolean
  /** Of the user */
  payout: number | null
  stakes: string | null
  score: number | null
  /** Of all, the user too. Empty before the start and for a prediction */
  bets: Bet[]
  /** Who else can read what the user takes part in. Null also for what a group shows them */
  seenBy: ClaimSummary['seenBy']
  /** Those of the user which see it */
  groups: { id: string; name: string }[]
}

export const STATES = ['open', 'due', 'finished', 'left'] as const
export type RowState = (typeof STATES)[number]
export const KINDS = ['prediction', 'wager'] as const
export type Kind = (typeof KINDS)[number]
export const WHOSE = ['mine', 'others'] as const
export type Whose = (typeof WHOSE)[number]
/** Others than those who take part: whoever has the public link, or a group */
export const READERS = ['public', 'in-group'] as const
export type Readers = (typeof READERS)[number]
export const SORTS = ['claim', 'with', 'numbers', 'day', 'result', 'score', 'payout'] as const
export type Sort = (typeof SORTS)[number]

export interface Query {
  state: RowState | null
  kind: Kind | null
  whose: Whose | null
  /** All of them take part */
  people: string[]
  group: string | null
  /** Both, if both are asked for */
  readers: Readers[]
  /** Only wagers in which this person has said a number, by username or, for a guest, by name */
  about: string | null
  /** Days, or only the beginning of one, such as 2026-09 */
  after: string | null
  before: string | null
  /** Null: the newest first */
  sort: Sort | null
  down: boolean
  /** Whose value the order is about. Null: of the user, or of nobody */
  of: string | null
  /** People beside the user with columns of their own, each by username or, for a guest, by name */
  show: string[]
  /** Which columns each person has. Null: all */
  columns: Value[] | null
  words: string[]
}

export const EVERYTHING: Query = {
  ...{ state: null, kind: null, whose: null, people: [], group: null, readers: [] },
  about: null,
  ...{ after: null, before: null, sort: null, down: false, words: [] },
  ...{ of: null, show: [], columns: null },
}

/** Without case and accents, as one types quickly */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

const oneOf = <T extends string>(all: readonly T[], value: string) => all.find(v => v === value)

/** What one part of the text says. Null if it is only a word. */
function meaning(key: string, value: string, query: Query): Partial<Query> | null {
  const low = value.toLowerCase()
  const isDay = /^\d{4}(-\d\d){0,2}$/.test(value)
  if (key === 'is') {
    const state = oneOf(STATES, low)
    const kind = oneOf(KINDS, low)
    const whose = oneOf(WHOSE, low)
    const readers = oneOf(READERS, low)
    if (readers) return { readers: [...new Set([...query.readers, readers])] }
    return state ? { state } : kind ? { kind } : whose ? { whose } : null
  }
  if (key === 'with' && value) return { people: [...query.people, value] }
  if (key === 'group' && value) return { group: value }
  if (key === 'of' && value) return { about: value }
  if (key === 'after' && isDay) return { after: value }
  if (key === 'before' && isDay) return { before: value }
  if (key === 'sort') {
    const [, minus, name, of] = /^(-?)([a-z]+)(?::(.+))?$/is.exec(value) ?? []
    const sort = oneOf(SORTS, (name ?? '').toLowerCase())
    if (!sort || (of && !oneOf(VALUES, sort))) return null
    return { sort, down: minus === '-', of: of?.trim() || null }
  }
  if (key === 'show' && value) return { show: [...new Set([...query.show, value])] }
  if (key === 'columns') {
    const columns = VALUES.filter(v => low.split(',').includes(v))
    return columns.length > 0 ? { columns } : null
  }
  return null
}

export function parseQuery(text: string): Query {
  let query = EVERYTHING
  // Quotes keep words together, also after a colon. A last one may still be open
  for (const [part] of text.matchAll(/(?:[^\s":]+:)?"[^"]*"?|\S+/g)) {
    const [, key = '', value] = /^(?:([a-z]+):)?(.*)$/is.exec(part)!
    const content = value.replace(/"/g, '').trim()
    const found = key ? meaning(key.toLowerCase(), content, query) : null
    const word = key ? `${key}:${content}` : content
    if (found) query = { ...query, ...found }
    else if (word) query = { ...query, words: [...query.words, word] }
  }
  return query
}

const quoted = (text: string) => (/\s/.test(text) ? `"${text}"` : text)

export const formatQuery = (query: Query): string =>
  [
    ...[query.state, query.kind, query.whose].flatMap(v => (v ? [`is:${v}`] : [])),
    ...query.readers.map(v => `is:${v}`),
    ...query.people.map(name => `with:${quoted(name)}`),
    ...(query.group ? [`group:${quoted(query.group)}`] : []),
    ...(query.about ? [`of:${quoted(query.about)}`] : []),
    ...(query.after ? [`after:${query.after}`] : []),
    ...(query.before ? [`before:${query.before}`] : []),
    ...(query.sort
      ? [`sort:${quoted(`${query.down ? '-' : ''}${query.sort}${query.of ? `:${query.of}` : ''}`)}`]
      : []),
    ...query.show.map(name => `show:${quoted(name)}`),
    ...(query.columns ? [`columns:${query.columns.join()}`] : []),
    ...query.words.map(quoted),
  ].join(' ')

export const choose = (query: Query, change: Partial<Query>): Query => ({ ...query, ...change })

/** The day that a row is about: when the result was known, else when it is expected */
export const dayOfRow = ({ result, expectedOn }: Row) => result?.knownOn ?? expectedOn

const isIn: Record<RowState, (row: Row) => boolean> = {
  open: row => row.result === null,
  due: row => row.isDue,
  finished: row => row.result !== null,
  left: () => true,
}

/** Whether a word of the name begins like that */
const isNamed = (search: string, name: string | null) =>
  name !== null && ` ${plain(name)}`.includes(` ${plain(search)}`)

const isReadBy: Record<Readers, (row: Row) => boolean> = {
  public: row => row.seenBy === 'public',
  // `seenBy` names only the widest circle
  'in-group': row => row.seenBy === 'groups' || row.groups.length > 0,
}

export function matchesQuery(row: Row, query: Query): boolean {
  const { state, kind, whose, people, group, readers, about, after, before, words } = query
  const day = dayOfRow(row)
  const content = plain(
    [row.text, ...row.outcomes.map(o => o.label), ...row.people.map(p => p.name ?? '')].join('\n')
  )
  return (
    // What the user has left is only where they look for it
    (row.left ? state === 'left' : state !== 'left') &&
    (state === null || isIn[state](row)) &&
    (kind === null || row.isWager === (kind === 'wager')) &&
    (whose === null || row.isMine === (whose === 'mine')) &&
    people.every(n => row.people.some(p => isNamed(n, p.name) || isNamed(n, p.username))) &&
    (group === null || row.groups.some(g => plain(g.name) === plain(group))) &&
    readers.every(r => isReadBy[r](row)) &&
    (about === null || betOf(row, about) !== null) &&
    (after === null || (day !== null && day >= after)) &&
    (before === null || (day !== null && day < before)) &&
    words.every(word => content.includes(plain(word)))
  )
}

/** How `show:` and the order call somebody */
export const keyOf = ({ username, name }: Pick<Bet, 'name' | 'username'>) => username ?? name ?? ''

export const betOf = (row: Row, who: string) =>
  row.bets.find(b => !b.isYou && plain(keyOf(b)) === plain(who)) ?? null

/** The values of one person in a row. Null: they have no part in it, or it has not started. */
export function valuesOf(
  row: Row,
  who: string | null,
  isCompared: boolean
): Omit<Bet, 'name' | 'username' | 'isYou'> | null {
  if (who === null) {
    // The score of the user counts all their numbers. Beside others, only those of the wager are fair
    return (isCompared && row.bets.find(b => b.isYou)) || (row.isMine ? row : null)
  }
  return betOf(row, who)
}

/** Rows without a value come last, whatever the direction. */
const VALUE: Record<Sort, (row: Row) => string | number | null> = {
  claim: row => plain(row.text),
  with: row => row.people.map(p => plain(p.name ?? '')).join() || null,
  numbers: row => row.numbers[0] ?? null,
  day: dayOfRow,
  result: row => row.outcomes.find(o => o.id === row.result?.outcome)?.label ?? null,
  score: row => row.score,
  payout: row => row.payout,
}

export function sorted<R extends Row>(rows: R[], { sort, down, of, show }: Query): R[] {
  if (!sort) return rows
  const kind = oneOf(VALUES, sort)
  const value = (row: Row) => {
    if (!kind || (!of && show.length === 0)) return VALUE[sort](row)
    const values = valuesOf(row, of, true)
    return kind === 'numbers' ? (values?.numbers[0] ?? null) : (values?.[kind] ?? null)
  }
  return [...rows].sort((a, b) => {
    const [x, y] = [value(a), value(b)]
    if (x === y) return 0
    if (x === null || y === null) return x === null ? 1 : -1
    const order =
      typeof x === 'string' && typeof y === 'string' ? x.localeCompare(y) : x < y ? -1 : 1
    return down ? -order : order
  })
}
