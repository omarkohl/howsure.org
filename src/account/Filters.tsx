import { ErrorText } from '../ui'
import { useDayInput } from './useDayInput'
import { useState, type KeyboardEvent, type ComponentProps, type Ref } from 'react'
import { t } from '../i18n'
import Columns from './Columns'
import type { Kind, Query, Readers, RowState, Sort, Whose } from './claimQuery'
import { monthsAgo } from './days'
import type { FullRow } from './rows'
import SearchHelp from './SearchHelp'
import { PLAIN_FIELD } from '../ui/looks'
import Pills from '../ui/Pills'
import Select from '../ui/Select'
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

const LABEL = 'text-sm font-medium text-gray-700'

export function Choice(props: Omit<ComponentProps<typeof Select>, 'labelClass' | 'buttonClass'>) {
  return <Select {...props} labelClass={LABEL} buttonClass="mt-1 w-full max-w-72 min-w-40" />
}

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
  const person = query.people.join(' + ')
  const who = (
    <>
      {' '}
      <Choice
        label={t('With')}
        value={person}
        options={[
          { value: '', label: t('everybody') },
          ...(person && !names.includes(person) ? [person] : [])
            .concat(names)
            .map(name => ({ value: name, label: name })),
        ]}
        onChange={name => onChange({ people: name ? [name] : [] })}
      />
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
            options={named(ORDERS).map(({ value, name }) => ({ value, label: name }))}
            onChange={value =>
              onChange({
                sort: (value.replace('-', '') || null) as Sort | null,
                down: value.startsWith('-'),
                of: null,
              })
            }
          />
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
              options={[
                { value: '', label: t('no matter who') },
                { value: 'is:public', label: t('the public link') },
                { value: 'is:in-group', label: t('any group') },
                // One that somebody has typed
                ...(query.group && !groups.includes(query.group) ? [query.group] : [])
                  .concat(groups)
                  .map(name => ({ value: `group:${name}`, label: name })),
              ]}
              onChange={value => {
                const [kind, ...name] = value.split(':')
                onChange({
                  readers: kind === 'is' ? [name.join(':') as Readers] : [],
                  group: kind === 'group' ? name.join(':') : null,
                })
              }}
            />
          )}
          {!isFinished && (
            <Choice
              label={t('Whose')}
              value={query.state === 'left' ? 'left' : (query.whose ?? '')}
              options={[
                { value: '', label: t('mine and those of others') },
                { value: 'mine', label: t('only mine') },
                { value: 'others', label: t('only those of others') },
                { value: 'left', label: t('those that I have left') },
              ]}
              onChange={value =>
                onChange({
                  whose: value === 'left' ? null : ((value || null) as Whose | null),
                  ...(value === 'left'
                    ? { state: 'left' as const }
                    : query.state === 'left' && { state: null }),
                })
              }
            />
          )}
          <Day label={t('From')} value={query.after} onChange={after => onChange({ after })} />
          <Day label={t('Before')} value={query.before} onChange={before => onChange({ before })} />
        </div>
      )}
    </section>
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
