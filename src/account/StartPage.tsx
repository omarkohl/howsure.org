import { Fragment, useEffect, useEffectEvent, useId, type ReactNode } from 'react'
import { hasAccount, nameOf, useAccount } from './account'
import ClaimKeys from './ClaimKeys'
import ClaimRows from './ClaimRows'
import { MixedTable } from './ClaimTable'
import type { ClaimSummary } from './claims'
import { today } from './days'
import { CopyNote } from './notes'
import { withNumbersInList } from './outbox'
import QuickEntry from './QuickEntry'
import { Button, ErrorText, Page } from './ui'
import { useLoad } from './useLoad'
import { useFitsTable } from './useMinWidth'
import { useUnsaved } from './useUnsaved'
import { useWaiting } from './useWaiting'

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
  const { data, error, retry } = loaded
  // An app on a phone stays open for days
  const onVisible = useEffectEvent(() => {
    if (document.visibilityState === 'visible') retry()
  })
  useEffect(() => {
    const listener = () => onVisible()
    document.addEventListener('visibilitychange', listener)
    return () => document.removeEventListener('visibilitychange', listener)
  }, [])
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
      ) : data.hasClaims ? (
        <Claims results={data.results} latest={data.latest} />
      ) : (
        <Welcome />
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

function Claims(tasks: { results: ClaimSummary[]; latest: ClaimSummary[] }) {
  const waiting = useWaiting()
  const results = withNumbersInList(tasks.results, waiting)
  const latest = withNumbersInList(tasks.latest, waiting)
  const isDue = (claim: ClaimSummary) => claim.expectedOn! <= today()
  const due = results.filter(isDue)
  const next = results.filter(claim => !isDue(claim)).slice(0, 3)
  const isAllSent = useUnsaved().length + waiting.length === 0
  const nothing = [
    isAllSent && 'Nothing waits for you now.',
    next.length === 0 &&
      'A prediction or wager appears here on the day on which you expect its result.',
  ].filter(Boolean)
  return (
    <ClaimKeys>
      {due.length === 0 && nothing.length > 0 && (
        <p className="mt-6 text-gray-700">{nothing.join(' ')}</p>
      )}
      <Section
        title="Do you know the result?"
        hint="You expected to know it by now. Say what happened, or choose a later day."
        claims={due}
      />
      <Section title="Expected next" claims={next} />
      <Section title="Latest" claims={latest} />
    </ClaimKeys>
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
