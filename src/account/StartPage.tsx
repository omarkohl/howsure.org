import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import Link from '../Link'
import { hasAccount, nameOf, useAccount } from './account'
import ClaimKeys from './ClaimKeys'
import ClaimRows from './ClaimRows'
import { MixedTable } from './ClaimTable'
import type { ResultOf } from './api'
import BlockButton from './BlockButton'
import { formatTime, fullName, type ClaimSummary } from './claims'
import { invitationHash } from './invitationLink'
import { CARD } from './looks'
import { today } from './days'
import { CopyNote } from './notes'
import { withNumbersInList } from './outbox'
import QuickEntry from './QuickEntry'
import { ASKED, stateInList, type ProposalState } from './proposals'
import { whenItStarts } from './startRule'
import { Button, ErrorText, Page } from './ui'
import { useLoad } from './useLoad'
import { useFitsTable } from './useMinWidth'
import { useUnsaved } from './useUnsaved'
import { useWaiting } from './useWaiting'
import { useWhenVisible } from './useWhenVisible'

/** The start page. `children` is the one without an account. */
export default function StartPage({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) return children
  return (
    <Page title={`Hello, ${nameOf(account)}`} wide>
      <Fragment key={account.key}>
        {!account.unconfirmed && <QuickEntry place="start" />}
        {/* After the end of a session, a banner says so */}
        {account.kind === 'in' && <Tasks />}
      </Fragment>
    </Page>
  )
}

/** What waits for the user, and what they have thought about lately. */
function Tasks() {
  const loaded = useLoad('/tasks', undefined)
  const { data, error, retry, setData } = loaded
  useWhenVisible(retry) // an app on a phone stays open for days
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
      {!data ? (
        <p className="mt-6 text-gray-600">Loading…</p>
      ) : (
        <>
          <Invitations
            invitations={data.invitations}
            onBlocked={username =>
              setData({
                ...data,
                invitations: data.invitations.filter(i => i.inviter.username !== username),
              })
            }
          />
          {data.hasClaims ? (
            <Claims {...data} hasInvitations={data.invitations.some(isOpen)} />
          ) : (
            <Welcome />
          )}
        </>
      )}
    </>
  )
}

type Invitation = ResultOf<'/tasks', 'get'>['invitations'][number]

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
        {blocked && `${blocked} is blocked.`}
      </p>
      {open.length > 0 && (
        <section aria-labelledby={titleId} className="mt-8 space-y-3">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900">
            Invitations
          </h2>
          <ul className="max-w-2xl space-y-3">
            {open.map(({ id, inviter, expiresAt }) => (
              <li key={id} className={`${CARD} space-y-1`}>
                <p className="wrap-anywhere text-gray-900">
                  <strong>{fullName(inviter)}</strong> invites you to a wager
                </p>
                <p className="text-sm text-gray-700">Until {formatTime(expiresAt)}</p>
                <div className="flex flex-wrap items-center gap-x-6">
                  <Link
                    to="join"
                    suffix={`#${invitationHash(id)}`}
                    className="flex min-h-11 items-center text-sm font-medium text-blue-700 underline"
                  >
                    Look at the invitation <span className="sr-only">of {inviter.username}</span>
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
      Begin with something whose result you will know soon. Then you see how good your prediction
      was. If somebody disagrees, make a wager of it.
    </p>
  )
}

function Claims(tasks: {
  rounds: ClaimSummary[]
  proposals: ClaimSummary[]
  results: ClaimSummary[]
  latest: ClaimSummary[]
  payments: ResultOf<'/tasks', 'get'>['payments']
  hasInvitations: boolean
}) {
  const waiting = useWaiting()
  const rounds = withNumbersInList(tasks.rounds, waiting)
  const results = withNumbersInList(tasks.results, waiting)
  const latest = withNumbersInList(tasks.latest, waiting)
  // The numbers of a bet do not change, so nothing on the device is newer
  const proposed = (state: ProposalState) =>
    tasks.proposals.filter(claim => stateInList(claim) === state)
  const asked = tasks.proposals.filter(claim => ASKED.includes(stateInList(claim)))
  const disputed = proposed('disputed')
  const isDue = (claim: ClaimSummary) => claim.expectedOn! <= today()
  const due = results.filter(isDue)
  const waitingForOthers = rounds.filter(claim => !claim.asked)
  const askedForNumbers = rounds.filter(claim => claim.asked)
  const next = results.filter(claim => !isDue(claim)).slice(0, 3)
  const isAllSent = useUnsaved().length + waiting.length === 0
  const { toGet, toPay, forOthers } = tasks.payments
  const nothing = [
    isAllSent &&
      !tasks.hasInvitations &&
      toGet + toPay + forOthers === 0 &&
      asked.length + disputed.length + askedForNumbers.length === 0 &&
      'Nothing waits for you now.',
    next.length === 0 &&
      'A prediction or wager appears here on the day on which you expect its result.',
  ].filter(Boolean)
  return (
    <ClaimKeys>
      {due.length === 0 && nothing.length > 0 && (
        <p className="mt-6 text-gray-700">{nothing.join(' ')}</p>
      )}
      <Section
        title="Do you agree?"
        hint="Somebody says what happened, or wants to cancel a round, to change the text, or to change which group sees the wager. Open it to see what follows, then agree or not."
        claims={asked}
      />
      <Section
        title="Do you take part?"
        hint="Somebody proposes another round. It adds to the earlier ones. Open it to answer with your own numbers, or to decline."
        claims={askedForNumbers}
      />
      <Section
        title="Disputed results"
        hint="Not all agree, so what is proposed does not count. Whoever does not agree can change that, or somebody proposes something else."
        claims={disputed}
      />
      <Section
        title="Do you know the result?"
        hint={`You expected to know it by now. Say what happened, or choose a later day.${
          due.some(claim => claim.shared) ? ' Others with an account have to agree.' : ''
        }`}
        claims={due}
      />
      <OpenPayments {...tasks.payments} />
      <Section
        title="Waiting for others to agree"
        hint="Only then the result counts, the round is cancelled, the text changes, or another group sees the wager."
        claims={tasks.proposals.filter(
          claim => !asked.includes(claim) && !disputed.includes(claim)
        )}
      />
      <Section
        title="Waiting for others"
        hint={`Nobody sees the numbers of the others before the start. ${whenItStarts(waitingForOthers.some(claim => claim.hasBet) ? 2 : 1)}`}
        claims={waitingForOthers}
      />
      <Section title="Expected next" claims={next} />
      <Section title="Latest" claims={latest} />
    </ClaimKeys>
  )
}

function OpenPayments({ toGet, toPay, forOthers }: ResultOf<'/tasks', 'get'>['payments']) {
  const id = useId()
  if (toGet + toPay + forOthers === 0) return null
  const payments = (n: number) => `${n} payment${n === 1 ? '' : 's'}`
  const own =
    toPay > 0
      ? `You owe ${payments(toPay)}${toGet > 0 ? ` and get ${toGet}` : ''}.`
      : toGet > 0 && `You get ${payments(toGet)}.`
  const between =
    forOthers > 0 &&
    `${payments(forOthers)} between others ${
      forOthers === 1 ? 'waits until you mark it' : 'wait until you mark them'
    } as received.`
  return (
    <section aria-labelledby={id} className="mt-8 space-y-1">
      <h2 id={id} className="text-lg font-semibold text-gray-900">
        Open payments
      </h2>
      <p className="text-gray-700">{[own, between].filter(Boolean).join(' ')}</p>
      <Link
        to="payments"
        className="inline-flex min-h-11 items-center font-medium text-blue-700 underline"
      >
        See who pays whom
      </Link>
    </section>
  )
}

function Section({
  title,
  hint,
  claims,
}: {
  title: string
  hint?: string
  claims: ClaimSummary[]
}) {
  const id = useId()
  const fitsTable = useFitsTable()
  if (claims.length === 0) return null
  return (
    <section aria-labelledby={id} className="mt-8 space-y-3">
      <h2 id={id} className="text-lg font-semibold text-gray-900">
        {title}
      </h2>
      {hint && <p className="text-sm text-gray-600">{hint}</p>}
      {fitsTable ? (
        <MixedTable name={title} claims={claims} />
      ) : (
        <ClaimRows claims={claims} mixed />
      )}
    </section>
  )
}
