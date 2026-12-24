import { useEffect, useEffectEvent, useId, type ReactNode } from 'react'
import Link from '../Link'
import { hasAccount, useAccount } from './account'
import ClaimKeys from './ClaimKeys'
import ClaimRows from './ClaimRows'
import type { ClaimSummary } from './claims'
import { today } from './days'
import { CopyNote } from './notes'
import { Button, ErrorText, Page } from './ui'
import Unsaved from './Unsaved'
import { useLoad } from './useLoad'
import { useUnsaved } from './useUnsaved'

/** The start page. `children` is the one without an account. */
export default function StartPage({ children }: { children: ReactNode }) {
  const account = useAccount()
  if (!hasAccount(account)) return children
  return (
    <Page title={`Hello, ${account.username}`} wide>
      <Unsaved>These are only on this device. Open them to save them.</Unsaved>
      {/* After the end of a session, a banner says so */}
      {account.kind === 'in' ? <Tasks key={account.key} /> : <Beginnings />}
    </Page>
  )
}

/** What waits for the user, and then what else can be done here. */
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
      <>
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>Try again</Button>
        </div>
        <Beginnings />
      </>
    )
  }
  return (
    <>
      <CopyNote {...loaded} />
      {data ? (
        <div className="gap-x-12 lg:grid lg:grid-cols-[2fr_1fr]">
          <div className="min-w-0">
            {data.hasClaims ? <Results claims={data.results} /> : <Welcome />}
          </div>
          <div>
            <Beginnings />
          </div>
        </div>
      ) : (
        // Without the links below: they would move away from under the finger
        <p className="mt-6 text-gray-600">Loading…</p>
      )}
    </>
  )
}

function Welcome() {
  return (
    <p className="mt-4 text-gray-700">
      Begin with something whose result you will know soon. Then you see how good your prediction
      was. If somebody disagrees, make a wager of it.
    </p>
  )
}

function Results({ claims }: { claims: ClaimSummary[] }) {
  const isDue = (claim: ClaimSummary) => claim.expectedOn! <= today()
  const due = claims.filter(isDue)
  const next = claims.filter(claim => !isDue(claim)).slice(0, 3)
  const nothing = [
    useUnsaved().length === 0 && 'Nothing waits for you now.',
    next.length === 0 &&
      'A prediction or wager appears here on the day on which you expect its result.',
  ].filter(Boolean)
  return (
    <ClaimKeys>
      {due.length > 0 ? (
        <Section title="Do you know the result?">
          <p className="text-sm text-gray-600">
            You expected to know it by now. Say what happened, or choose a later day.
          </p>
          <ClaimRows claims={due} mixed />
        </Section>
      ) : (
        nothing.length > 0 && <p className="mt-6 text-gray-700">{nothing.join(' ')}</p>
      )}
      {next.length > 0 && (
        <Section title="Expected next">
          <ClaimRows claims={next} mixed />
        </Section>
      )}
    </ClaimKeys>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mt-6 space-y-3">
      <h2 id={id} className="text-lg font-semibold text-gray-900">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Beginnings() {
  return (
    <>
      <p className="mt-6">
        <Link to="new">New prediction</Link>
      </p>
      <p className="text-sm text-gray-600">
        Write down what you think will happen, and change your mind as often as you like.
      </p>
      <p className="mt-6">
        <Link to="elicit">How sure are you?</Link>
      </p>
      <p className="text-sm text-gray-600">
        Put a number on how likely you think something is, by comparing it with a spinner or a draw
        of balls.
      </p>
    </>
  )
}
