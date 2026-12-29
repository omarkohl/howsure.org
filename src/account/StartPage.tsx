import { useState, type ReactNode } from 'react'
import { listOf, plural, t } from '../i18n'
import Link from '../Link'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { hasAccount, nameOf, useAccount } from './account'
import { finishedOnes } from './claimList'
import { isOfOthers, type ClaimSummary } from './claims'
import type { Group } from './groups'
import LearnCard from '../learn/LearnCard'
import type { NewWith } from './NewPage'
import { CopyNote } from './notes'
import { withNumbersInList } from './outbox'
import StartSections from './StartSections'
import { countOf, questionsIn, startLists, waitingFor, type Tasks } from './startLists'
import PeopleSheet from './table/PeopleSheet'
import {
  EVERYONE,
  fittingGroups,
  friendsIn,
  partnersIn,
  hasAll,
  inOrderOf,
  isGuest,
  membersOf,
  planFor,
  seated,
  usualTable,
  type Friend,
} from './table/people'
import RoundTable, { PLACES } from './table/RoundTable'
import TablePicker from './table/TablePicker'
import GuestLink from './table/GuestLink'
import { useKnown } from './table/useKnown'
import { InTopBar } from '../TopBar'
import { Button, ErrorText, Page } from '../ui'
import Split from '../ui/Split'
import Strangers from './table/Strangers'
import WhyNot from './table/WhyNot'
import Outsiders from './table/Outsiders'
import Unsaved from './Unsaved'
import { useDraft } from './useDraft'
import { useLoad } from './useLoad'
import { hashOfQuery } from './useQuery'
import { useWaiting } from './useWaiting'
import { useWhenVisible } from './useWhenVisible'
import Waiting from './Waiting'

/** The start page: the friends of the user around a table. `children` is the one without an account. */
export default function StartPage({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) return children
  // After the end of a session, a banner says so
  if (account.kind !== 'in' || account.unconfirmed) {
    return <Page title={t('Hello, {name}', { name: nameOf(account) })}>{null}</Page>
  }
  return <Home key={account.key} name={nameOf(account)} />
}

/** Where the user sits and whom they look at, until the tab closes */
interface Place {
  /** Null: the usual one */
  table: string | null
  chosen: Friend[]
  /** The user is chosen too, as at first */
  isYouIn: boolean
}
const START: Place = { table: null, chosen: [], isYouIn: true }

const PREDICTIONS = { query: { kind: 'predictions' } } as const

function Home({ name }: { name: string }) {
  const { draft: place, change } = useDraft(
    'table',
    () => START,
    () => null
  )
  const tasks = useLoad('/tasks', undefined)
  const loadedPredictions = useLoad('/claims', PREDICTIONS)
  const waiting = useWaiting()
  const predictions = withNumbersInList(loadedPredictions.data?.claims ?? [], waiting)
  const { wagers: all, groups, known, retry } = useKnown()
  useWhenVisible(() => {
    // An app on a phone stays open for days
    tasks.retry()
    loadedPredictions.retry()
    retry()
  })
  const [isSearching, setIsSearching] = useState(false)
  const table =
    place.table !== null && (place.table === EVERYONE || groups.some(g => g.id === place.table))
      ? place.table
      : usualTable(groups)
  const { chosen, isYouIn } = place
  const plan = planFor(chosen, isYouIn)
  const toggle = (friend: Friend) =>
    change({
      chosen: chosen.some(c => c.key === friend.key)
        ? chosen.filter(c => c.key !== friend.key)
        : [...chosen, friend],
    })
  const todo = tasks.data ? questionsIn(waitingFor(tasks.data)) : 0
  const openWith = (who: Friend[]) =>
    all.filter(claim => claim.result === null && hasAll(friendsIn(claim), who)).length
  const start = () => {
    const state: NewWith = { with: chosen, isYouIn, table }
    navigate(pathFor('new', import.meta.env.BASE_URL), state)
    // Each link is for one wager. Whoever got one sits at the table under the name after that
    change({ chosen: chosen.filter(friend => !friend.invite) })
  }

  const problem = tasks.error && (
    <div className="mt-6 space-y-3">
      <ErrorText>{tasks.error}</ErrorText>
      <Button onClick={tasks.retry}>{t('Try again')}</Button>
    </div>
  )

  /** The members come with the group; until then, their usernames are enough for the seats. */
  const page = (group: Group | null, groupError: ReactNode = null) => {
    const members = group
      ? membersOf(group)
      : table === EVERYONE
        ? known
        : known.filter(
            f => f.username && groups.find(g => g.id === table)?.usernames.includes(f.username)
          )
    const isGroup = table !== EVERYONE
    // At the table of a group sit its members only. Somebody else beside them would look like one of them
    const outside = isGroup ? chosen.filter(c => !members.some(m => m.key === c.key)) : []
    const { seats, more } = seated(
      inOrderOf(known, members),
      chosen.filter(c => !outside.includes(c)),
      PLACES
    )
    return (
      <>
        <InTopBar>
          <TablePicker groups={groups} table={table} onChange={table => change({ table })} />
        </InTopBar>
        <Split
          table={
            <>
              <h1 tabIndex={-1} className="sr-only">
                {t('Hello, {name}', { name })}
              </h1>
              <RoundTable
                label={t('The table')}
                seats={seats}
                more={more}
                chosen={chosen}
                isYouOn={isYouIn}
                onYou={() => change({ isYouIn: !isYouIn })}
                onToggle={toggle}
                onMore={() => setIsSearching(true)}
                hasHelp
              >
                <Middle chosen={chosen} open={openWith(chosen)} todo={todo} />
              </RoundTable>
            </>
          }
          below={<Outsiders people={outside} onRemove={toggle} />}
          foot={
            <>
              <WhyNot plan={plan} people={chosen} />
              {(plan === 'prediction' || plan === 'bet' || plan === 'between') && (
                <Button wide look="primary" onClick={start}>
                  {plan === 'prediction'
                    ? t('New prediction')
                    : plan === 'bet'
                      ? t('Wager with {names}', { names: listOf(chosen.map(f => f.name)) })
                      : t('Wager between {names}', { names: listOf(chosen.map(f => f.name)) })}
                </Button>
              )}
            </>
          }
        >
          <CopyNote {...tasks} />
          <Waiting />
          <Unsaved>{t('These are only on this device. Open them to save them.')}</Unsaved>
          {problem ? (
            problem
          ) : !tasks.data ? (
            <p className="text-gray-600">{t('Loading…')}</p>
          ) : (
            <Lists
              tasks={tasks.data}
              onTasks={tasks.setData}
              wagers={all}
              predictions={predictions}
              group={group}
              chosen={chosen}
              isYouIn={isYouIn}
              groups={
                !isGroup && chosen.some(f => f.username)
                  ? fittingGroups(groups, chosen).map(g => g.name)
                  : []
              }
              onClear={() => change({ chosen: [], isYouIn: true })}
            />
          )}
          {groupError}
        </Split>
        <PeopleSheet
          title={t('Your friends')}
          isOpen={isSearching}
          people={
            table === EVERYONE
              ? known
              : [
                  ...inOrderOf(known, members),
                  ...known.filter(k => !members.some(m => m.key === k.key)),
                ]
          }
          chosen={chosen}
          describe={friend => t('{n} open', { n: openWith([friend]) })}
          onToggle={toggle}
          onClose={() => setIsSearching(false)}
          extra={(typed, add) => (
            <Strangers typed={typed} known={[...known, ...chosen]} onInvite={add} />
          )}
        />
      </>
    )
  }
  return table === EVERYONE ? page(null) : <WithGroup key={table} id={table} page={page} />
}

/** What the members of a group show each other */
function WithGroup({
  id,
  page,
}: {
  id: string
  page: (group: Group | null, error: ReactNode) => ReactNode
}) {
  const { data, error, retry } = useLoad('/groups/{id}', { path: { id } })
  return page(
    data,
    error && (
      <div className="mt-6 space-y-3">
        <ErrorText>{error}</ErrorText>
        <Button onClick={retry}>{t('Try again')}</Button>
      </div>
    )
  )
}

function Middle({ chosen, open, todo }: { chosen: Friend[]; open: number; todo: number }) {
  const number = 'text-5xl leading-none font-semibold lg:text-8xl'
  const text = 'text-base leading-tight font-medium wrap-anywhere lg:text-2xl'
  if (chosen.length > 0) {
    return (
      <p>
        <span className={`${number} block`}>{open}</span>
        <span className={text}>
          {t('open with {names}', { names: listOf(chosen.map(f => f.name)) })}
        </span>
      </p>
    )
  }
  if (todo === 0) return <p className={text}>{t('Tap a friend to bet with them')}</p>
  return (
    <p>
      <span className={`${number} block`}>{todo}</span>
      <span className={text}>
        {plural(todo, 'question waits for you', 'questions wait for you')}
      </span>
    </p>
  )
}

function Lists({
  tasks: loaded,
  onTasks,
  wagers,
  predictions,
  group,
  chosen,
  isYouIn,
  groups,
  onClear,
}: {
  tasks: Tasks
  onTasks: (tasks: Tasks) => void
  wagers: ClaimSummary[]
  predictions: ClaimSummary[]
  group: Group | null
  chosen: Friend[]
  isYouIn: boolean
  /** At the table of everybody: the groups that could show more */
  groups: string[]
  onClear: () => void
}) {
  const waiting = useWaiting()
  // The numbers of a bet that has started do not change, so nothing on the device is newer than the proposals
  const tasks = {
    ...loaded,
    rounds: withNumbersInList(loaded.rounds, waiting),
    results: withNumbersInList(loaded.results, waiting),
    latest: withNumbersInList(loaded.latest, waiting),
  }
  const onClosed = (id: number) =>
    onTasks({ ...loaded, notices: loaded.notices.filter(notice => notice.id !== id) })
  const lists = startLists({ tasks, wagers, predictions, group, chosen })
  const onBlocked = (username: string) =>
    onTasks({
      ...loaded,
      invitations: loaded.invitations.filter(i => i.inviter.username !== username),
      groupInvitations: loaded.groupInvitations.filter(i => i.inviter.username !== username),
    })
  if (chosen.length === 0) {
    return (
      <>
        <StartSections {...{ lists, tasks, chosen, onBlocked, onClosed }}>
          <p>
            <Link to="claims" suffix={hashOfQuery('is:finished')}>
              {t('All results, as a table')}
            </Link>
          </p>
        </StartSections>
        <LearnCard />
      </>
    )
  }
  const names = listOf(chosen.map(f => f.name))
  const common = wagers.filter(claim => hasAll(friendsIn(claim), chosen))
  // With two people, whoever gets something was closer to the truth
  const duels = finishedOnes(common).filter(
    claim => !isOfOthers(claim) && claim.others.length === 1 && claim.payout !== null
  )
  const won = duels.filter(claim => claim.payout! > 0).length
  return (
    <section aria-label={t('With {names}', { names })}>
      <div className="mt-6 flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold wrap-anywhere text-gray-900">
          {listOf([...(isYouIn ? [t('You')] : []), ...chosen.map(f => f.name)])}
        </h2>
        <div className="-mt-2 shrink-0">
          <Button look="quiet" onClick={onClear}>
            {t('Back to overview')}
          </Button>
        </div>
      </div>
      {chosen.length === 1 && duels.length > 0 && (
        <p className="text-gray-900">
          {t('You were closer to the truth in {won} of {all} wagers between the two of you.', {
            won,
            all: duels.length,
          })}
        </p>
      )}
      {chosen.length === 1 &&
        isGuest(chosen[0]) &&
        common.some(c => hasAll(partnersIn(c), chosen)) && (
          <GuestLink key={chosen[0].key} name={chosen[0].name} />
        )}
      {countOf(lists.toDo) + lists.open.items.length + lists.results.items.length === 0 && (
        <p className="mt-6 text-gray-700">{t('No wagers yet. What do you disagree on?')}</p>
      )}
      <StartSections {...{ lists, tasks, chosen, onBlocked, onClosed }} />
      {groups.length > 0 && (
        <p className="mt-6 text-sm text-gray-700">
          {t('At the table of {groups}, you also see wagers without you.', {
            groups: listOf(groups),
          })}
        </p>
      )}
    </section>
  )
}
