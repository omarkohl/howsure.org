import { Fragment, type ReactNode } from 'react'
import PayoutAmount from '../components/PayoutAmount'
import PayoutPreview from '../components/PayoutPreview'
import Link from '../Link'
import { amountInWords, bettersOf, entryIn, rounding, stakeOf, toWager } from './bets'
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
import { nameOfRound, proposalOf } from './proposals'
import { Payments } from './WhatFollows'
import { blindGuess, comparedToGuess, formatScore } from './score'

/** What happened, and the last numbers of everybody. `children` is about what waits for somebody. */
export default function ClaimNow({ claim, children }: { claim: Claim; children?: ReactNode }) {
  return (
    <>
      {children}
      {claim.result && <ResultCard claim={claim} result={claim.result} />}
      {claim.rounds.map(round => (
        <Fragment key={round.number}>
          <MadeOffline claim={claim} round={round} />
          <Bets claim={claim} round={round} />
        </Fragment>
      ))}
      {claim.rounds.length > 0 && !claim.result && !proposalOf(claim) && hasOthers(claim) && (
        <p className="text-sm text-gray-700">
          Others with an account take part, so nobody can set the result alone. Whoever knows what
          happened proposes it, and it counts when all have agreed.
        </p>
      )}
      {!claim.waiting && <Latest claim={claim} />}
    </>
  )
}

/** What happened, who pays, and how good the user's numbers were. */
function ResultCard({ claim, result }: { claim: Claim; result: NonNullable<Claim['result']> }) {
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
      {isWager(claim) && (
        <Payments claim={claim} settlements={claim.settlements} label="Who pays" />
      )}
      {claim.score !== null ? (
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
          Some numbers of this bet were made without a connection, and the server got them later.
          “Rounds” shows when.
        </p>
      ) : (
        <p>
          This bet was made on {formatTime(madeAt)} without a connection. The server got it on{' '}
          {formatTime(round.createdAt)}.
        </p>
      )}
      <p className="mt-2">
        The first time counts. It comes from the device, so it could be faked. If you do not trust
        it, you can cancel the bet under “Rounds”{hasOthers(claim) && ', if all in it agree'}.
      </p>
    </section>
  )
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
          You risk at most <strong>{amountInWords(stakeOf(round), stakes)}</strong>.
          {rounding(round.participants.length, stakes)}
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
              <p className="text-sm wrap-anywhere text-gray-700">
                <Name person={person} />
              </p>
              <Numbers claim={claim} probabilities={entry.probabilities} color={person.color} />
              {entry.note && <p className={NOTE}>{entry.note}</p>}
              <TooLate claim={claim} entry={entry} />
              {last && last !== entry && last.round === null && (
                <p className="mt-2 text-sm wrap-anywhere text-gray-700">
                  Since {formatTime(countsFrom(last))} you say{' '}
                  <strong>{inWords(claim.outcomes, last.probabilities)}</strong>. Only you see that:
                  the bet stays as it is.
                </p>
              )}
            </li>
          )
        )
      })}
    </ul>
  )
}
