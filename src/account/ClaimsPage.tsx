import Link from '../Link'
import type { components } from './api-types'
import { payoutInWords } from './bets'
import { DELETED, formatDay, inWords, resultInWords } from './claims'
import { CopyNote } from './notes'
import { Button, ErrorText, Page } from './ui'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'

const STATES = ['open', 'finished'] as const

/** The claims of the user: predictions, or wagers with other people. */
export default function ClaimsPage({ wagers }: { wagers: boolean }) {
  const { view: state, show } = useHashView(STATES)
  const kind = wagers ? 'wagers' : 'predictions'
  return (
    <Page title={wagers ? 'Wagers' : 'Predictions'}>
      <div role="group" aria-label="Show" className="mt-4 flex gap-2">
        {STATES.map(s => (
          <button
            key={s}
            type="button"
            aria-pressed={s === state}
            onClick={() => show(s)}
            className={`min-h-11 rounded-full border px-4 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none ${
              s === state
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-gray-400 bg-white text-gray-700'
            }`}
          >
            {s === 'open' ? 'Open' : 'Finished'}
          </button>
        ))}
      </div>
      <List key={state} kind={kind} state={state} />
    </Page>
  )
}

const EMPTY = {
  predictions: {
    open: 'You have no open predictions. What do you think will happen?',
    finished: 'None of your predictions has a result yet.',
  },
  wagers: {
    open: 'You have no open wagers. A wager starts with a prediction.',
    finished: 'None of your wagers has a result yet.',
  },
}

type Summary = components['schemas']['ClaimSummary']
interface Shown {
  kind: keyof typeof EMPTY
  state: (typeof STATES)[number]
}

function List({ kind, state }: Shown) {
  const loaded = useLoad('/claims', { query: { kind, state } })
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
        <Claims claims={data.claims} kind={kind} state={state} />
      ) : (
        <p className="mt-6 text-gray-600">Loading…</p>
      )}
    </>
  )
}

function Claims({ claims, kind, state }: { claims: Summary[] } & Shown) {
  if (claims.length === 0) {
    return (
      <div className="mt-6 space-y-4 text-gray-700">
        <p>{EMPTY[kind][state]}</p>
        {state === 'open' && <Link to="new">New prediction</Link>}
      </div>
    )
  }
  return (
    <ul className="mt-6 space-y-3">
      {claims.map(claim => (
        <li key={claim.id}>
          <Link
            to="claims"
            suffix={`/${claim.id}`}
            className="block rounded-lg border border-gray-200 bg-white p-3 wrap-anywhere hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <span className="block font-medium text-gray-900">{claim.text}</span>
            <span className="mt-1 block text-sm text-gray-700">
              {kind === 'wagers' && 'You say '}
              {inWords(claim.outcomes, claim.probabilities)}
            </span>
            {kind === 'wagers' && (
              <span className="mt-1 block text-sm text-gray-700">
                With {claim.others.map(name => name ?? DELETED).join(', ')}
              </span>
            )}
            {claim.result ? (
              <span className="mt-1 block text-sm font-medium text-gray-900">
                Result: {resultInWords(claim.outcomes, claim.result)}
                {claim.payout !== null && `. ${payoutInWords(claim.payout, claim.stakes!)}`}
              </span>
            ) : (
              claim.expectedOn && (
                <span className="mt-1 block text-sm text-gray-600">
                  Result expected on {formatDay(claim.expectedOn)}
                </span>
              )
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}
