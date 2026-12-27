import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/16/solid'
import type { MouseEvent, ReactNode } from 'react'
import PayoutAmount from '../components/PayoutAmount'
import Link from '../Link'
import { listOf, t, translated, type Text } from '../i18n'
import { choose, dayOfRow, type Query, type Row, type Sort } from './claimQuery'
import { DELETED, formatDay, inWords, resultInWords } from './claims'
import DueBadge from './DueBadge'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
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
      return (
        <>
          {row.people.length > 0 && (
            <p>{listOf(row.people.map(p => p.name ?? p.username ?? translated(DELETED)))}</p>
          )}
          {row.waiting && (
            <p className="font-medium text-gray-900">{t('Waiting for others to answer')}</p>
          )}
          {row.state && <ProposalBadge state={row.state} />}
        </>
      )
    },
  },
  {
    sort: 'numbers',
    name: 'You say',
    cell: ({ outcomes, numbers }) => inWords(outcomes, numbers) || null,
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
  {
    sort: 'score',
    name: 'Your score',
    short: true,
    cell: ({ outcomes, score }) => {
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
    sort: 'payout',
    name: 'You win or lose',
    short: true,
    cell: ({ payout, stakes }) =>
      payout !== null && stakes !== null ? (
        <span className={`font-medium ${colorOf(payout)}`}>
          <PayoutAmount amount={payout / 100} stakes={stakes} />
        </span>
      ) : null,
  },
]

/** What one click on the head of a column does: up, down, and back to the newest first. */
function nextSort(query: Query, sort: Sort): Query {
  if (query.sort !== sort) return choose(query, { sort, down: false })
  return query.down ? choose(query, { sort: null, down: false }) : choose(query, { down: true })
}

/** Everything that was found, where there is room for columns. A list shows the same on a phone. */
export default function ClaimTable({
  rows,
  query,
  onQuery,
}: {
  rows: Row[]
  query: Query
  onQuery: (query: Query) => void
}) {
  const columns = COLUMNS.filter(({ cell }) => rows.some(row => cell(row) !== null))
  const head = (sort: Sort, name: Text) => {
    const isSorted = query.sort === sort
    const Icon = query.down ? ChevronDownIcon : ChevronUpIcon
    return (
      <th
        key={sort}
        scope="col"
        aria-sort={isSorted ? (query.down ? 'descending' : 'ascending') : undefined}
        className={`p-0 whitespace-nowrap ${sort === 'claim' ? 'w-2/5' : ''}`}
      >
        <button
          type="button"
          onClick={() => onQuery(nextSort(query, sort))}
          className="flex min-h-10 w-full items-center gap-1 px-3 text-left font-semibold hover:bg-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset lg:px-4"
        >
          {t(name)}
          {isSorted && <Icon aria-hidden="true" className="size-4" />}
        </button>
      </th>
    )
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm text-gray-700">
        <caption className="sr-only">{t('Wagers and predictions')}</caption>
        <thead className="border-b border-gray-200 bg-gray-100 text-xs text-gray-900">
          <tr>
            {head('claim', 'Claim')}
            {columns.map(({ sort, name }) => head(sort, name))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {rows.map(row => (
            <tr
              key={row.id}
              onClick={followLink}
              className="cursor-pointer align-top focus-within:bg-blue-50 hover:bg-gray-50"
            >
              <th scope="row" className="p-0 font-medium">
                <Link
                  to="claims"
                  suffix={`/${row.id}`}
                  className="block min-w-40 px-3 py-3 wrap-anywhere text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset lg:px-4"
                >
                  <span className="line-clamp-3">{row.text}</span>
                  {!row.isWager && <KindBadge isWager={false} />}
                </Link>
              </th>
              {columns.map(({ sort, cell, short }) => (
                <td key={sort} className="px-3 py-3 lg:px-4">
                  {/* Without a least width, a narrow column breaks after each letter */}
                  <div className={short ? 'whitespace-nowrap' : 'min-w-24 wrap-anywhere'}>
                    {cell(row) ?? <span className="text-gray-600">–</span>}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The whole row leads to the page, for the mouse. For everything else there is the link in it. */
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
