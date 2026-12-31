import Trans from '../i18n/Trans'
import type { ReactNode } from 'react'
import { listOf, t } from '../i18n'
import PayoutAmount from '../components/PayoutAmount'
import PayoutPreview from '../components/PayoutPreview'
import Link from '../Link'
import { amountInWords, bettersOf, entryIn, rounding, stakeOf, toWager } from './bets'
import Apart from './Apart'
import { Name, Times, TooLate } from './claimParts'
import {
  asOutcomes,
  countsFor,
  timeOf,
  formatDay,
  formatTime,
  hasOthers,
  inTimes,
  inWords,
  isWager,
  lastEntryOf,
  peopleOf,
  startOf,
  percent,
  resultInWords,
  type Claim,
  type Entry,
  type Person,
} from './claims'
import { dayOf } from './days'
import Face from '../ui/Face'
import { CARD } from './looks'
import { isInRound } from './proposals'
import PaymentsNow, { type OnMark } from './PaymentsNow'
import { logsSeen, onlyYouSeeIt } from './sharing'
import { blindGuess, comparedToGuess, formatScore } from './score'
import { closestTo, faceOf, shownNumbers } from './shownNumbers'
import Spread from './Spread'

/** What everybody thinks, or what happened. `children` is about what waits for somebody. */
export default function ClaimNow({
  claim,
  onMark = null,
  children,
}: {
  claim: Claim
  onMark?: OnMark | null
  children?: ReactNode
}) {
  const [round] = claim.rounds
  const numbers = claim.waiting ? [] : shownNumbers(claim)
  return (
    <>
      {children}
      {claim.result && <ResultCard claim={claim} result={claim.result} onMark={onMark} />}
      {!claim.result && claim.settlements.length > 0 && (
        <section aria-label={t('Payments')} className={`${CARD} space-y-1 text-sm text-gray-700`}>
          <p>{t('Payments')}</p>
          <PaymentsNow claim={claim} onMark={onMark} />
          <p>{t('The result is cleared. What is received counts for the next result.')}</p>
        </section>
      )}
      {round && <MadeEarlier claim={claim} round={round} />}
      {numbers.length === 1 && !claim.result && <OnlyOne claim={claim} {...numbers[0]} />}
      {(numbers.length > 1 || (numbers.length === 1 && claim.outcomes.length > 2)) && (
        <Spread claim={claim} />
      )}
      <Apart claim={claim} />
      <Reasons claim={claim} />
      {round && <Bets claim={claim} round={round} />}
      {claim.waiting && !claim.takesPart && (
        <p className="text-sm text-gray-700">
          {t('The wager waits for answers. You see its numbers once it has started.')}
        </p>
      )}
    </>
  )
}

function OnlyOne({ claim, person, entry }: { claim: Claim; person: Person; entry: Entry }) {
  const says = inWords(claim.outcomes, entry.probabilities)
  return (
    <p className="text-lg wrap-anywhere text-gray-900">
      {person.isYou ? t('You say') : t('{name} says', { name: person.name })}{' '}
      <strong>{says}</strong>.
    </p>
  )
}

/** Who was right, in words. The money comes after it. */
function Closest({ claim }: { claim: Claim }) {
  const best = closestTo(claim)
  const outcome = claim.outcomes.findIndex(o => o.id === claim.result?.outcome)
  if (outcome < 0) return null
  const own = shownNumbers(claim).find(({ person }) => person.isYou)
  const given = own && own.entry.probabilities[outcome] / 100
  const number = best.length > 0 && percent(best[0].entry.probabilities[outcome])
  const isYou = best.length === 1 && best[0].person.isYou
  return (
    <div className="space-y-1 text-base wrap-anywhere text-gray-900">
      {number && (
        <p>
          {isYou
            ? t('You were closest, with {number} for what happened.', { number })
            : best.length > 1
              ? t('{names} were closest, with {number} for what happened.', {
                  names: listOf(best.map(({ person }) => person.name)),
                  number,
                })
              : t('{name} was closest, with {number} for what happened.', {
                  name: best[0].person.name,
                  number,
                })}
        </p>
      )}
      {given !== undefined && (
        <p>
          {given < 35
            ? t('You gave it only {given}%. What did you miss? A surprise is a good teacher.', {
                given,
              })
            : given < 60
              ? t('You gave it {given}%. You were unsure, and that was reasonable.', { given })
              : t('You gave it {given}%. You saw it coming.', { given })}
        </p>
      )}
    </div>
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
    <section aria-label={t('Result')} className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <p>{t('Result')}</p>
      <p className="text-2xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
        {resultInWords(claim.outcomes, result)}
      </p>
      <Closest claim={claim} />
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
            t('no score')
          ) : (
            <>
              <Trans
                text="score {number}. {comparison}"
                number={<strong>{formatScore(score)}</strong>}
                comparison={comparedToGuess(score, blindGuess(claim.outcomes.length))}
              />
            </>
          )}
        </p>
      ))}
      {!claim.takesPart ? (
        claim.logs.length > 0 && (
          <p>
            {t(
              '0 is perfect, 2 is the worst. Each number counts for as long as it was the last one.'
            )}
          </p>
        )
      ) : claim.score !== null ? (
        <>
          <p className="pt-2 text-gray-900">
            <Trans
              text="Your score: {number}. {comparison}"
              number={<strong>{formatScore(claim.score)}</strong>}
              comparison={comparedToGuess(claim.score, blindGuess(claim.outcomes.length))}
            />
          </p>
          <details>
            <summary className="min-h-8 cursor-pointer content-center text-blue-700">
              {t('What does the score mean?')}
            </summary>
            <p>
              {isWager(claim)
                ? t(
                    '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it, also those outside of the wager.'
                  )
                : t(
                    '0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.'
                  )}{' '}
              <Link to="stats">{t('My statistics')}</Link>
            </p>
          </details>
        </>
      ) : (
        <p className="pt-2">
          {result.outcome === null
            ? t('Without a valid result there is no score.')
            : claim.logMovedTo !== null
              ? t('Your score is in your own copy, once that has a result.')
              : isWager(claim)
                ? t('You have no score of your own: the result was known before your first number.')
                : t('There is no score: the result was known before your first number.')}
        </p>
      )}
      <p className="pt-1 text-xs text-gray-600">{knownInWords(result)}</p>
    </section>
  )
}

/**
 * Somebody can enter a result later and say since when it was known. That decides which numbers count, also in the
 * rankings of a group, so everybody sees both days.
 */
function knownInWords({ knownOn, knownAt, setAt, madeAt }: NonNullable<Claim['result']>): string {
  const day = formatDay(knownOn)
  // With `madeAt`, both times are there already
  return madeAt === null && setAt - knownAt >= 60
    ? t('Known since {day}, entered {day2}', { day, day2: formatDay(dayOf(setAt)) })
    : t('Known since {day}', { day })
}

/** For the others in a bet: they may doubt when it was made, and what they can do then. */
function MadeEarlier({ claim, round }: { claim: Claim; round: Claim['rounds'][number] }) {
  const entries = round.participants.map(p => entryIn(claim, round, p.participant))
  const { madeAt } = entries[0]
  const isLate = entries.some(e => e.madeAt !== null)
  if (!isLate || round.cancelledAt !== null || claim.result?.outcome === null) return null
  return (
    <section
      aria-label={t('Made earlier')}
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-gray-900"
    >
      {hasOthers(claim) || madeAt === null ? (
        <p>
          {t(
            'Some numbers of the wager are older than the moment at which the server got them. “Log” shows both.'
          )}
        </p>
      ) : (
        <p>
          {t('This wager is from {time}. The server got it on {time2}.', {
            time: timeOf({ createdAt: round.createdAt, madeAt }),
            time2: formatTime(round.createdAt),
          })}
        </p>
      )}
      {claim.takesPart && (
        <p className="mt-2">
          {t('The first time counts. Nobody can check it.')}{' '}
          {hasOthers(claim) &&
            t('If you do not trust it, you can cancel the wager under “Log”, if all in it agree.')}
        </p>
      )}
    </section>
  )
}

/** What the bet is about: before the result what everybody risks, then what they win or lose. */
function Bets({ claim, round }: { claim: Claim; round: Claim['rounds'][number] }) {
  const people = peopleOf(claim)
  const stakes = claim.stakes!
  if (round.cancelledAt !== null) {
    return (
      <p className="text-sm text-gray-700">
        <Trans
          text="{cancelled} the wager for up to {amount} each. Nobody pays anything for it."
          cancelled={<strong>{t('Cancelled:')}</strong>}
          amount={amountInWords(stakeOf(round), stakes)}
        />
      </p>
    )
  }
  if (!claim.result) {
    return (
      <div className="space-y-2">
        <p className="text-gray-900">
          <Trans
            text={
              isInRound(claim, round)
                ? 'You risk at most {amount}.'
                : 'Each of them risks at most {amount}.'
            }
            amount={<strong>{amountInWords(stakeOf(round), stakes)}</strong>}
          />{' '}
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
        {t(
          'The wager for up to {amount} each does not count: it started on {time}, when the result was known already.',
          { amount: amountInWords(stakeOf(round), stakes), time: startOf(round) }
        )}
      </p>
    )
  }
  return (
    <table className="w-full text-sm text-gray-900">
      <caption className="pb-1 text-left text-gray-700">
        {t('The wager for up to {amount} each', { amount: amountInWords(stakeOf(round), stakes) })}
      </caption>
      <thead>
        <tr className="border-b border-gray-300 text-gray-600">
          <th scope="col" className="py-1 text-left font-normal">
            {t('Who')}
          </th>
          <th scope="col" className="py-1 pl-3 text-right font-normal">
            {t('Brier score')}
          </th>
          <th scope="col" className="py-1 pl-3 text-right font-normal">
            {t('Wins or loses')}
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

/** Why they think so, and what is new since the bet. Nothing for whoever has only given a number. */
function Reasons({ claim }: { claim: Claim }) {
  if (claim.waiting) return null
  const lines = shownNumbers(claim).flatMap(({ person, entry }) => {
    const last = lastEntryOf(claim, person.id)
    const newer = last && last !== entry && last.round === null ? last : null
    const late = <TooLate claim={claim} entry={entry} />
    return entry.note || newer || !countsFor(claim, entry) ? [{ person, entry, newer, late }] : []
  })
  if (lines.length === 0) return null
  return (
    <ul aria-label={t('Reasons')} className="space-y-3">
      {lines.map(({ person, entry, newer, late }) => {
        const face = faceOf(claim, person)
        return (
          <li key={person.id} className="flex gap-3">
            <Face person={person.isYou ? null : face.person} isGuest={face.isGuest} />
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-gray-100 px-3.5 py-2 text-gray-900">
              <p className="text-xs font-medium wrap-anywhere text-gray-600">{person.name}</p>
              {entry.note && <p className="wrap-anywhere whitespace-pre-wrap">{entry.note}</p>}
              {late}
              {newer && (
                <p className="text-sm wrap-anywhere">
                  <Trans
                    text={
                      person.isYou
                        ? 'Since {time} you say {numbers}.'
                        : 'Since {time} {name} says {numbers}.'
                    }
                    time={timeOf(newer)}
                    name={person.name}
                    numbers={<strong>{inWords(claim.outcomes, newer.probabilities)}</strong>}
                  />{' '}
                  {person.isYou && `${onlyYouSeeIt(claim)}. `}
                  {t('The wager stays as it is.')}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
