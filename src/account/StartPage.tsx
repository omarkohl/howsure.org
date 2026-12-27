import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { listOf, plural, t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { hasAccount, nameOf, useAccount } from './account'
import type { ResultOf } from './api'
import BlockButton from './BlockButton'
import { arrange } from './claimList'
import ClaimRows from './ClaimRows'
import { formatTime, fullName, WAGERS, type ClaimSummary } from './claims'
import { today } from './days'
import type { Group } from './groups'
import { invitationHash } from './invitationLink'
import LearnCard from '../learn/LearnCard'
import type { NewWith } from './NewPage'
import { CopyNote } from './notes'
import { withNumbersInList } from './outbox'
import { ASKED, stateInList, type ProposalState } from './proposals'
import { SharedRow } from './SharedClaims'
import PeopleSheet from './table/PeopleSheet'
import {
  byRecency,
  EVERYONE,
  fittingGroups,
  friendsIn,
  hasAll,
  isGuest,
  membersOf,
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
import Outsiders from './table/Outsiders'
import Unsaved from './Unsaved'
import { useDraft } from './useDraft'
import { useLoad } from './useLoad'
import { useUnsaved } from './useUnsaved'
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

type Tasks = ResultOf<'/tasks', 'get'>

/** Where the user sits and whom they look at, until the tab closes */
interface Place {
  /** Null: the usual one */
  table: string | null
  chosen: Friend[]
  /** The user looks at their own predictions */
  isAlone: boolean
}
const START: Place = { table: null, chosen: [], isAlone: false }

function Home({ name }: { name: string }) {
  const { draft: place, change } = useDraft(
    'table',
    () => START,
    () => null
  )
  const tasks = useLoad('/tasks', undefined)
  const { wagers: all, groups, known, retry } = useKnown()
  useWhenVisible(() => {
    // An app on a phone stays open for days
    tasks.retry()
    retry()
  })
  const [isSearching, setIsSearching] = useState(false)
  const table =
    place.table !== null && (place.table === EVERYONE || groups.some(g => g.id === place.table))
      ? place.table
      : usualTable(groups)
  const { chosen, isAlone } = place
  const toggle = (friend: Friend) =>
    change({
      isAlone: false,
      chosen: chosen.some(c => c.key === friend.key)
        ? chosen.filter(c => c.key !== friend.key)
        : [...chosen, friend],
    })
  const todo = tasks.data ? waitingFor(tasks.data).length : 0
  const openWith = (who: Friend[]) =>
    all.filter(claim => claim.result === null && hasAll(friendsIn(claim), who)).length
  const start = () => {
    const state: NewWith = { with: isAlone ? [] : chosen, table }
    navigate(pathFor('new', import.meta.env.BASE_URL), state)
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
      byRecency(members, known),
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
                chosen={isAlone ? [] : chosen}
                isYouOn={isAlone}
                onYou={() => change({ isAlone: !isAlone, chosen: [] })}
                onToggle={toggle}
                onMore={() => setIsSearching(true)}
              >
                <Middle
                  chosen={isAlone ? [] : chosen}
                  open={openWith(chosen)}
                  todo={todo}
                  isAlone={isAlone}
                />
              </RoundTable>
              {!isAlone && <Outsiders people={outside} onRemove={toggle} />}
            </>
          }
          foot={
            <div className="flex gap-3">
              <Button wide look="primary" onClick={start}>
                {isAlone
                  ? t('New prediction')
                  : chosen.length > 0
                    ? t('Bet with {names}', { names: listOf(chosen.map(f => f.name)) })
                    : t('New bet')}
              </Button>
              {!isAlone && chosen.length === 0 && (
                <div className="shrink-0">
                  <Button onClick={() => navigate(pathFor('new', import.meta.env.BASE_URL))}>
                    {t('Just for me')}
                  </Button>
                </div>
              )}
            </div>
          }
        >
          <CopyNote {...tasks} />
          <Waiting />
          <Unsaved>{t('These are only on this device. Open them to save them.')}</Unsaved>
          {isAlone ? (
            <Mine tasks={tasks.data} problem={problem} onClose={() => change({ isAlone: false })} />
          ) : (
            <>
              {problem ? (
                problem
              ) : !tasks.data ? (
                <p className="text-gray-600">{t('Loading…')}</p>
              ) : chosen.length > 0 ? (
                <With
                  chosen={chosen}
                  wagers={all}
                  group={group}
                  others={
                    !isGroup && chosen.some(f => f.username)
                      ? fittingGroups(groups, chosen).map(g => g.name)
                      : []
                  }
                  onClear={() => change({ chosen: [] })}
                />
              ) : (
                <Overview tasks={tasks.data} onTasks={tasks.setData} wagers={all} group={group} />
              )}
              {groupError}
            </>
          )}
        </Split>
        <PeopleSheet
          title={t('Your friends')}
          isOpen={isSearching}
          people={byRecency(
            table === EVERYONE
              ? known
              : [...members, ...known.filter(k => !members.some(m => m.key === k.key))],
            table === EVERYONE ? known : []
          )}
          chosen={chosen}
          describe={friend => t('{n} open', { n: openWith([friend]) })}
          onToggle={toggle}
          onClose={() => setIsSearching(false)}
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

function Middle({
  chosen,
  open,
  todo,
  isAlone,
}: {
  chosen: Friend[]
  open: number
  todo: number
  isAlone: boolean
}) {
  const number = 'text-5xl leading-none font-semibold lg:text-8xl'
  const text = 'text-base leading-tight font-medium wrap-anywhere lg:text-2xl'
  if (isAlone) return <p className={text}>{t('What do you think will happen?')}</p>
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
  if (todo === 0) return <p className={text}>{t('What do you disagree about?')}</p>
  return (
    <p>
      <span className={`${number} block`}>{todo}</span>
      <span className={text}>
        {plural(todo, 'question waits for you', 'questions wait for you')}
      </span>
    </p>
  )
}

const isDueNow = (claim: ClaimSummary) => claim.expectedOn! <= today()

/** What only the user can move on */
const waitingFor = ({ invitations, proposals, results }: Tasks) => [
  ...invitations.filter(isOpen),
  ...proposals.filter(claim => ASKED.includes(stateInList(claim))),
  ...results.filter(isDueNow),
]

/** How many of the finished ones; the list has them all */
const LAST = 4

const openOnes = (claims: ClaimSummary[]) =>
  arrange(claims, { view: 'open', search: '', order: 'newest', today: today() })
const finishedOnes = (claims: ClaimSummary[]) =>
  arrange(claims, { view: 'finished', search: '', order: 'known', today: today() })

/** Of a group: the wagers in which the user takes no part */
const between = (group: Group | null) =>
  group?.shared.filter(({ wager }) => wager && !wager.people.some(p => p.kind === 'you')) ?? []

/** What is new at the table, with nobody chosen */
function Overview({
  tasks,
  onTasks,
  wagers,
  group,
}: {
  tasks: Tasks
  onTasks: (tasks: Tasks) => void
  wagers: ClaimSummary[]
  group: Group | null
}) {
  const inTasks = [...tasks.proposals, ...tasks.rounds, ...tasks.results.filter(isDueNow)]
  // At the table of a group: what it sees, and what the user has with nobody but its members
  const isHere = (claim: ClaimSummary) =>
    !group ||
    group.shared.some(({ id }) => id === claim.id) ||
    claim.usernames.every(u => u === null || group.members.some(m => m.username === u))
  const here = wagers.filter(isHere)
  const open = openOnes(here).filter(claim => !inTasks.some(({ id }) => id === claim.id))
  const finished = finishedOnes(here).slice(0, LAST)
  const others = between(group)
  return (
    <>
      <Invitations
        invitations={tasks.invitations}
        onBlocked={username =>
          onTasks({
            ...tasks,
            invitations: tasks.invitations.filter(i => i.inviter.username !== username),
          })
        }
      />
      {tasks.hasClaims ? <ToDo {...tasks} /> : <Welcome />}
      <Section title={t('Open')} claims={open} />
      <Shared
        title={t('Open between the others')}
        shared={others.filter(({ result }) => !result)}
      />
      <Section title={t('Latest results')} claims={finished}>
        <Link to="claims" suffix={`${WAGERS}#finished`}>
          {t('All results, as a table')}
        </Link>
      </Section>
      <Shared
        title={t('Latest results of the others')}
        shared={others.filter(({ result }) => result).slice(0, LAST)}
      />
      <LearnCard />
    </>
  )
}

/** Everything with the people whom the user has chosen */
function With({
  chosen,
  wagers,
  group,
  others,
  onClear,
}: {
  chosen: Friend[]
  wagers: ClaimSummary[]
  group: Group | null
  /** At the table of everybody: the groups that could show more */
  others: string[]
  onClear: () => void
}) {
  const names = listOf(chosen.map(f => f.name))
  const mine = wagers.filter(claim => hasAll(friendsIn(claim), chosen))
  const finished = finishedOnes(mine)
  const theirs = between(group).filter(({ wager }) =>
    chosen.every(c => wager!.people.some(p => p.username !== null && p.username === c.username))
  )
  // With two people, whoever gets something was closer to the truth
  const duels = finished.filter(claim => claim.others.length === 1 && claim.payout !== null)
  const won = duels.filter(claim => claim.payout! > 0).length
  return (
    <section aria-label={t('With {names}', { names })}>
      <div className="mt-6 flex items-start justify-between gap-4">
        <h2 className="text-xl font-semibold wrap-anywhere text-gray-900">
          {t('You and {names}', { names })}
        </h2>
        <div className="-mt-2 shrink-0">
          <Button look="quiet" onClick={onClear}>
            {t('Clear')}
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
      {chosen.length === 1 && isGuest(chosen[0]) && mine.length > 0 && (
        <GuestLink key={chosen[0].key} name={chosen[0].name} />
      )}
      <Section title={t('Open with you')} claims={openOnes(mine)} />
      <Shared
        title={t('Open between the others')}
        shared={theirs.filter(({ result }) => !result)}
      />
      <Section title={t('Results')} claims={finished} />
      <Shared title={t('Results of the others')} shared={theirs.filter(({ result }) => result)} />
      {mine.length + theirs.length === 0 && (
        <p className="mt-6 text-gray-700">{t('No wagers yet. What do you see differently?')}</p>
      )}
      {others.length > 0 && (
        <p className="mt-6 text-sm text-gray-700">
          {t('At the table of {groups}, you also see wagers without you.', {
            groups: listOf(others),
          })}
        </p>
      )}
    </section>
  )
}

/** Predictions without a bet */
function Mine({
  tasks,
  problem,
  onClose,
}: {
  tasks: Tasks | null
  /** Why there are no tasks */
  problem: ReactNode
  onClose: () => void
}) {
  const waiting = useWaiting()
  const own = (claims: ClaimSummary[]) =>
    withNumbersInList(claims, waiting).filter(claim => claim.stakes === null)
  const results = own(tasks?.results ?? [])
  return (
    <section aria-label={t('Just for me')}>
      <div className="flex items-start justify-between gap-4">
        <p className="text-gray-700">
          {t(
            'Predictions without a bet. They train your sense for how sure you are, and only you see them.'
          )}
        </p>
        <div className="-mt-2 shrink-0">
          <Button look="quiet" onClick={onClose}>
            {t('Close')}
          </Button>
        </div>
      </div>
      {problem}
      <Section title={t('Do you know the result?')} claims={results.filter(isDueNow)} isHot />
      <Section
        title={t('Expected next')}
        claims={results.filter(claim => !isDueNow(claim)).slice(0, 3)}
      />
      <Section title={t('Latest')} claims={own(tasks?.latest ?? [])} />
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <Link to="claims">{t('All my predictions')}</Link>
        <Link to="stats">{t('My statistics')}</Link>
      </p>
    </section>
  )
}

type Invitation = Tasks['invitations'][number]

/** Also for a copy that is some days old */
const isOpen = ({ expiresAt }: Invitation) => expiresAt * 1000 > Date.now()

/** Who invites, but not to what: anybody who knows a username could put any text here. */
function Invitations({
  invitations,
  onBlocked,
}: {
  invitations: Invitation[]
  onBlocked: (username: string) => void
}) {
  const titleId = useId()
  const [blocked, setBlocked] = useState<string | null>(null)
  const messageRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (blocked) messageRef.current?.focus() // the button is gone
  }, [blocked])
  const open = invitations.filter(isOpen)
  return (
    <>
      <p
        ref={messageRef}
        role="status"
        tabIndex={-1}
        className="mt-6 text-sm wrap-anywhere text-gray-900 empty:hidden focus:outline-none"
      >
        {blocked && t('{name} is blocked.', { name: blocked })}
      </p>
      {open.length > 0 && (
        <section aria-labelledby={titleId} className="mt-8 space-y-3">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900">
            {t('Invitations')}
          </h2>
          <ul className="max-w-2xl space-y-3">
            {open.map(({ id, inviter, expiresAt }) => (
              <li key={id} className={'bg-glow space-y-1 rounded-2xl px-3 pt-2.5'}>
                <p className="wrap-anywhere text-gray-900">
                  <Trans
                    text="{name} invites you to a wager"
                    name={<strong>{fullName(inviter)}</strong>}
                  />
                </p>
                <p className="text-sm text-gray-700">
                  {t('Until {time}', { time: formatTime(expiresAt) })}
                </p>
                <div className="flex flex-wrap items-center gap-x-6">
                  <Link
                    to="join"
                    suffix={`#${invitationHash(id)}`}
                    className="flex min-h-11 items-center text-sm font-medium text-blue-700 underline"
                  >
                    {t('Look at the invitation')}{' '}
                    <span className="sr-only">{t('of {name}', { name: inviter.username! })}</span>
                  </Link>
                  <BlockButton
                    person={{ ...inviter, username: inviter.username! }}
                    onBlocked={() => {
                      setBlocked(inviter.username)
                      onBlocked(inviter.username!)
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function Welcome() {
  return (
    <p className="mt-6 max-w-2xl text-gray-700">
      {t(
        'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? “Just for me” is a good start.'
      )}
    </p>
  )
}

function ToDo(tasks: Tasks) {
  const waiting = useWaiting()
  const due = withNumbersInList(tasks.results, waiting).filter(isDueNow)
  // The numbers of a bet do not change, so nothing on the device is newer
  const proposed = (state: ProposalState) =>
    tasks.proposals.filter(claim => stateInList(claim) === state)
  const asked = tasks.proposals.filter(claim => ASKED.includes(stateInList(claim)))
  const disputed = proposed('disputed')
  const isAllSent = useUnsaved().length + waiting.length === 0
  const { toGet, toPay, forOthers } = tasks.payments
  const isQuiet =
    waitingFor(tasks).length + disputed.length + toGet + toPay + forOthers === 0 && isAllSent
  return (
    <>
      {isQuiet && <p className="mt-6 text-gray-700">{t('Nothing waits for you now.')}</p>}
      <Section
        title={t('Do you know the result?')}
        hint={[
          t('You expected to know it by now. Say what happened, or choose a later day.'),
          due.some(claim => claim.shared) && t('Others with an account have to agree.'),
        ]
          .filter(Boolean)
          .join(' ')}
        claims={due}
        isHot
      />
      <Section
        title={t('Do you agree?')}
        hint={t(
          'Somebody says what happened, or wants to change something. Open it to see what follows.'
        )}
        claims={asked}
        isHot
      />
      <Section
        title={t('Disputed results')}
        hint={t('Not all agree, so what is proposed does not count yet.')}
        claims={disputed}
      />
      <OpenPayments {...tasks.payments} />
      <Section
        title={t('Waiting for others to agree')}
        claims={tasks.proposals.filter(
          claim => !asked.includes(claim) && !disputed.includes(claim)
        )}
      />
      <Section title={t('Waiting for others')} claims={withNumbersInList(tasks.rounds, waiting)} />
    </>
  )
}

function OpenPayments({ toGet, toPay, forOthers }: Tasks['payments']) {
  const id = useId()
  if (toGet + toPay + forOthers === 0) return null
  return (
    <section aria-labelledby={id} className="mt-8 space-y-1">
      <h2 id={id} className="text-lg font-semibold text-gray-900">
        {t('Open payments')}
      </h2>
      <p className="text-gray-700">
        {[
          toPay > 0 && plural(toPay, 'You owe {n} payment.', 'You owe {n} payments.'),
          toGet > 0 && plural(toGet, 'You get {n} payment.', 'You get {n} payments.'),
          forOthers > 0 &&
            plural(
              forOthers,
              '{n} payment between others waits until you mark it as received.',
              '{n} payments between others wait until you mark them as received.'
            ),
        ]
          .filter(Boolean)
          .join(' ')}
      </p>
      <Link
        to="payments"
        className="inline-flex min-h-11 items-center font-medium text-blue-700 underline"
      >
        {t('See who pays whom')}
      </Link>
    </section>
  )
}

const TITLE = 'text-lg font-semibold text-gray-900'

/** So many of each section without a further tap. A button that would show only one more is no help. */
const FEW = 3

function Folded<T>({ all, children }: { all: T[]; children: (some: T[]) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const isFolded = !isOpen && all.length > FEW + 1
  return (
    <>
      {children(isFolded ? all.slice(0, FEW) : all)}
      {isFolded && (
        <Button look="quiet" onClick={() => setIsOpen(true)}>
          {t('Show all {n}', { n: all.length })}
        </Button>
      )}
    </>
  )
}

function Section({
  title,
  hint,
  claims,
  isHot,
  children,
}: {
  title: string
  hint?: string
  claims: ClaimSummary[]
  /** It waits for the user */
  isHot?: boolean
  children?: ReactNode
}) {
  const id = useId()
  if (claims.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-6 space-y-2 first:mt-0">
      <h2 id={id} className={TITLE}>
        {title}
      </h2>
      {hint && <p className="-mt-2 text-sm text-gray-600">{hint}</p>}
      <Folded all={claims}>{claims => <ClaimRows claims={claims} mixed isHot={isHot} />}</Folded>
      {children}
    </section>
  )
}

function Shared({ title, shared }: { title: string; shared: Group['shared'] }) {
  const id = useId()
  if (shared.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-6 space-y-2 first:mt-0">
      <h2 id={id} className={TITLE}>
        {title}
      </h2>
      <Folded all={shared}>
        {shared => (
          <ul className="-mx-3">
            {shared.map(claim => (
              <li key={claim.id}>
                <SharedRow claim={claim} />
              </li>
            ))}
          </ul>
        )}
      </Folded>
    </section>
  )
}
