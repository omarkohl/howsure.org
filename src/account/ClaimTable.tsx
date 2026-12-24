import { useId, type MouseEvent, type ReactNode } from 'react'
import PayoutAmount from '../components/PayoutAmount'
import Link from '../Link'
import { isDue } from './claimList'
import { DELETED, formatDay, inWords, percent, resultInWords, type ClaimSummary } from './claims'
import { dayOf, today } from './days'
import DueBadge from './DueBadge'
import KindBadge from './KindBadge'
import { againstGuess, blindGuess, comparedToGuess, formatScore } from './score'

interface Column {
  name: string
  cell: (claim: ClaimSummary) => ReactNode
  /** For what is short and should stay in one line */
  short?: boolean
}

const KIND: Column = {
  name: 'Kind',
  short: true,
  cell: ({ stakes }) => <KindBadge isWager={stakes !== null} />,
}
const NUMBERS: Column = { name: 'My numbers', cell: claim => <Numbers claim={claim} /> }
const WITH: Column = {
  name: 'With',
  cell: ({ others }) => others.map(name => name ?? DELETED).join(', '),
}
const EXPECTED: Column = {
  name: 'Result expected',
  short: true,
  cell: claim =>
    claim.expectedOn && (
      <>
        {formatDay(claim.expectedOn)} {isDue(claim, today()) && <DueBadge />}
      </>
    ),
}
const CHANGED: Column = {
  name: 'Last changed',
  short: true,
  cell: ({ updatedAt }) => formatDay(dayOf(updatedAt)),
}
const RESULT: Column = {
  name: 'Result',
  cell: ({ outcomes, result }) => (
    <span className="font-medium text-gray-900">{result && resultInWords(outcomes, result)}</span>
  ),
}
const KNOWN: Column = {
  name: 'Known since',
  short: true,
  cell: ({ result }) => result && formatDay(result.knownOn),
}
/** Above zero is good. The number itself says the same. */
const colorOf = (n: number) => (n > 0 ? 'text-green-800' : n < 0 ? 'text-red-800' : '')
const SCORE: Column = {
  name: 'My score',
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
}
const PAYOUT: Column = {
  name: 'I win or lose',
  short: true,
  cell: ({ payout, stakes }) =>
    payout !== null && (
      <span className={`font-medium ${colorOf(payout)}`}>
        <PayoutAmount amount={payout / 100} stakes={stakes!} />
      </span>
    ),
}

function columnsFor(wagers: boolean, finished: boolean): Column[] {
  if (wagers)
    return finished ? [WITH, NUMBERS, RESULT, SCORE, PAYOUT, KNOWN] : [WITH, NUMBERS, EXPECTED]
  return finished ? [NUMBERS, RESULT, SCORE, KNOWN] : [NUMBERS, EXPECTED, CHANGED]
}

/** One of the lists, where there is room for columns. `ClaimRows` shows the same on a phone. */
export default function ClaimTable({
  claims,
  wagers,
  finished,
}: {
  claims: ClaimSummary[]
  wagers: boolean
  finished: boolean
}) {
  const columns = columnsFor(wagers, finished)
  return (
    <Table
      name={`${finished ? 'Finished' : 'Open'} ${wagers ? 'wagers' : 'predictions'}`}
      columns={columns}
    >
      <tbody className="divide-y divide-gray-200">
        <Rows claims={claims} columns={columns} />
      </tbody>
    </Table>
  )
}

export interface ClaimGroup {
  title: string
  hint?: string
  claims: ClaimSummary[]
}

/** Open claims of both kinds, in groups with a title each. */
export function GroupedTable({ groups }: { groups: ClaimGroup[] }) {
  const id = useId()
  const columns = [KIND, NUMBERS, WITH, EXPECTED]
  return (
    <Table name="My open predictions and wagers" columns={columns}>
      {groups.map(({ title, hint, claims }, i) => (
        <tbody
          key={title}
          aria-labelledby={`${id}-${i}`}
          className="divide-y divide-gray-200 border-t border-gray-200 first-of-type:border-t-0"
        >
          <tr>
            <th scope="rowgroup" colSpan={columns.length + 1} className="px-3 pt-5 pb-2 lg:px-4">
              <span id={`${id}-${i}`} className="text-base font-semibold text-gray-900">
                {title}
              </span>
              {hint && <span className="block font-normal text-gray-600">{hint}</span>}
            </th>
          </tr>
          <Rows claims={claims} columns={columns} />
        </tbody>
      ))}
    </Table>
  )
}

function Table({
  name,
  columns,
  children,
}: {
  name: string
  columns: Column[]
  children: ReactNode
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full text-left text-sm text-gray-700">
        <caption className="sr-only">{name}</caption>
        <thead className="border-b border-gray-200 bg-gray-100 text-xs text-gray-700">
          <tr>
            {['Claim', ...columns.map(c => c.name)].map(name => (
              <th
                key={name}
                scope="col"
                className="px-3 py-2 font-medium whitespace-nowrap lg:px-4"
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        {children}
      </table>
    </div>
  )
}

function Rows({ claims, columns }: { claims: ClaimSummary[]; columns: Column[] }) {
  return claims.map(claim => (
    <tr
      key={claim.id}
      onClick={followLink}
      className="cursor-pointer align-top focus-within:bg-blue-50 hover:bg-gray-50"
    >
      <th scope="row" className="w-2/5 p-0 font-medium">
        <Link
          to="claims"
          suffix={`/${claim.id}`}
          className="block min-w-40 px-3 py-3 wrap-anywhere text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset lg:px-4"
        >
          <span className="line-clamp-3">{claim.text}</span>
        </Link>
      </th>
      {columns.map(({ name, cell, short }) => (
        <td key={name} className="px-3 py-3 lg:px-4">
          {/* Without a least width, a narrow column breaks after each letter */}
          <div className={short ? 'whitespace-nowrap' : 'min-w-24 wrap-anywhere'}>
            {cell(claim) || <span className="text-gray-600">–</span>}
          </div>
        </td>
      ))}
    </tr>
  ))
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

/** With two outcomes also as a bar, to compare the rows at a glance. */
function Numbers({ claim: { outcomes, probabilities } }: { claim: ClaimSummary }) {
  const text = inWords(outcomes, probabilities)
  if (outcomes.length > 2) return text
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="hidden h-2 w-16 shrink-0 rounded bg-gray-200 xl:block">
        <span
          className="block h-2 rounded bg-blue-600"
          style={{ width: percent(probabilities[0]) }}
        />
      </span>
      <span className="min-w-0 flex-1">{text}</span>
    </span>
  )
}
