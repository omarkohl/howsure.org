import { useRef, useState } from 'react'
import { plural, t } from '../i18n'
import Link from '../Link'
import ClaimDrawer from './ClaimDrawer'
import ClaimKeys from './ClaimKeys'
import { choose, EVERYTHING, formatQuery, matchesQuery, sorted, type Query } from './claimQuery'
import { ClaimRow } from './ClaimRows'
import Filters from './Filters'
import ClaimTable from './ClaimTable'
import { CopyNote } from './notes'
import QuickEntry from './QuickEntry'
import type { FullRow } from './rows'
import { SharedRow } from './SharedClaims'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from '../ui'
import { useFitsColumns, useFitsTable } from './useMinWidth'
import { hashOfQuery, useQuery } from './useQuery'
import { useRows } from './useRows'

/** One table with all predictions and wagers: those of the user, and those that their groups can see. */
export default function ClaimsPage() {
  const { text, query, type, choose: show } = useQuery()
  const searchRef = useRef<HTMLInputElement>(null)
  const { rows, groups, mine, shared } = useRows()
  const [predictions, wagers] = mine
  const change = (what: Partial<Query>) => show(choose(query, what))
  useShortcuts([
    {
      keys: '/',
      label: t('Search'),
      run: () => {
        searchRef.current?.focus()
        searchRef.current?.select()
      },
    },
    { keys: 'a', label: t('All'), run: () => change({ state: null, kind: null, whose: null }) },
    { keys: 'o', label: t('Open ones'), run: () => change({ state: 'open' }) },
    { keys: 'd', label: t('Those whose result is due'), run: () => change({ state: 'due' }) },
    { keys: 'f', label: t('Finished ones'), run: () => change({ state: 'finished' }) },
    { keys: 'p', label: t('Only predictions'), run: () => change({ kind: 'prediction' }) },
    { keys: 'w', label: t('Only wagers'), run: () => change({ kind: 'wager' }) },
  ])
  const failed = mine.find(({ error }) => error)
  const isLoading = mine.some(({ data, error }) => !data && !error)
  return (
    <Page title={t('Wagers and predictions')} wide>
      <QuickEntry />
      <Filters {...{ text, query, rows, groups, searchRef }} onType={type} onChange={change} />
      {failed && (
        <div className="mt-6 space-y-3">
          <ErrorText>{failed.error}</ErrorText>
          <Button
            onClick={() => {
              mine.forEach(({ retry }) => retry())
              shared.retry()
            }}
          >
            {t('Try again')}
          </Button>
        </div>
      )}
      <CopyNote {...(wagers.copiedAt === null ? predictions : wagers)} />
      {isLoading ? (
        <p className="mt-6 text-gray-600">{t('Loading…')}</p>
      ) : (
        // One of the two is better than nothing, for example without a connection
        (rows.length > 0 || !failed) && (
          <Found
            {...{ rows, query }}
            onQuery={show}
            onClear={() => {
              show(EVERYTHING)
              searchRef.current?.focus() // the button is gone
            }}
          />
        )
      )}
      {shared.error && (
        <p className="mt-4 text-sm text-gray-700">
          {t('What only your groups can see is missing here at the moment.')}
        </p>
      )}
    </Page>
  )
}

/** The statistics are about finished ones only, and have no order */
const NO_STATE = {
  ...{ state: null, whose: null, sort: null, down: false },
  ...{ of: null, show: [], columns: null },
}

function Found({
  rows,
  query,
  onQuery,
  onClear,
}: {
  rows: FullRow[]
  query: Query
  onQuery: (query: Query) => void
  onClear: () => void
}) {
  const fitsTable = useFitsTable()
  const fitsDrawer = useFitsColumns()
  const [open, setOpen] = useState<string | null>(null)
  const found = sorted(
    rows.filter(row => matchesQuery(row, query)),
    query
  )
  const opened = fitsDrawer ? found.find(row => row.id === open) : undefined
  return (
    <div className="mt-4">
      {opened && <ClaimDrawer row={opened} onClose={() => setOpen(null)} />}
      {/* Always there, so that screen readers notice when the number changes */}
      <p role="status" className="text-sm text-gray-600">
        {rows.length === 0
          ? t('There is nothing yet. What do you think will happen?')
          : found.length === 0
            ? t('Nothing matches this search.')
            : plural(rows.length, '{found} of {n} entry', '{found} of {n} entries', {
                found: found.length,
              })}
      </p>
      {found.length > 0 ? (
        <div className="mt-2">
          <ClaimKeys>
            {fitsTable ? (
              <ClaimTable
                rows={found}
                {...{ query, onQuery }}
                open={opened?.id ?? null}
                onOpen={fitsDrawer ? setOpen : undefined}
              />
            ) : (
              <ul className="-mx-3" aria-label={t('Wagers and predictions')}>
                {found.map(({ id, own, shared }) => (
                  <li key={id}>
                    {own ? <ClaimRow claim={own} hasKind /> : <SharedRow claim={shared!} />}
                  </li>
                ))}
              </ul>
            )}
          </ClaimKeys>
          {fitsTable && query.show.length > 0 && (
            <p className="mt-3 text-sm text-gray-600">
              {t(
                'Beside others, your score of a wager is that of your number in the wager alone, so that it is fair. Averages are only comparable if they are about the same wagers.'
              )}
            </p>
          )}
          {found.some(row => row.score !== null) && (
            <p className="mt-3 text-sm text-gray-600">
              {t(
                'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.'
              )}{' '}
              <Link to="stats" suffix={hashOfQuery(formatQuery(choose(query, NO_STATE)), '')}>
                {t('Statistics about these')}
              </Link>
            </p>
          )}
        </div>
      ) : (
        rows.length > 0 && (
          <div className="mt-2">
            <Button onClick={onClear}>{t('Show everything')}</Button>
          </div>
        )
      )}
    </div>
  )
}
