import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { listOf, plural, t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { Button } from '../ui'
import BlockButton from './BlockButton'
import ClaimRows, { ClaimRow } from './ClaimRows'
import { formatTime, fullName, type ClaimSummary } from './claims'
import { queryOfInvitation } from './invitationLink'
import Notices from './Notices'
import { SharedRow } from './SharedClaims'
import {
  countOf,
  type Item,
  type startLists,
  type Tasks,
  type ToDo as ToDoLists,
} from './startLists'
import type { Friend } from './table/people'
import { useUnsaved } from './useUnsaved'
import { useWaiting } from './useWaiting'

const TITLE = 'text-lg font-semibold text-gray-900'
/** What to do, above the rows for which it is so */
const QUESTION = 'font-semibold text-gray-900'

/** The three lists of the start page, the same ones with and without people chosen. */
export default function StartSections({
  lists: { toDo, hiddenToDo, open, results },
  tasks,
  chosen,
  onBlocked,
  onClosed,
  children,
}: {
  lists: ReturnType<typeof startLists>
  tasks: Tasks
  chosen: Friend[]
  onBlocked: (username: string) => void
  onClosed: (notice: number) => void
  /** Below the results */
  children?: ReactNode
}) {
  return (
    <>
      <ToDo {...{ toDo, tasks, chosen, onBlocked, onClosed }} hidden={hiddenToDo} />
      <Rows title={t('Open')} {...open} chosen={chosen} />
      <Rows title={t('Results')} {...results} chosen={chosen}>
        {children}
      </Rows>
    </>
  )
}

function Section({
  title,
  count,
  children,
}: {
  title: string
  count: number
  children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-6 space-y-3 first:mt-0">
      <h2 className={TITLE}>
        <span id={id}>{title}</span>{' '}
        {count > 0 && <span className="font-normal text-gray-600">{count}</span>}
      </h2>
      {children}
    </section>
  )
}

/** Nobody should think that this is all. */
function Hidden({ n, chosen }: { n: number; chosen: Friend[] }) {
  if (n === 0) return null
  return (
    <p className="text-sm text-gray-600">
      {chosen.length > 0
        ? plural(
            n,
            '{n} more is hidden, as it is not with {names}.',
            '{n} more are hidden, as they are not with {names}.',
            { names: listOf(chosen.map(f => f.name)) }
          )
        : plural(
            n,
            '{n} more is hidden, as it has nothing to do with this group.',
            '{n} more are hidden, as they have nothing to do with this group.'
          )}
    </p>
  )
}

/** Who invites, but not to what: anybody who knows a username could put any text here. */
function Invitations({
  invitations,
  toGroups,
  onBlocked,
}: {
  invitations: ToDoLists['invitations']
  toGroups: ToDoLists['invitations']
  onBlocked: (username: string) => void
}) {
  const titleId = useId()
  const [blocked, setBlocked] = useState<string | null>(null)
  const messageRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (blocked) messageRef.current?.focus() // the button is gone
  }, [blocked])
  const open = [
    ...invitations.map(i => ({ ...i, isToGroup: false })),
    ...toGroups.map(i => ({ ...i, isToGroup: true })),
  ]
  return (
    <>
      <p
        ref={messageRef}
        role="status"
        tabIndex={-1}
        className="text-sm wrap-anywhere text-gray-900 empty:hidden focus:outline-none"
      >
        {blocked && t('{name} is blocked.', { name: blocked })}
      </p>
      {open.length > 0 && (
        <section aria-labelledby={titleId} className="space-y-2">
          <h3 id={titleId} className={QUESTION}>
            {t('Invitations')}
          </h3>
          <ul className="max-w-2xl space-y-3">
            {open.map(({ id, inviter, expiresAt, isToGroup }) => (
              <li
                key={`${isToGroup} ${id}`}
                className={'bg-glow space-y-1 rounded-2xl px-3 pt-2.5'}
              >
                <p className="wrap-anywhere text-gray-900">
                  <Trans
                    text={
                      isToGroup ? '{name} invites you to a group' : '{name} invites you to a wager'
                    }
                    name={<strong>{fullName(inviter)}</strong>}
                  />
                </p>
                <p className="text-sm text-gray-700">
                  {t('Until {time}', { time: formatTime(expiresAt) })}
                </p>
                <div className="flex flex-wrap items-center gap-x-6">
                  <Link
                    to={isToGroup ? 'groupJoin' : 'join'}
                    suffix={queryOfInvitation(id)}
                    className="flex min-h-11 items-center text-sm font-medium text-blue-700 underline"
                  >
                    {t('Look at the invitation')}{' '}
                    <span className="sr-only">
                      {isToGroup
                        ? t('of {name} to a group', { name: inviter.username! })
                        : t('of {name}', { name: inviter.username! })}
                    </span>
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
    <p className="max-w-2xl text-gray-700">
      {t(
        'Begin with something whose result you will know soon. Then you see how good your prediction was. Nobody here to bet with? Start with a prediction of your own.'
      )}{' '}
      <Link to="help">{t('How it works')}</Link>
    </p>
  )
}

function ToDo({
  toDo,
  tasks,
  hidden,
  chosen,
  onBlocked,
  onClosed,
}: {
  toDo: ToDoLists
  tasks: Tasks
  hidden: number
  chosen: Friend[]
  onBlocked: (username: string) => void
  onClosed: (notice: number) => void
}) {
  const isAllSent = useUnsaved().length + useWaiting().length === 0
  const { toGet, toPay, forOthers } = tasks.payments
  const count = countOf(toDo)
  const isQuiet = count + hidden + toGet + toPay + forOthers === 0 && isAllSent
  return (
    <Section title={t('For you to do')} count={count}>
      {isQuiet && tasks.hasClaims && (
        <p className="text-gray-700">{t('Nothing waits for you now.')}</p>
      )}
      <Invitations
        invitations={toDo.invitations}
        toGroups={toDo.groupInvitations}
        onBlocked={onBlocked}
      />
      <Notices notices={toDo.notices} onClosed={onClosed} />
      <Question
        title={t('Do you know the result?')}
        hint={[
          t('You expected to know it by now. Say what happened, or choose a later day.'),
          toDo.due.some(claim => claim.shared) && t('Others with an account have to agree.'),
        ]
          .filter(Boolean)
          .join(' ')}
        claims={toDo.due}
      />
      <Question
        title={t('Do you agree?')}
        hint={t(
          'Somebody says what happened, or wants to change something. Open it to see what follows.'
        )}
        claims={toDo.asked}
      />
      <OpenPayments {...tasks.payments} chosen={chosen} />
      <Hidden n={hidden} chosen={chosen} />
      {!tasks.hasClaims && <Welcome />}
    </Section>
  )
}

function Question({
  title,
  hint,
  claims,
}: {
  title: string
  hint: string
  claims: ClaimSummary[]
}) {
  const id = useId()
  if (claims.length === 0) return null
  return (
    <section aria-labelledby={id} className="space-y-2">
      <h3 id={id} className={QUESTION}>
        {title}
      </h3>
      <p className="-mt-2 text-sm text-gray-600">{hint}</p>
      <Folded all={claims}>{claims => <ClaimRows claims={claims} mixed isHot />}</Folded>
    </section>
  )
}

function OpenPayments({
  toGet,
  toPay,
  forOthers,
  chosen,
}: Tasks['payments'] & { chosen: Friend[] }) {
  const id = useId()
  if (toGet + toPay + forOthers === 0) return null
  return (
    <section aria-labelledby={id} className="space-y-1">
      <h3 id={id} className={QUESTION}>
        {t('Open payments')}
      </h3>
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
          // Only the page of the payments knows with whom they are
          chosen.length > 0 && t('This counts all people.'),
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

/** So many of each list without a further tap. A button that would show only one more is no help. */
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

function Rows({
  title,
  items,
  hidden,
  chosen,
  children,
}: {
  title: string
  items: Item[]
  hidden: number
  chosen: Friend[]
  children?: ReactNode
}) {
  if (items.length + hidden === 0) return null
  return (
    <Section title={title} count={items.length}>
      {items.length > 0 && (
        <Folded all={items}>
          {items => (
            <ul className="-mx-3">
              {items.map(item => (
                <li key={item.id}>
                  {'claim' in item ? (
                    <ClaimRow claim={item.claim} mixed hasKind />
                  ) : (
                    <SharedRow claim={item.shared} isMixed />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Folded>
      )}
      <Hidden n={hidden} chosen={chosen} />
      {children}
    </Section>
  )
}
