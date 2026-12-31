import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid'
import type { MouseEvent, ReactNode } from 'react'
import PayoutAmount from '../components/PayoutAmount'
import Link from '../Link'
import { listOf, t, translated, type Text } from '../i18n'
import {
  betOf,
  choose,
  dayOfRow,
  valuesOf,
  type Query,
  type Row,
  type Sort,
  type Value,
} from './claimQuery'
import { DELETED, formatDay, inWords, resultInWords } from './claims'
import DueBadge from './DueBadge'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
import { SeenByIcon } from './SeenBy'
import { againstGuess, blindGuess, comparedToGuess, formatScore } from './score'

interface Column {
  sort: Sort
  name: Text
  /** Null: nothing to say. A column in which no row says something is not there. */
  cell: (row: Row) => ReactNode
  /** For what is short and should stay in one line */
  short?: boolean
}

/** Above zero is good. The number itself says the same. */
const colorOf = (n: number) => (n > 0 ? 'text-green-800' : n < 0 ? 'text-red-800' : '')

const COLUMNS: Column[] = [
  {
    sort: 'with',
    name: 'People',
    cell: row => {
      if (row.people.length === 0 && !row.waiting && !row.state) return null
      const ready = row.people.slice(0, row.people.length - row.invited.length)
      return (
        <>
          {ready.length > 0 && (
            <p>{listOf(ready.map(p => p.name ?? p.username ?? translated(DELETED)))}</p>
          )}
          {row.waiting && (
            <p className="font-medium text-gray-900">
              {row.invited.length > 0
                ? t('Waiting for {names}', { names: listOf(row.invited) })
                : t('Waiting for others to answer')}
            </p>
          )}
          {row.state && <ProposalBadge state={row.state} />}
        </>
      )
    },
  },
  {
    sort: 'day',
    name: 'Day',
    short: true,
    cell: row => {
      const day = dayOfRow(row)
      return (
        day && (
          <span title={row.result ? t('Result known') : t('Result expected')}>
            {formatDay(day)} {row.isDue && <DueBadge />}
          </span>
        )
      )
    },
  },
  {
    sort: 'result',
    name: 'Result',
    cell: ({ outcomes, result }) =>
      result && (
        <span className="font-medium text-gray-900">{resultInWords(outcomes, result)}</span>
      ),
  },
]

interface ValueColumn {
  value: Value
  /** For the user without a comparison, and below the name of somebody */
  own: Text
  name: Text
  cell: (values: NonNullable<ReturnType<typeof valuesOf>>, row: Row) => ReactNode
}

const VALUE_COLUMNS: ValueColumn[] = [
  {
    value: 'numbers',
    own: 'You say',
    name: 'Number',
    cell: ({ numbers }, { outcomes }) => inWords(outcomes, numbers) || null,
  },
  {
    value: 'score',
    own: 'Your score',
    name: 'Score',
    cell: ({ score }, { outcomes }) => {
      if (score === null) return null
      const guess = blindGuess(outcomes.length)
      return (
        <span
          title={comparedToGuess(score, guess)}
          className={`font-medium ${colorOf(-againstGuess(score, guess))}`}
        >
          {formatScore(score)}
        </span>
      )
    },
  },
  {
    value: 'payout',
    own: 'You win or lose',
    name: 'Won or lost',
    cell: ({ payout }, { stakes }) =>
      payout !== null && stakes !== null ? (
        <span className={`font-medium ${colorOf(payout)}`}>
          <PayoutAmount amount={payout / 100} stakes={stakes} />
        </span>
      ) : null,
  },
]

/** What one click on the head of a column does: up, down, and back to the newest first. */
function nextSort(query: Query, sort: Sort, of: string | null): Query {
  if (query.sort !== sort || query.of !== of) return choose(query, { sort, of, down: false })
  return query.down
    ? choose(query, { sort: null, of: null, down: false })
    : choose(query, { down: true })
}

const CELL = 'px-3 py-3 lg:px-4'
/** Between two people */
const EDGE = 'border-l border-gray-300'
const NOTHING = <span className="text-gray-600">–</span>

/** Everything that was found, where there is room for columns. A list shows the same on a phone. */
export default function ClaimTable({
  rows,
  query,
  open,
  onOpen,
  onQuery,
}: {
  rows: Row[]
  query: Query
  /** The id of the row that is shown beside the table */
  open: string | null
  onOpen: (id: string) => void
  onQuery: (query: Query) => void
}) {
  const isCompared = query.show.length > 0
  const columns = COLUMNS.filter(({ cell }) => rows.some(row => cell(row) !== null))
  const cellOf = (row: Row, who: string | null, { cell }: ValueColumn) => {
    const values = valuesOf(row, who, isCompared)
    return values && cell(values, row)
  }
  const chosen = VALUE_COLUMNS.filter(c => !query.columns || query.columns.includes(c.value))
  const people = [null, ...query.show].map(who => ({
    who,
    name: who === null ? t('You') : nameOf(rows, who),
    // Beside others, everybody has the same columns
    columns: isCompared
      ? chosen
      : chosen.filter(c => rows.some(row => cellOf(row, who, c) !== null)),
  }))
  const head = (sort: Sort, name: Text, of: string | null = null, whose = '', edge = '') => {
    const isSorted = query.sort === sort && query.of === of
    const Icon = query.down ? ChevronDownIcon : ChevronUpIcon
    return (
      <th
        key={`${sort} ${of}`}
        scope="col"
        aria-sort={isSorted ? (query.down ? 'descending' : 'ascending') : undefined}
        className={`p-0 align-bottom whitespace-nowrap ${edge} ${sort === 'claim' && !isCompared ? 'w-2/5' : ''}`}
      >
        <button
          type="button"
          aria-label={whose ? `${t(name)}: ${whose}` : undefined}
          onClick={() => onQuery(nextSort(query, sort, of))}
          className="flex min-h-10 w-full items-center gap-1 px-3 text-left font-semibold hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset lg:px-4"
        >
          {t(name)}
          {isSorted && <Icon aria-hidden="true" className="size-4" />}
        </button>
      </th>
    )
  }
  const totals = people.map(({ who }) => totalsOf(rows, who, isCompared))
  const hasTotals = totals.some(({ scored, payouts }) => scored > 0 || payouts.size > 0)
  return (
    <div
      // Beside others, only as wide as the columns need
      className={`overflow-x-auto rounded-2xl border border-gray-200 bg-white ${isCompared ? 'mx-auto w-fit max-w-full min-w-[min(100%,68rem)]' : ''}`}
    >
      <table className="w-full text-left text-sm text-gray-700">
        <caption className="sr-only">{t('Wagers and predictions')}</caption>
        <thead className="border-b border-gray-200 bg-gray-100 text-xs text-gray-900">
          {isCompared && (
            <tr>
              <td colSpan={1 + columns.length} />
              {people.map(({ who, name, columns }) => (
                <th
                  key={who}
                  scope="colgroup"
                  colSpan={columns.length}
                  className={`max-w-60 truncate px-3 pt-2 text-sm font-semibold lg:px-4 ${EDGE}`}
                >
                  {name}
                </th>
              ))}
            </tr>
          )}
          <tr>
            {head('claim', 'Claim')}
            {columns.map(({ sort, name }) => head(sort, name))}
            {people.map(({ who, name, columns }) =>
              columns.map((c, i) =>
                isCompared
                  ? head(c.value, c.name, who, name, i === 0 ? EDGE : '')
                  : head(c.value, c.own)
              )
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map(row => (
            <tr
              key={row.id}
              onClickCapture={e => showBeside(e, row.id, open, onOpen)}
              onClick={followLink}
              // The focus moves with the keys, and what is beside the table follows
              onFocus={() => open && open !== row.id && onOpen(row.id)}
              aria-current={row.id === open || undefined}
              className="cursor-pointer align-top focus-within:bg-blue-50 hover:bg-gray-50 aria-current:bg-blue-100"
            >
              <th scope="row" className="p-0 font-medium">
                <Link
                  to="claims"
                  suffix={`/${row.id}`}
                  className={`block min-w-40 px-3 py-3 wrap-anywhere text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset lg:px-4 ${isCompared ? 'max-w-96' : ''}`}
                >
                  <span className="line-clamp-3">{row.text}</span>
                  {(!row.isWager || row.seenBy) && (
                    <span className="flex items-center gap-1.5">
                      {!row.isWager && <KindBadge isWager={false} />}
                      <SeenByIcon by={row.seenBy} />
                    </span>
                  )}
                </Link>
              </th>
              {columns.map(({ sort, cell, short }) => (
                <td key={sort} className={CELL}>
                  {/* Without a least width, a narrow column breaks after each letter */}
                  <div className={short ? 'whitespace-nowrap' : 'min-w-24 wrap-anywhere'}>
                    {cell(row) ?? NOTHING}
                  </div>
                </td>
              ))}
              {people.map(({ who, columns }) =>
                columns.map((c, i) => (
                  <td
                    key={`${who} ${c.value}`}
                    className={`${CELL} ${isCompared && i === 0 ? EDGE : ''}`}
                  >
                    <div
                      className={
                        c.value === 'numbers' ? 'min-w-24 wrap-anywhere' : 'whitespace-nowrap'
                      }
                    >
                      {cellOf(row, who, c) ?? NOTHING}
                    </div>
                  </td>
                ))
              )}
            </tr>
          ))}
        </tbody>
        {hasTotals && (
          <tfoot className="border-t-2 border-gray-300 bg-gray-50 align-top text-gray-900">
            <tr>
              <th scope="row" colSpan={1 + columns.length} className={`font-semibold ${CELL}`}>
                {t('All of these together')}
              </th>
              {people.map(({ who, columns }, p) =>
                columns.map((c, i) => (
                  <td
                    key={`${who} ${c.value}`}
                    className={`whitespace-nowrap ${CELL} ${isCompared && i === 0 ? EDGE : ''}`}
                  >
                    <Total value={c.value} totals={totals[p]} />
                  </td>
                ))
              )}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}

/** As the wagers call somebody, who is in the search by username */
const nameOf = (rows: Row[], who: string) => {
  for (const row of rows) {
    const bet = betOf(row, who)
    if (bet?.name) return bet.name
  }
  return who
}

interface Totals {
  scored: number
  score: number
  won: number
  lost: number
  /** By unit */
  payouts: Map<string, number>
}

function totalsOf(rows: Row[], who: string | null, isCompared: boolean): Totals {
  const totals: Totals = { scored: 0, score: 0, won: 0, lost: 0, payouts: new Map() }
  for (const row of rows) {
    const { score = null, payout = null } = valuesOf(row, who, isCompared) ?? {}
    if (score !== null) {
      totals.scored++
      totals.score += score
    }
    if (payout !== null && row.stakes !== null) {
      if (payout > 0) totals.won++
      if (payout < 0) totals.lost++
      totals.payouts.set(row.stakes, (totals.payouts.get(row.stakes) ?? 0) + payout)
    }
  }
  return totals
}

function Total({ value, totals }: { value: Value; totals: Totals }) {
  const { scored, score, won, lost, payouts } = totals
  if (value === 'score' && scored > 0) {
    return (
      <>
        <p className="font-semibold">{formatScore(score / scored)}</p>
        <p className="text-xs text-gray-700">{t('average of {n}', { n: scored })}</p>
      </>
    )
  }
  if (value === 'payout' && payouts.size > 0) {
    return (
      <>
        {[...payouts].map(([stakes, sum]) => (
          <p key={stakes} className={`font-semibold ${colorOf(sum)}`}>
            <PayoutAmount amount={sum / 100} stakes={stakes} />
          </p>
        ))}
        <p className="text-xs text-gray-700">{t('{won} won, {lost} lost', { won, lost })}</p>
      </>
    )
  }
  return null
}

/**
 * A click shows the row beside the table, never its page: that has a link there. Only the enter key on the row that is
 * already open goes on to the page, so that the keyboard has a short way too.
 */
function showBeside(
  event: MouseEvent<HTMLTableRowElement>,
  id: string,
  open: string | null,
  onOpen: (id: string) => void
): void {
  const { button, ctrlKey, metaKey, shiftKey, altKey } = event
  if (button !== 0 || ctrlKey || metaKey || shiftKey || altKey) return // a new tab
  if (window.getSelection()?.toString()) return
  const isKey = event.detail === 0
  if (isKey && id === open) return
  event.preventDefault()
  event.stopPropagation()
  event.currentTarget.querySelector('a')!.focus()
  if (id !== open) onOpen(id)
}

/** A new tab from anywhere in the row, not only from the link in it */
function followLink(event: MouseEvent<HTMLTableRowElement>): void {
  const isOnLink = (event.target as Element).closest('a') !== null
  if (isOnLink || window.getSelection()?.toString()) return
  const { ctrlKey, metaKey, shiftKey } = event
  event.currentTarget.querySelector('a')!.dispatchEvent(
    new window.MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey,
      metaKey,
      shiftKey,
    })
  )
}
