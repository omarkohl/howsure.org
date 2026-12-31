import { ErrorText } from '../ui'
import { useDayInput } from './useDayInput'
import { useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { t } from '../i18n'
import Columns from './Columns'
import type { Kind, Query, Readers, RowState, Sort, Whose } from './claimQuery'
import { monthsAgo } from './days'
import type { FullRow } from './rows'
import SearchHelp from './SearchHelp'
import { PLAIN_FIELD } from '../ui/looks'
import Pills from '../ui/Pills'
import { useFitsTable } from './useMinWidth'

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

const PERIODS = [
  { value: 'ever', name: 'All time' },
  { value: 'year', name: 'Last 12 months' },
  { value: 'quarter', name: 'Last 3 months' },
] as const
const MONTHS: Record<string, number> = { year: 12, quarter: 3 }
/** The first day of a period. Null: all days */
const since = (period: string) => (period in MONTHS ? monthsAgo(MONTHS[period]) : null)

const named = <T extends { value: string; name: Parameters<typeof t>[0] }>(options: readonly T[]) =>
  options.map(({ value, name }) => ({ value: value as T['value'], name: t(name) }))

/** The filters and the text say the same: whoever uses one sees how the other works. */
export default function Filters({
  text,
  query,
  rows,
  groups,
  searchRef,
  isFinished = false,
  onType,
  onChange,
}: {
  text: string
  query: Query
  rows: FullRow[]
  groups: string[]
  searchRef: Ref<HTMLInputElement>
  /** Only own ones with a result, as in the statistics: they have no state and no order, but a time */
  isFinished?: boolean
  onType: (text: string) => void
  onChange: (change: Partial<Query>) => void
}) {
  const fitsTable = useFitsTable()
  /** In use, but not in sight as long as the other filters are closed */
  const isRare = (q: Query) =>
    !!(q.whose ?? q.before ?? (isFinished ? null : q.after)) ||
    q.state === 'left' ||
    q.group !== null ||
    q.readers.length > 0 ||
    (!fitsTable && q.people.length > 0)
  const [showsMore, setShowsMore] = useState(() => isRare(query))
  const names = [
    ...new Set(rows.flatMap(row => row.people.flatMap(p => (p.name ?? p.username) || []))),
  ].sort((a, b) => a.localeCompare(b))
  const person = query.people.join(' + ')
  // One choice for both: a kind of readers, or one group
  const seenBy = query.readers.length
    ? `is:${query.readers[0]}`
    : query.group
      ? `group:${query.group}`
      : ''
  const hasReaders = groups.length > 0 || seenBy !== '' || rows.some(row => row.seenBy)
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
    </>
  )
  return (
    <section aria-label={t('Filters')} className="mt-6 space-y-3">
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {isFinished ? (
          <Pills
            label={t('Result known')}
            options={named(PERIODS)}
            value={
              PERIODS.find(p => query.before === null && query.after === since(p.value))?.value ??
              ''
            }
            onChange={period => onChange({ after: since(period), before: null })}
          />
        ) : (
          <Pills
            label={t('State')}
            options={named(STATES)}
            value={query.state === 'left' ? 'all' : (query.state ?? 'all')}
            onChange={state => onChange({ state: state === 'all' ? null : (state as RowState) })}
          />
        )}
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
        {!fitsTable && !isFinished && (
          <Choice
            label={t('Sort by')}
            value={query.sort ? `${query.down ? '-' : ''}${query.sort}` : ''}
            onChange={value =>
              onChange({
                sort: (value.replace('-', '') || null) as Sort | null,
                down: value.startsWith('-'),
                of: null,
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
        {fitsTable && !isFinished && <Columns {...{ rows, query, onChange }} />}
      </div>
      {showsMore && (
        <div className="flex flex-wrap items-end gap-3">
          {!fitsTable && who}
          {hasReaders && (
            <Choice
              label={t('Seen by')}
              value={seenBy}
              onChange={value => {
                const [kind, ...name] = value.split(':')
                onChange({
                  readers: kind === 'is' ? [name.join(':') as Readers] : [],
                  group: kind === 'group' ? name.join(':') : null,
                })
              }}
            >
              <option value="">{t('no matter who')}</option>
              <option value="is:public">{t('the public link')}</option>
              <option value="is:in-group">{t('any group')}</option>
              {query.group && !groups.includes(query.group) && (
                <option value={`group:${query.group}`}>{query.group}</option>
              )}
              {groups.map(name => (
                <option key={name} value={`group:${name}`}>
                  {name}
                </option>
              ))}
            </Choice>
          )}
          {!isFinished && (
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
          )}
          <Day label={t('From')} value={query.after} onChange={after => onChange({ after })} />
          <Day label={t('Before')} value={query.before} onChange={before => onChange({ before })} />
        </div>
      )}
    </section>
  )
}

const LABEL = 'text-sm font-medium text-gray-700'

export function Choice({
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
  const { input, onText, picker, error } = useDayInput({
    // One can also type only a year or a month as text
    value: value?.length === 10 ? value : '',
    onChange: day => onChange(day || null),
  })
  return (
    <div>
      <div className="flex items-end">
        <label className={LABEL}>
          {label}
          <input
            {...input}
            onChange={event => onText(event.target.value)}
            className={`${PLAIN_FIELD} mt-1 block text-gray-900 ${input.type === 'text' ? 'w-32' : ''}`}
          />
        </label>
        {picker}
      </div>
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}
