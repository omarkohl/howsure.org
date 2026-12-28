import { t } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { call } from './api'
import { amountInWords, entryIn, stakeOf } from './bets'
import { Name, Times, TooLate } from './claimParts'
import {
  countsFor,
  countsFrom,
  formatTime,
  hasOthers,
  inWords,
  isWager,
  peopleOf,
  type Claim,
  type Entry,
  type Person,
} from './claims'
import Chart from './Chart'
import { CARD, NOTE } from './looks'
import { hasHistory } from './shownNumbers'
import { isUnsent } from './outbox'
import { formatScore } from './score'
import { cancelOf, isInRound, proposalOf, whatIsAsked, type Round } from './proposals'
import { asUser } from './session'
import { groupsSeeDeletion, isOwn, whoSees } from './sharing'
import { Button, ErrorText } from '../ui'
import { useRequest } from './useRequest'

/** The bet and the entries outside of it, the newest first. */
export default function ClaimLog({
  claim,
  onDeleted,
  onCancel,
}: {
  claim: Claim
  /** Both are only for those who take part */
  onDeleted?: (claim: Claim) => void
  /** Asks before it proposes to cancel the bet */
  onCancel?: (round: Round) => void
}) {
  const [asked, setAsked] = useState<Entry | null>(null)
  const { error, run } = useRequest()
  const remove = (entry: Entry) =>
    run(async () => {
      const path = { id: claim.id, entry: entry.id }
      onDeleted?.(await asUser(call('delete', '/claims/{id}/entries/{entry}', { path })))
    })
  // A round stands where its first entry is
  const moments = claim.entries.filter(
    (e, i) => e.round === null || claim.entries.findIndex(other => other.round === e.round) === i
  )

  const items = [
    ...moments.map(entry => ({ entry, createdAt: entry.createdAt })),
    ...claim.deletedEntries.map(deleted => ({ ...deleted, entry: null })),
  ].sort((a, b) => a.createdAt - b.createdAt)
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      {hasHistory(claim) && <Chart claim={claim} />}
      <ol reversed className="space-y-3">
        {items.reverse().map((item, i) => {
          const { entry } = item
          if (!entry) {
            return (
              <li key={`deleted ${i}`} className="px-3 text-sm wrap-anywhere text-gray-700">
                {t('Entry of {time} deleted', { time: formatTime(countsFrom(item)) })}
                {isWager(claim) && !isOwn(claim, item) && `, ${nameIn(claim, item.participant)}`}
              </li>
            )
          }
          const round = claim.rounds.find(r => r.number === entry.round)
          return (
            <li key={entry.id} className={CARD}>
              {round ? (
                <RoundCard claim={claim} round={round} onCancel={() => onCancel?.(round)} />
              ) : entry.round !== null ? (
                <WaitingCard claim={claim} round={entry.round} />
              ) : (
                <EntryCard claim={claim} entry={entry} onDelete={() => setAsked(entry)} />
              )}
            </li>
          )
        })}
      </ol>
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && remove(asked)}
        title={t('Delete this entry?')}
        message={
          asked
            ? [
                t('“{numbers}” of {time} will be gone. You cannot undo this.', {
                  numbers: inWords(claim.outcomes, asked.probabilities),
                  time: formatTime(countsFrom(asked)),
                }),
                groupsSeeDeletion(claim),
                claim.score !== null && countsFor(claim, asked) && t('Your score changes with it.'),
              ]
                .filter(Boolean)
                .join(' ')
            : ''
        }
        confirmLabel={t('Delete')}
      />
    </>
  )
}

function EntryCard({
  claim,
  entry,
  onDelete,
}: {
  claim: Claim
  entry: Entry
  onDelete: () => void
}) {
  const who = whoSees(claim, entry)
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs wrap-anywhere text-gray-600">
          <Times receivedAt={entry.createdAt} madeAt={entry.madeAt} />
          {who && ` · ${who}`}
          {isUnsent(entry) && ` · ${t('waiting to be sent')}`}
        </p>
        {entry.mayDelete && (
          <Button
            look="quiet"
            name={t('Delete the entry of {time}', { time: formatTime(countsFrom(entry)) })}
            onClick={onDelete}
          >
            {t('Delete')}
          </Button>
        )}
      </div>
      <p className="text-sm font-semibold wrap-anywhere text-gray-900">
        {isWager(claim) && !isOwn(claim, entry) && `${nameIn(claim, entry.participant)}: `}
        {inWords(claim.outcomes, entry.probabilities)}
      </p>
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <TooLate claim={claim} entry={entry} />
    </>
  )
}

const nameIn = (claim: Claim, participant: number) =>
  peopleOf(claim).find(p => p.id === participant)!.name

/** Without others, the user has typed all of a round at once. */
const isTogether = (claim: Claim) => !hasOthers(claim)

/** What the user has typed for the round that waits. */
function WaitingCard({ claim, round }: { claim: Claim; round: number }) {
  const people = peopleOf(claim)
  return (
    <>
      <p className="text-xs text-gray-600">
        {t('{time} · only you see these numbers', { time: formatTime(claim.waiting!.createdAt) })}
      </p>
      <h2 className="mt-1 text-sm font-semibold text-gray-900">
        {t('Wager · waiting for answers')}
      </h2>
      <ul className="mt-2 space-y-2 text-sm text-gray-900">
        {claim.entries
          .filter(entry => entry.round === round)
          .map(entry => (
            <Said
              key={entry.id}
              claim={claim}
              person={people.find(p => p.id === entry.participant)!}
              entry={entry}
            />
          ))}
      </ul>
    </>
  )
}

/** The numbers of a person in a round. */
function Said({
  claim,
  person,
  entry,
  bet,
}: {
  claim: Claim
  person: Person
  entry: Entry
  /** What they risk, or have won or lost */
  bet?: string
}) {
  return (
    <li className="wrap-anywhere">
      <Name person={person} />{' '}
      <strong className="align-middle">{inWords(claim.outcomes, entry.probabilities)}</strong>
      {bet && <span className="align-middle text-gray-700"> · {bet}</span>}
      {entry.madeAt !== null && !isTogether(claim) && (
        <p className="text-xs text-gray-600">
          <Times receivedAt={entry.createdAt} madeAt={entry.madeAt} />
        </p>
      )}
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <TooLate claim={claim} entry={entry} />
    </li>
  )
}

type Bet = Round['participants'][number]

function RoundCard({
  claim,
  round,
  onCancel,
}: {
  claim: Claim
  round: Round
  onCancel: () => void
}) {
  const people = peopleOf(claim)
  const together = isTogether(claim)
  const stakes = claim.stakes!
  const most = stakeOf(round)
  const betOf = ({ maxBet, payout, brier }: Bet, isYou: boolean): string | undefined => {
    if (payout !== null && brier !== null) {
      const amount = amountInWords(Math.abs(payout), stakes)
      const won = payout === 0 ? t('nothing to pay') : payoutInWords(payout > 0, isYou, amount)
      return t('{won}, Brier score {value}', { won, value: formatScore(brier) })
    }
    // The lowest amount counts for all, and the heading says it
    return maxBet > most
      ? isYou
        ? t('were ready to bet {amount}', { amount: amountInWords(maxBet, stakes) })
        : t('was ready to bet {amount}', { amount: amountInWords(maxBet, stakes) })
      : undefined
  }
  const said = (
    <ul className="mt-2 space-y-2 text-sm text-gray-900">
      {round.participants.map(p => {
        const person = people.find(person => person.id === p.participant)!
        return (
          <Said
            key={p.participant}
            claim={claim}
            person={person}
            entry={entryIn(claim, round, p.participant)}
            bet={betOf(p, person.isYou)}
          />
        )
      })}
    </ul>
  )
  return (
    <>
      <p className="text-xs text-gray-600">
        {together ? (
          <Times
            receivedAt={round.createdAt}
            madeAt={entryIn(claim, round, round.participants[0].participant).madeAt}
          />
        ) : (
          t('Started {time}', { time: formatTime(round.revealedAt) })
        )}
      </p>
      <h2 className="mt-1 text-sm font-semibold text-gray-900">
        {t('Wager · up to {amount} each', { amount: amountInWords(most, stakes) })}
        {round.cancelledAt !== null && ` · ${t('cancelled')}`}
      </h2>
      {round.cancelledAt !== null ? (
        <p className="text-sm text-gray-700">
          {t('Since {time}. Nobody pays anything for it.', { time: formatTime(round.cancelledAt) })}
        </p>
      ) : (
        !round.counts && (
          <p className="text-sm text-gray-700">
            {t('It does not count: when it started, the result was known already.')}
          </p>
        )
      )}
      {said}
      {round.mayCancel ? (
        <Button look="quiet" onClick={onCancel}>
          {t('Cancel the wager')}
        </Button>
      ) : (
        <WhyNotCancel claim={claim} round={round} />
      )}
    </>
  )
}

/** For somebody who could cancel the bet at another time */
function WhyNotCancel({ claim, round }: { claim: Claim; round: Round }) {
  const open = cancelOf(claim)
  if (round.cancelledAt !== null || !isInRound(claim, round)) return null
  const asked = whatIsAsked(claim)
  const why =
    open?.round === round.number
      ? t('It is proposed to cancel the wager: see above.')
      : asked
        ? t(
            'First all have to decide {asked}: see above. After that, you can propose to cancel the wager.',
            { asked }
          )
        : proposalOf(claim) &&
          t(
            'While a result is proposed, nobody can cancel the wager. If you want that, do not agree, or withdraw the proposal.'
          )
  return why && <p className="mt-2 text-sm text-gray-700">{why}</p>
}

function payoutInWords(isWon: boolean, isYou: boolean, amount: string): string {
  if (isYou) return isWon ? t('win {amount}', { amount }) : t('lose {amount}', { amount })
  return isWon ? t('wins {amount}', { amount }) : t('loses {amount}', { amount })
}
