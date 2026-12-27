import type { ReactNode } from 'react'
import Link from '../Link'
import { amountInWords } from './bets'
import Calibration from './Calibration'
import { formatDay } from './claims'
import { monthsAgo } from './days'
import KindBadge from './KindBadge'
import { CARD } from './looks'
import { CopyNote } from './notes'
import Pills from '../ui/Pills'
import { comparedToGuess, formatScore } from './score'
import ScoreChart, { LEAST_DOTS } from './ScoreChart'
import { useShortcuts } from './shortcuts'
import {
  balances,
  calibration,
  extremes,
  filtered,
  KINDS,
  summary,
  type Balance,
  type Finished,
  type Kind,
  type Scored,
} from './stats'
import { Button, ErrorText, Page } from '../ui'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'

const KIND_NAMES: Record<Kind, string> = {
  all: 'All',
  predictions: 'Predictions',
  wagers: 'Wagers',
}

const PERIODS = ['ever', 'year', 'quarter'] as const
type Period = (typeof PERIODS)[number]
const PERIOD_NAMES: Record<Period, string> = {
  ever: 'All time',
  year: 'Last 12 months',
  quarter: 'Last 3 months',
}
const MONTHS = { ever: null, year: 12, quarter: 3 }

/** Both filters are in the address, for coming back from a claim. */
type View = `${Kind}-${Period}`
const VIEWS = KINDS.flatMap(kind => PERIODS.map((period): View => `${kind}-${period}`))

/** With fewer results, a score says more about luck. */
const ENOUGH = 10

/** How good the predictions of the user are. */
export default function StatsPage() {
  const loaded = useLoad('/me/stats', undefined)
  const { data, error, retry } = loaded
  return (
    <Page title="My statistics" wide>
      <CopyNote {...loaded} />
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">Loading…</p>
      ) : data.claims.length === 0 ? (
        <div className="mt-6 max-w-2xl space-y-4 text-gray-700">
          <p>
            Nothing is finished yet. As soon as one of your predictions has a result, you see here
            how good it was.
          </p>
          <Link to="claims">Go to your predictions</Link>
        </div>
      ) : (
        <Statistics all={data.claims} />
      )}
    </Page>
  )
}

function Statistics({ all }: { all: Finished[] }) {
  const { view, show } = useHashView(VIEWS)
  const [kind, period] = view.split('-') as [Kind, Period]
  const showKind = (next: Kind) => show(`${next}-${period}`)
  useShortcuts([
    { keys: 'a', label: 'All', run: () => showKind('all') },
    { keys: 'p', label: 'Only predictions', run: () => showKind('predictions') },
    { keys: 'w', label: 'Only wagers', run: () => showKind('wagers') },
  ])
  const months = MONTHS[period]
  const claims = filtered(all, kind, months === null ? null : monthsAgo(months))
  const found = summary(claims)
  const money = balances(claims)
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        <Pills
          label="Result known"
          options={PERIODS.map(value => ({ value, name: PERIOD_NAMES[value] }))}
          value={period}
          onChange={next => show(`${kind}-${next}`)}
        />
        <Pills
          label="Show"
          options={KINDS.map(value => ({ value, name: KIND_NAMES[value] }))}
          value={kind}
          onChange={next => showKind(next === kind ? 'all' : next)}
        />
      </div>
      {/* Always there, so that screen readers notice when the number changes */}
      <p role="status" className="mt-4 text-sm text-gray-600">
        {claims.length === 1 ? '1 result' : `${claims.length} results`}
        {claims.length > 0 &&
          claims.length < ENOUGH &&
          `. With fewer than ${ENOUGH}, the numbers still say more about luck than about you.`}
      </p>
      {claims.length === 0 && (
        <div className="mt-4 space-y-3 text-gray-700">
          <p>Nothing was finished here in this time.</p>
          <Button onClick={() => show(VIEWS[0])}>Show all</Button>
        </div>
      )}
      <div className="space-y-10">
        {found ? (
          <>
            <Tiles found={found} />
            <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
              <div className="min-w-0 space-y-10 empty:hidden">
                {found.scored.length >= LEAST_DOTS && <ScoreChart {...found} />}
                <Extremes scored={found.scored} />
              </div>
              <Calibration groups={calibration(claims)} />
            </div>
          </>
        ) : (
          claims.length > 0 && (
            <p className="mt-4 text-gray-700">
              There is no score: these results were known before your first number, or your numbers
              count in your own copy.
            </p>
          )
        )}
        {money.length > 0 && <Money balances={money} />}
        {claims.length > 0 && <Results claims={claims} />}
      </div>
    </>
  )
}

const inPercent = (part: number) => `${Math.round(part * 100)}%`
const signed = (text: string, value: number) => (value > 0 ? '+' : value < 0 ? '−' : '') + text

function Tiles({ found }: { found: NonNullable<ReturnType<typeof summary>> }) {
  const { score, guess, lead, favorites, updates } = found
  return (
    <div>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile name="Average score" value={formatScore(score)}>
          {comparedToGuess(score, guess)}
        </Tile>
        <Tile
          name="Lead over a blind guess"
          value={signed(inPercent(Math.abs(lead)), Math.round(lead * 100))}
        >
          100% is perfect, 0% is as good as guessing.
        </Tile>
        <Tile
          name="Your favorite happened"
          value={favorites ? inPercent(favorites.right / favorites.claims) : '–'}
        >
          {favorites
            ? `${favorites.right} of ${favorites.claims} times. You gave it ${inPercent(favorites.said / 10_000)} on average${verdict(favorites)}.`
            : 'You never had one: your most likely outcomes were equally likely.'}
        </Tile>
        <Tile
          name="Changing your mind"
          value={updates ? `${formatScore(updates.first)} → ${formatScore(updates.last)}` : '–'}
        >
          {updates
            ? `The scores of your first and of your last numbers, for the ${updates.claims === 1 ? 'one claim' : `${updates.claims} claims`} that you updated. ${helped(updates)}`
            : 'Update your numbers when you learn something new. Then you see here whether that helps.'}
        </Tile>
      </dl>
      <p className="mt-3 max-w-3xl text-sm text-gray-600">
        Your score is the Brier score: 0 is perfect, 2 is the worst. In each claim, a number counts
        for as long as you kept it. A blind guess gives every outcome the same probability.
      </p>
    </div>
  )
}

function verdict({ said, right, claims }: { said: number; right: number; claims: number }) {
  if (claims < ENOUGH) return ''
  const difference = Math.round(said / 100) - Math.round((right / claims) * 100) // as shown
  if (difference > 5) return ': you are a bit too sure'
  return difference < -5 ? ': you could be more sure' : ', which fits well'
}

function helped({ first, last }: { first: number; last: number }) {
  if (formatScore(first) === formatScore(last)) return 'It made no difference.'
  return last < first ? 'It helped.' : 'It did not help.'
}

const Tile = ({ name, value, children }: { name: string; value: string; children: ReactNode }) => (
  <div className={CARD}>
    <dt className="text-sm text-gray-700">{name}</dt>
    <dd>
      <span className="block text-2xl font-semibold text-gray-900">{value}</span>
      <span className="mt-1 block text-xs text-gray-600">{children}</span>
    </dd>
  </div>
)

function Extremes({ scored }: { scored: Scored[] }) {
  const { best, worst } = extremes(scored)
  if (best.length === 0) return null
  return (
    <div className="space-y-8">
      <Few title="Your best calls" claims={best} />
      <Few title="Your biggest surprises" claims={worst} />
    </div>
  )
}

const Few = ({ title, claims }: { title: string; claims: Scored[] }) => (
  <section className="min-w-0">
    <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
    <ol className="mt-1 divide-y divide-gray-200 text-sm">
      {claims.map(claim => (
        <li key={claim.id} className="flex items-baseline justify-between gap-4 py-2">
          <span className="min-w-0 wrap-anywhere">
            <ToClaim claim={claim} />
          </span>
          <span className="text-gray-900 tabular-nums">{formatScore(claim.score)}</span>
        </li>
      ))}
    </ol>
  </section>
)

const ToClaim = ({ claim }: { claim: Finished }) => (
  <Link to="claims" suffix={`/${claim.id}`}>
    {claim.text}
  </Link>
)

const HEAD = 'py-1 pl-3 text-right font-normal first:pl-0 first:text-left'
const CELL = 'py-1.5 pl-3 text-right tabular-nums'

function Head({ names }: { names: string[] }) {
  return (
    <thead>
      <tr className="border-b border-gray-300 text-gray-600">
        {names.map(name => (
          <th key={name} scope="col" className={HEAD}>
            {name}
          </th>
        ))}
      </tr>
    </thead>
  )
}

function Money({ balances }: { balances: Balance[] }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-900">What your wagers brought</h2>
      <table className="mt-1 w-full max-w-lg text-sm text-gray-900">
        <caption className="sr-only">Wins, losses and the balance</caption>
        <Head names={['Balance', 'Won', 'Lost']} />
        <tbody>
          {balances.map(({ stakes, total, won, lost }) => (
            <tr key={stakes} className="border-b border-gray-200">
              <th scope="row" className="py-1.5 text-left font-medium">
                {signed(amountInWords(Math.abs(total), stakes), total)}
              </th>
              <td className={CELL}>{won}</td>
              <td className={CELL}>{lost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Results({ claims }: { claims: Finished[] }) {
  return (
    <details className="text-sm text-gray-900">
      <summary className="min-h-11 cursor-pointer py-2 font-medium text-blue-700">
        All results as a table
      </summary>
      <table className="w-full">
        <caption className="sr-only">All results, the last one first</caption>
        <Head names={['Claim', 'Known since', 'Score']} />
        <tbody>
          {[...claims].reverse().map(claim => (
            <tr key={claim.id} className="border-b border-gray-200">
              <th scope="row" className="py-1.5 text-left font-normal wrap-anywhere">
                <ToClaim claim={claim} /> {claim.stakes !== null && <KindBadge isWager />}
              </th>
              <td className={`${CELL} whitespace-nowrap`}>{formatDay(claim.knownOn)}</td>
              <td className={CELL}>{claim.score === null ? '–' : formatScore(claim.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
