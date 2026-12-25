import { Fragment, type ReactNode } from 'react'
import PayoutAmount from '../components/PayoutAmount'
import PayoutPreview from '../components/PayoutPreview'
import Link from '../Link'
import { amountInWords, bettersOf, entryIn, riskBefore, rounding, stakeOf, toWager } from './bets'
import { Name, Numbers, Times, TooLate } from './claimParts'
import {
  asOutcomes,
  countsFrom,
  formatDay,
  formatTime,
  hasOthers,
  inTimes,
  inWords,
  isWager,
  lastEntryOf,
  peopleOf,
  resultInWords,
  type Claim,
} from './claims'
import { CARD, NOTE } from './looks'
import { isInRound, nameOfRound, proposalOf, totalsOf } from './proposals'
import PaymentsNow, { type OnMark } from './PaymentsNow'
import { logsSeen, youSeeIt } from './sharing'
import { blindGuess, comparedToGuess, formatScore } from './score'

/** What happened, and the last numbers of everybody. `children` is about what waits for somebody. */
export default function ClaimNow({
  claim,
  onMark = null,
  children,
}: {
  claim: Claim
  onMark?: OnMark | null
  children?: ReactNode
}) {
  const isSeveral = claim.rounds.length > 1
  return (
    <>
      {children}
      {claim.result && <ResultCard claim={claim} result={claim.result} onMark={onMark} />}
      {!claim.result && claim.settlements.length > 0 && (
        <section aria-label="Payments" className={`${CARD} space-y-1 text-sm text-gray-700`}>
          <p>Payments</p>
          <PaymentsNow claim={claim} onMark={onMark} />
          <p>The result is cleared. What is received counts for the next result.</p>
        </section>
      )}
      {claim.rounds.map(round => (
        <Fragment key={round.number}>
          <MadeOffline claim={claim} round={round} />
          {!isSeveral && <Bets claim={claim} round={round} />}
        </Fragment>
      ))}
      {isSeveral && <AllBets claim={claim} />}
      {claim.rounds.length > 0 &&
        !claim.result &&
        !proposalOf(claim) &&
        claim.takesPart &&
        hasOthers(claim) && (
          <p className="text-sm text-gray-700">
            Others with an account take part, so nobody can set the result alone. Whoever knows what
            happened proposes it, and it counts when all have agreed.
          </p>
        )}
      {!claim.waiting ? (
        <Latest claim={claim} />
      ) : (
        !claim.takesPart && (
          <p className="text-sm text-gray-700">
            {claim.rounds.length > 0 ? 'Another round' : 'The wager'} waits for answers. You see its
            numbers once it has started.
          </p>
        )
      )}
    </>
  )
}

/** What happened, who pays, and how good the user's numbers were. */
function ResultCard({
  claim,
  result,
  onMark,
}: {
  claim: Claim
  result: NonNullable<Claim['result']>
  onMark: OnMark | null
}) {
  return (
    <section aria-label="Result" className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <p>Result</p>
      <p className="text-2xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
        {resultInWords(claim.outcomes, result)}
      </p>
      <p>Known since {formatDay(result.knownOn)}</p>
      {result.madeAt !== null && (
        <p>
          {result.madeAt === result.knownAt ? (
            <Times receivedAt={result.setAt} madeAt={result.madeAt} />
          ) : (
            inTimes(result.setAt, result.madeAt)
          )}
        </p>
      )}
      {isWager(claim) && <PaymentsNow claim={claim} onMark={onMark} />}
      {logsSeen(claim).map(({ person, score }) => (
        <p key={person.id} className="pt-2 wrap-anywhere text-gray-900">
          {person.name}:{' '}
          {score === null ? (
            'no score'
          ) : (
            <>
              score <strong>{formatScore(score)}</strong>.{' '}
              {comparedToGuess(score, blindGuess(claim.outcomes.length))}
            </>
          )}
        </p>
      ))}
      {!claim.takesPart ? (
        claim.logs.length > 0 && (
          <p>
            0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.
          </p>
        )
      ) : claim.score !== null ? (
        <>
          <p className="pt-2 text-gray-900">
            Your score: <strong>{formatScore(claim.score)}</strong>.{' '}
            {comparedToGuess(claim.score, blindGuess(claim.outcomes.length))}
          </p>
          <p>
            0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it
            {isWager(claim) && ', also those outside of the bet'}.{' '}
            <Link to="stats">My statistics</Link>
          </p>
        </>
      ) : (
        <p className="pt-2">
          {result.outcome === null
            ? 'Without a valid result there is no score.'
            : claim.logMovedTo !== null
              ? 'Your score is in your own copy, once that has a result.'
              : `${isWager(claim) ? 'You have no score of your own' : 'There is no score'}: the result was known before your first number.`}
        </p>
      )}
    </section>
  )
}

/** For the others in a bet: they may doubt when it was made, and what they can do then. */
function MadeOffline({ claim, round }: { claim: Claim; round: Claim['rounds'][number] }) {
  const entries = round.participants.map(p => entryIn(claim, round, p.participant))
  const { madeAt } = entries[0]
  const isLate = entries.some(e => e.madeAt !== null)
  if (!isLate || round.cancelledAt !== null || claim.result?.outcome === null) return null
  return (
    <section
      aria-label="Made without a connection"
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-gray-900"
    >
      {hasOthers(claim) || madeAt === null ? (
        <p>
          Some numbers of {nameOfRound(claim, round.number)} were made without a connection, and the
          server got them later. “Rounds” shows when.
        </p>
      ) : (
        <p>
          {claim.rounds.length === 1 ? 'This bet' : `Round ${round.number}`} was made on{' '}
          {formatTime(madeAt)} without a connection. The server got it on{' '}
          {formatTime(round.createdAt)}.
        </p>
      )}
      {claim.takesPart && (
        <p className="mt-2">
          The first time counts. It comes from the device, so it could be faked. If you do not trust
          it, you can cancel the bet under “Rounds”{hasOthers(claim) && ', if all in it agree'}.
        </p>
      )}
    </section>
  )
}

/** After what is at risk in the rounds that have started */
function WithWaiting({ claim }: { claim: Claim }) {
  if (claim.atRisk <= riskBefore(claim)) return null
  return ` With the round that waits, it is at most ${amountInWords(claim.atRisk, claim.stakes!)}.`
}

/** What a round is about: before the result what everybody risks, then what they win or lose. */
function Bets({ claim, round }: { claim: Claim; round: Claim['rounds'][number] }) {
  const people = peopleOf(claim)
  const stakes = claim.stakes!
  if (round.cancelledAt !== null) {
    return (
      <p className="text-sm text-gray-700">
        <strong>Cancelled:</strong> {nameOfRound(claim, round.number)} for up to{' '}
        {amountInWords(stakeOf(round), stakes)} each. Nobody pays anything for it.
      </p>
    )
  }
  if (!claim.result) {
    return (
      <div className="space-y-2">
        <p className="text-gray-900">
          {claim.takesPart ? 'You risk' : 'Each of them risks'} at most{' '}
          <strong>{amountInWords(stakeOf(round), stakes)}</strong>.
          {rounding(round.participants.length, stakes)}
          {claim.takesPart && <WithWaiting claim={claim} />}
        </p>
        <PayoutPreview
          {...toWager(bettersOf(claim, round))}
          outcomes={asOutcomes(claim)}
          stakes={stakes}
          claim={claim.text}
          resolvedOutcomeId={null}
        />
      </div>
    )
  }
  if (claim.result.outcome === null) return null
  if (!round.counts) {
    return (
      <p className="text-sm text-gray-700">
        The bet for up to {amountInWords(stakeOf(round), stakes)} each does not count: it started on{' '}
        {formatTime(round.revealedAt)}, when the result was known already.
      </p>
    )
  }
  return (
    <table className="w-full text-sm text-gray-900">
      <caption className="pb-1 text-left text-gray-700">
        The bet for up to {amountInWords(stakeOf(round), stakes)} each
      </caption>
      <thead>
        <tr className="border-b border-gray-300 text-gray-600">
          <th scope="col" className="py-1 text-left font-normal">
            Who
          </th>
          <th scope="col" className="py-1 pl-3 text-right font-normal">
            Brier score
          </th>
          <th scope="col" className="py-1 pl-3 text-right font-normal">
            Wins or loses
          </th>
        </tr>
      </thead>
      <tbody>
        {round.participants.map(p => (
          <tr key={p.participant} className="border-b border-gray-200">
            <th scope="row" className="py-1.5 text-left font-normal wrap-anywhere">
              <Name person={people.find(person => person.id === p.participant)!} />
            </th>
            <td className="py-1.5 pl-3 text-right tabular-nums">{formatScore(p.brier!)}</td>
            <td className="py-1.5 pl-3 text-right font-medium whitespace-nowrap">
              <PayoutAmount amount={p.payout! / 100} stakes={stakes} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Several rounds: what they come to together. “Rounds” has each one of them. */
function AllBets({ claim }: { claim: Claim }) {
  const stakes = claim.stakes!
  const { result } = claim
  const counted = claim.rounds.filter(r => r.counts && r.cancelledAt === null)
  const people = peopleOf(claim).filter(({ id }) =>
    counted.some(r => r.participants.some(p => p.participant === id))
  )
  const own = counted.filter(r => isInRound(claim, r)).length
  const left = claim.rounds.filter(r => !counted.includes(r))
  const won = (id: number) =>
    counted
      .flatMap(r => r.participants)
      .filter(p => p.participant === id)
      .reduce((sum, p) => sum + (p.payout ?? 0), 0)
  const columns = result
    ? [{ id: 0, label: 'Wins or loses', amounts: people.map(p => won(p.id)) }]
    : claim.outcomes.map(({ id, label }) => {
        const totals = totalsOf(claim, id)
        const at = (person: number) => claim.participants.findIndex(p => p.id === person)
        return { id, label, amounts: people.map(p => totals[at(p.id)]) }
      })
  const table = (
    <div
      tabIndex={0}
      role="region"
      aria-label="All rounds together"
      className="overflow-x-auto rounded focus:ring-2 focus:ring-blue-500 focus:outline-none"
    >
      <table className="w-full text-sm text-gray-900">
        <caption className="pb-1 text-left text-gray-700">
          {result
            ? 'All rounds together'
            : 'What everybody wins or loses for each outcome, all rounds together'}
        </caption>
        <thead>
          <tr className="border-b border-gray-300 text-gray-600">
            <th scope="col" className="py-1 text-left font-normal">
              Who
            </th>
            {columns.map(({ id, label }) => (
              <th key={id} scope="col" className="py-1 pl-3 text-right font-normal wrap-anywhere">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {people.map((person, i) => (
            <tr key={person.id} className="border-b border-gray-200">
              <th scope="row" className="min-w-24 py-1.5 text-left font-normal wrap-anywhere">
                <Name person={person} />
              </th>
              {columns.map(({ id, amounts }) => (
                <td key={id} className="py-1.5 pl-3 text-right font-medium whitespace-nowrap">
                  <PayoutAmount amount={amounts[i] / 100} stakes={stakes} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
  return (
    <div className="space-y-2">
      {!result && claim.takesPart && (
        <p className="text-gray-900">
          You risk at most <strong>{amountInWords(riskBefore(claim), stakes)}</strong>
          {own > 1 && ` in ${own} rounds together`}.
          <WithWaiting claim={claim} />
        </p>
      )}
      {left.map(round => (
        <p key={round.number} className="text-sm text-gray-700">
          Round {round.number}{' '}
          {round.cancelledAt !== null
            ? 'is cancelled: nobody pays anything for it.'
            : 'does not count: when it started, the result was known already.'}
        </p>
      ))}
      {counted.length > 0 &&
        result?.outcome !== null &&
        (result ? (
          table
        ) : (
          <details className="text-sm text-gray-900">
            <summary className="min-h-11 cursor-pointer py-2 font-medium text-blue-700">
              What each outcome would pay
            </summary>
            {table}
          </details>
        ))}
    </div>
  )
}

/** The last numbers of everybody. In a wager those of the bet, as the others are not what counts. */
function Latest({ claim }: { claim: Claim }) {
  const isCancelled = (number: number | null) =>
    claim.rounds.some(r => r.number === number && r.cancelledAt !== null)
  return (
    <ul className="space-y-3">
      {peopleOf(claim).map(person => {
        const last = lastEntryOf(claim, person.id)
        const entry = isWager(claim)
          ? (claim.entries
              .filter(e => e.participant === person.id && e.round !== null && !isCancelled(e.round))
              .pop() ?? last)
          : last
        return (
          entry && (
            <li key={person.id} className={CARD}>
              <p className="flex items-center justify-between gap-4 text-sm wrap-anywhere text-gray-700">
                <Name person={person} />
                {claim.rounds.length > 1 && entry.round !== null && (
                  <span className="shrink-0 text-xs text-gray-600">Round {entry.round}</span>
                )}
              </p>
              <Numbers claim={claim} probabilities={entry.probabilities} color={person.color} />
              {entry.note && <p className={NOTE}>{entry.note}</p>}
              <TooLate claim={claim} entry={entry} />
              {last && last !== entry && last.round === null && (
                <p className="mt-2 text-sm wrap-anywhere text-gray-700">
                  Since {formatTime(countsFrom(last))}{' '}
                  {person.isYou ? 'you say' : `${person.name} says`}{' '}
                  <strong>{inWords(claim.outcomes, last.probabilities)}</strong>.{' '}
                  {person.isYou
                    ? `Only ${youSeeIt(claim)}: the bet stays as it is.`
                    : 'The bet stays as it is.'}
                </p>
              )}
            </li>
          )
        )
      })}
    </ul>
  )
}
