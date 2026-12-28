import { useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { plural, t } from '../i18n'
import ClaimKeys from './ClaimKeys'
import {
  choose,
  EVERYTHING,
  matchesQuery,
  sorted,
  type Kind,
  type Query,
  type RowState,
  type Sort,
  type Whose,
} from './claimQuery'
import { ClaimRow } from './ClaimRows'
import ClaimTable from './ClaimTable'
import { today } from './days'
import { CopyNote } from './notes'
import { withNumbersInList } from './outbox'
import QuickEntry from './QuickEntry'
import { toRows, type FullRow } from './rows'
import SearchHelp from './SearchHelp'
import { SharedRow } from './SharedClaims'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from '../ui'
import { PLAIN_FIELD } from '../ui/looks'
import Pills from '../ui/Pills'
import { useFitsTable } from './useMinWidth'
import { useLoad } from './useLoad'
import { useQuery } from './useQuery'
import { useWaiting } from './useWaiting'

const PREDICTIONS = { query: { kind: 'predictions' } } as const
const WAGERS = { query: { kind: 'wagers' } } as const

/** One table with all predictions and wagers: those of the user, and those that their groups can see. */
export default function ClaimsPage() {
  const { text, query, type, choose: show } = useQuery()
  const searchRef = useRef<HTMLInputElement>(null)
  const waiting = useWaiting()
  const predictions = useLoad('/claims', PREDICTIONS)
  const wagers = useLoad('/claims', WAGERS)
  const shared = useLoad('/shared', undefined)
  const mine = [predictions, wagers]
  const rows = toRows(
    withNumbersInList(
      [...(predictions.data?.claims ?? []), ...(wagers.data?.claims ?? [])],
      waiting
    ),
    shared.data?.groups ?? [],
    today()
  )
  const change = (what: Partial<Query>) => show(choose(query, what))
  useShortcuts([
    {
      keys: '/',
      label: 'Search',
      run: () => {
        searchRef.current?.focus()
        searchRef.current?.select()
      },
    },
    { keys: 'a', label: 'All', run: () => change({ state: null, kind: null, whose: null }) },
    { keys: 'o', label: 'Open ones', run: () => change({ state: 'open' }) },
    { keys: 'd', label: 'Those whose result is due', run: () => change({ state: 'due' }) },
    { keys: 'f', label: 'Finished ones', run: () => change({ state: 'finished' }) },
    { keys: 'p', label: 'Only predictions', run: () => change({ kind: 'prediction' }) },
    { keys: 'w', label: 'Only wagers', run: () => change({ kind: 'wager' }) },
  ])
  const failed = mine.find(({ error }) => error)
  const isLoading = mine.some(({ data, error }) => !data && !error)
  return (
    <Page title={t('Wagers and predictions')} wide>
      <QuickEntry />
      <Filters
        {...{ text, query, rows, searchRef }}
        onType={type}
        onChange={change}
        groups={(shared.data?.groups ?? []).map(g => g.name)}
      />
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
  const found = sorted(
    rows.filter(row => matchesQuery(row, query)),
    query
  )
  return (
    <div className="mt-4">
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
              <ClaimTable rows={found} query={query} onQuery={onQuery} />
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
          {found.some(row => row.score !== null) && (
            <p className="mt-3 text-sm text-gray-600">
              {t(
                'Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50. Your earlier numbers count too, for as long as you kept them.'
              )}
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

/** Left ones are a rare case: they are among the other filters */
const STATES = [
  { value: 'open', name: 'Open' },
  { value: 'due', name: 'Result due' },
  { value: 'finished', name: 'Finished' },
  { value: 'all', name: 'All' },
] as const
const KINDS = [
  { value: 'all', name: 'Both' },
  { value: 'prediction', name: 'Predictions' },
  { value: 'wager', name: 'Wagers' },
] as const
/** On a phone, where no column has a head to click. "-": the other way round */
const ORDERS = [
  { value: '', name: 'Last changed' },
  { value: 'day', name: 'Earliest day first' },
  { value: '-day', name: 'Latest day first' },
  { value: 'score', name: 'Best score first' },
  { value: '-score', name: 'Worst score first' },
  { value: '-payout', name: 'Most won first' },
  { value: 'payout', name: 'Most lost first' },
] as const

const named = <T extends { value: string; name: Parameters<typeof t>[0] }>(options: readonly T[]) =>
  options.map(({ value, name }) => ({ value: value as T['value'], name: t(name) }))

/** The filters and the text say the same: whoever uses one sees how the other works. */
function Filters({
  text,
  query,
  rows,
  groups,
  searchRef,
  onType,
  onChange,
}: {
  text: string
  query: Query
  rows: FullRow[]
  groups: string[]
  searchRef: Ref<HTMLInputElement>
  onType: (text: string) => void
  onChange: (change: Partial<Query>) => void
}) {
  const fitsTable = useFitsTable()
  /** In use, but not in sight as long as the other filters are closed */
  const isRare = (q: Query) =>
    !!(q.whose ?? q.after ?? q.before) ||
    q.state === 'left' ||
    (!fitsTable && (q.people.length > 0 || q.group !== null))
  const [showsMore, setShowsMore] = useState(() => isRare(query))
  const names = [
    ...new Set(rows.flatMap(row => row.people.flatMap(p => (p.name ?? p.username) || []))),
  ].sort((a, b) => a.localeCompare(b))
  const person = query.people.join(' + ')
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (text) onType('')
    else event.currentTarget.blur() // the shortcuts work again
  }
  const who = (
    <>
      {' '}
      <Choice
        label={t('With')}
        value={person}
        onChange={name => onChange({ people: name ? [name] : [] })}
      >
        <option value="">{t('everybody')}</option>
        {person && !names.includes(person) && <option value={person}>{person}</option>}
        {names.map(name => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </Choice>
      {groups.length > 0 && (
        <Choice
          label={t('Seen by')}
          value={query.group ?? ''}
          onChange={group => onChange({ group: group || null })}
        >
          <option value="">{t('any group or none')}</option>
          {query.group && !groups.includes(query.group) && (
            <option value={query.group}>{query.group}</option>
          )}
          {groups.map(name => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </Choice>
      )}
    </>
  )
  return (
    <section aria-label={t('Filters')} className="mt-6 space-y-3">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pills
          label={t('State')}
          options={named(STATES)}
          value={query.state === 'left' ? 'all' : (query.state ?? 'all')}
          onChange={state => onChange({ state: state === 'all' ? null : (state as RowState) })}
        />
        <Pills
          label={t('Kind')}
          options={named(KINDS)}
          value={query.kind ?? 'all'}
          onChange={kind => onChange({ kind: kind === 'all' ? null : (kind as Kind) })}
        />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-64 flex-1 items-center gap-1">
          <input
            ref={searchRef}
            type="search"
            aria-label={t('Search')}
            placeholder={t('Claim, outcome or person')}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={text}
            onChange={event => onType(event.target.value)}
            onKeyDown={onKeyDown}
            className={`${PLAIN_FIELD} w-full min-w-0 text-gray-900`}
          />
          <SearchHelp />
        </div>
        {fitsTable && who}
        {!fitsTable && (
          <Choice
            label={t('Sort by')}
            value={query.sort ? `${query.down ? '-' : ''}${query.sort}` : ''}
            onChange={value =>
              onChange({
                sort: (value.replace('-', '') || null) as Sort | null,
                down: value.startsWith('-'),
              })
            }
          >
            {named(ORDERS).map(({ value, name }) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </Choice>
        )}
        <button
          type="button"
          aria-expanded={showsMore}
          onClick={() => setShowsMore(!showsMore)}
          className="min-h-11 text-sm font-medium text-blue-700 underline"
        >
          {showsMore ? t('Fewer filters') : t('More filters')}
        </button>
      </div>
      {showsMore && (
        <div className="flex flex-wrap items-end gap-3">
          {!fitsTable && who}
          <Choice
            label={t('Whose')}
            value={query.state === 'left' ? 'left' : (query.whose ?? '')}
            onChange={value =>
              onChange({
                whose: value === 'left' ? null : ((value || null) as Whose | null),
                ...(value === 'left'
                  ? { state: 'left' as const }
                  : query.state === 'left' && { state: null }),
              })
            }
          >
            <option value="">{t('mine and those of others')}</option>
            <option value="mine">{t('only mine')}</option>
            <option value="others">{t('only those of others')}</option>
            <option value="left">{t('those that I have left')}</option>
          </Choice>
          <Day label={t('From')} value={query.after} onChange={after => onChange({ after })} />
          <Day label={t('Before')} value={query.before} onChange={before => onChange({ before })} />
        </div>
      )}
    </section>
  )
}

const LABEL = 'text-sm font-medium text-gray-700'

function Choice({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <label className={LABEL}>
      {label}
      <select
        value={value}
        onChange={event => onChange(event.target.value)}
        className={`${PLAIN_FIELD} mt-1 block w-full max-w-52 min-w-40 text-gray-900`}
      >
        {children}
      </select>
    </label>
  )
}

function Day({
  label,
  value,
  onChange,
}: {
  label: string
  value: string | null
  onChange: (value: string | null) => void
}) {
  return (
    <label className={LABEL}>
      {label}
      <input
        type="date"
        // One can also type only a year or a month as text
        value={value?.length === 10 ? value : ''}
        onChange={event => onChange(event.target.value || null)}
        className={`${PLAIN_FIELD} mt-1 block text-gray-900`}
      />
    </label>
  )
}
