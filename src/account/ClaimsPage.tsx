import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import Link from '../Link'
import { getOwner } from './account'
import ClaimKeys from './ClaimKeys'
import { arrange, ORDERS, ordersFor, VIEWS, type ListView, type Order } from './claimList'
import ClaimRows from './ClaimRows'
import { newKey, type ClaimSummary } from './claims'
import ClaimTable from './ClaimTable'
import { today } from './days'
import { CopyNote } from './notes'
import QuickEntry from './QuickEntry'
import QuickWager from './QuickWager'
import { withNumbersInList } from './outbox'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from './ui'
import { useFitsTable } from './useMinWidth'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'
import { useWaiting } from './useWaiting'

const VIEW_NAMES: Record<ListView, string> = {
  open: 'Open',
  due: 'Result due',
  finished: 'Finished',
  all: 'All',
}
const BUTTONS: ListView[] = ['all', 'open', 'due', 'finished']

/** What the user looks for, besides the view. */
interface Filter {
  search: string
  order: Order
}

const NO_FILTER: Filter = { search: '', order: 'newest' }

/**
 * For coming back from a claim. Only in memory, as a logout must leave nothing behind: the history entry of
 * the page has the id.
 */
const kept = new Map<string, { owner: string | null; filter: Filter }>()

const idInHistory = () => (window.history.state as { list?: string } | null)?.list

function useFilter() {
  const [{ id, start }] = useState(() => {
    const id = idInHistory()
    const found = id === undefined ? undefined : kept.get(id)
    return id !== undefined && found?.owner === getOwner()
      ? { id, start: found!.filter }
      : { id: newKey(), start: NO_FILTER }
  })
  const [filter, setFilter] = useState(start)
  // Every time, as another view of the page drops it
  useEffect(() => {
    if (idInHistory() !== id) {
      window.history.replaceState({ ...window.history.state, list: id }, '')
    }
  })
  const change = (change: Partial<Filter>) => {
    const next = { ...filter, ...change }
    setFilter(next)
    kept.set(id, { owner: getOwner(), filter: next })
  }
  return { filter, change }
}

/** The claims of the user: predictions, or wagers with other people. */
export default function ClaimsPage({ wagers }: { wagers: boolean }) {
  const { view, show } = useHashView(VIEWS)
  const { filter, change } = useFilter()
  const searchRef = useRef<HTMLInputElement>(null)
  const focusSearch = () => {
    searchRef.current?.focus()
    searchRef.current?.select()
  }
  useShortcuts([
    { keys: '/', label: 'Search', run: focusSearch },
    { keys: 'a', label: 'All', run: () => show('all') },
    { keys: 'o', label: 'Open ones', run: () => show('open') },
    { keys: 'd', label: 'Those whose result is due', run: () => show('due') },
    { keys: 'f', label: 'Finished ones', run: () => show('finished') },
  ])
  const orders = ordersFor(view, wagers)
  const order = orders.includes(filter.order) ? filter.order : orders[0]
  return (
    <Page title={wagers ? 'My wagers' : 'My predictions'} wide>
      <p className="mt-1 text-sm text-gray-700">
        {wagers
          ? 'Predictions with something at stake: you and others have bet on them.'
          : 'What you think will happen, without a bet. Once people bet on one, it moves to your wagers.'}
      </p>
      {wagers ? <QuickWager /> : <QuickEntry place="predictions" />}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Show" className="flex gap-2">
          {BUTTONS.map(v => (
            <button
              key={v}
              type="button"
              aria-pressed={v === view}
              onClick={() => show(v === view ? 'all' : v)}
              className={`min-h-11 rounded-full border px-4 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none pointer-fine:min-h-8 pointer-fine:px-3 ${
                v === view
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-400 bg-white text-gray-700'
              }`}
            >
              {VIEW_NAMES[v]}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 gap-2 max-md:basis-full md:justify-end">
          <SearchField
            ref={searchRef}
            wagers={wagers}
            value={filter.search}
            onChange={search => change({ search })}
          />
          <select
            aria-label="Sort by"
            value={order}
            onChange={event => change({ order: event.target.value as Order })}
            className="min-h-11 max-w-40 rounded-md border border-gray-400 bg-white px-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none md:max-w-none pointer-fine:min-h-9"
          >
            {orders.map(o => (
              <option key={o} value={o}>
                {ORDERS[o]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ClaimKeys>
        <List
          {...{ wagers, view, order }}
          search={filter.search.trim()}
          onShow={show}
          onClear={() => {
            change({ search: '' })
            searchRef.current?.focus() // the button is gone
          }}
        />
      </ClaimKeys>
    </Page>
  )
}

function SearchField({
  ref,
  wagers,
  value,
  onChange,
}: {
  ref: Ref<HTMLInputElement>
  wagers: boolean
  value: string
  onChange: (value: string) => void
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
    event.preventDefault()
    if (value) onChange('')
    else event.currentTarget.blur() // the shortcuts work again
  }
  return (
    <input
      ref={ref}
      type="search"
      aria-label="Search"
      placeholder={wagers ? 'Claim, outcome or person' : 'Claim or outcome'}
      autoComplete="off"
      value={value}
      onChange={event => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      className="min-h-11 w-full min-w-0 rounded-md border border-gray-400 bg-white px-3 text-base text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none md:max-w-72 md:text-sm pointer-fine:min-h-9"
    />
  )
}

const EMPTY = {
  predictions: {
    open: 'You have no open predictions. What do you think will happen?',
    due: 'No result is due. A prediction appears here on the day on which you expect its result.',
    finished: 'None of your predictions has a result yet.',
    all: 'You have no predictions yet. What do you think will happen?',
  },
  wagers: {
    open: 'You have no open wagers. A wager starts with a prediction.',
    due: 'No result is due. A wager appears here on the day on which you expect its result.',
    finished: 'None of your wagers has a result yet.',
    all: 'You have no wagers yet. A wager starts with a prediction.',
  },
}

interface Shown {
  wagers: boolean
  view: ListView
  order: Order
  search: string
  onShow: (view: ListView) => void
  onClear: () => void
}

function List(shown: Shown) {
  const kind = shown.wagers ? 'wagers' : 'predictions'
  const loaded = useLoad('/claims', { query: { kind } })
  const { data, error, retry } = loaded
  if (error) {
    return (
      <div className="mt-6 space-y-3">
        <ErrorText>{error}</ErrorText>
        <Button onClick={retry}>Try again</Button>
      </div>
    )
  }
  return (
    <>
      <CopyNote {...loaded} />
      {data ? (
        <Claims all={data.claims} {...shown} />
      ) : (
        <p className="mt-6 text-gray-600">Loading…</p>
      )}
    </>
  )
}

function Claims({
  all,
  wagers,
  view,
  order,
  search,
  onShow,
  onClear,
}: Shown & { all: ClaimSummary[] }) {
  const fitsTable = useFitsTable()
  const waiting = useWaiting()
  const claims = arrange(withNumbersInList(all, waiting), { view, search, order, today: today() })
  const kind = wagers ? 'wager' : 'prediction'
  const count = `${claims.length} ${kind}${claims.length === 1 ? '' : 's'}`
  return (
    <div className="mt-4">
      {/* Always there, so that screen readers notice when the number changes */}
      <p role="status" className="text-sm text-gray-600">
        {claims.length > 0 ? count : search && `Nothing here matches “${search}”.`}
      </p>
      {claims.length > 0 ? (
        <div className="mt-2">
          {claims.some(c => c.score !== null) && (
            <p className="mb-2 text-sm text-gray-600">
              Scores: 0 is perfect, 2 is the worst. A blind guess between two outcomes gets 0.50.
              Your earlier numbers count too, for as long as you kept them.
            </p>
          )}
          {fitsTable ? <ClaimTable {...{ claims, wagers, view }} /> : <ClaimRows claims={claims} />}
        </div>
      ) : search ? (
        <div className="mt-2 flex flex-wrap gap-3">
          {view !== 'all' && <Button onClick={() => onShow('all')}>Search all {kind}s</Button>}
          <Button onClick={onClear}>Clear the search</Button>
        </div>
      ) : (
        <div className="space-y-4 text-gray-700">
          <p>{EMPTY[wagers ? 'wagers' : 'predictions'][view]}</p>
          {(view === 'open' || view === 'all') && <Link to="new">New prediction</Link>}
        </div>
      )}
    </div>
  )
}
