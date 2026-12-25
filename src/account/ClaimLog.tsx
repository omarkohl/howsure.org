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
import { CARD, NOTE } from './looks'
import { isUnsent } from './outbox'
import { formatScore } from './score'
import { cancelOf, changeOf, isInRound, nameOfRound, proposalOf, type Round } from './proposals'
import { asUser } from './session'
import { groupsSee, isOwn, whoSees } from './sharing'
import { Button, ErrorText } from './ui'
import { useRequest } from './useRequest'

/** All rounds and the entries outside of them, the newest first. */
export default function ClaimLog({
  claim,
  onDeleted,
  onCancel,
}: {
  claim: Claim
  /** Both are only for those who take part */
  onDeleted?: (claim: Claim) => void
  /** Asks before it proposes to cancel a round */
  onCancel?: (round: Round) => void
}) {
  const [asked, setAsked] = useState<Entry | null>(null)
  const { error, run } = useRequest()
  const remove = (entry: Entry) =>
    run(async () => {
      const path = { id: claim.id, entry: entry.id }
      onDeleted?.(await asUser(call('delete', '/claims/{id}/entries/{entry}', { path })))
    })
  const newest = claim.rounds[claim.rounds.length - 1]
  // A round stands where its first entry is
  const moments = claim.entries.filter(
    (e, i) => e.round === null || claim.entries.findIndex(other => other.round === e.round) === i
  )
  const see = groupsSee(claim, 'still ')
  const items = [
    ...moments.map(entry => ({ entry, createdAt: entry.createdAt })),
    ...claim.deletedEntries.map(deleted => ({ ...deleted, entry: null })),
  ].sort((a, b) => a.createdAt - b.createdAt)
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <ol reversed className="space-y-3">
        {items.reverse().map((item, i) => {
          const { entry } = item
          if (!entry) {
            return (
              <li key={`deleted ${i}`} className="px-3 text-sm wrap-anywhere text-gray-700">
                Entry of {formatTime(countsFrom(item))} deleted
                {isWager(claim) && !isOwn(claim, item) && `, ${nameIn(claim, item.participant)}`}
              </li>
            )
          }
          const round = claim.rounds.find(r => r.number === entry.round)
          return (
            <li key={entry.id} className={CARD}>
              {round ? (
                <RoundCard
                  claim={claim}
                  round={round}
                  startsOpen={claim.rounds.length < 3 || round === newest}
                  onCancel={() => onCancel?.(round)}
                />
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
        title="Delete this entry?"
        message={
          asked
            ? `“${inWords(claim.outcomes, asked.probabilities)}” of ${formatTime(countsFrom(asked))} will be gone. You cannot undo this.${see ? ` ${see} that there was an entry, and when.` : ''}${claim.score !== null && countsFor(claim, asked) ? ' Your score changes with it.' : ''}`
            : ''
        }
        confirmLabel="Delete"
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
          {isUnsent(entry) && ' · waiting to be sent'}
        </p>
        {entry.mayDelete && (
          <Button
            look="quiet"
            name={`Delete the entry of ${formatTime(countsFrom(entry))}`}
            onClick={onDelete}
          >
            Delete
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
        {formatTime(claim.waiting!.createdAt)} · only you see these numbers
      </p>
      <h2 className="mt-1 text-sm font-semibold text-gray-900">
        Round {round} · waiting for answers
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
  startsOpen,
  onCancel,
}: {
  claim: Claim
  round: Round
  /** With many rounds, the numbers of the older ones have to be asked for */
  startsOpen: boolean
  onCancel: () => void
}) {
  const people = peopleOf(claim)
  const together = isTogether(claim)
  const stakes = claim.stakes!
  const most = stakeOf(round)
  const betOf = ({ maxBet, payout, brier }: Bet, isYou: boolean): string | undefined => {
    if (payout !== null && brier !== null) {
      const amount = amountInWords(Math.abs(payout), stakes)
      const verb = payout > 0 ? 'win' : 'lose'
      const won = payout === 0 ? 'nothing to pay' : `${verb}${isYou ? '' : 's'} ${amount}`
      return `${won}, Brier score ${formatScore(brier)}`
    }
    // The lowest amount counts for all, and the heading says it
    return maxBet > most
      ? `${isYou ? 'were' : 'was'} ready to bet ${amountInWords(maxBet, stakes)}`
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
          `Started ${formatTime(round.revealedAt)}`
        )}
      </p>
      <h2 className="mt-1 text-sm font-semibold text-gray-900">
        Round {round.number} · up to {amountInWords(most, stakes)} each
        {round.cancelledAt !== null && ' · cancelled'}
      </h2>
      {round.cancelledAt !== null ? (
        <p className="text-sm text-gray-700">
          Since {formatTime(round.cancelledAt)}. Nobody pays anything for it.
        </p>
      ) : (
        !round.counts && (
          <p className="text-sm text-gray-700">
            It does not count: when it started, the result was known already.
          </p>
        )
      )}
      {startsOpen ? (
        said
      ) : (
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-blue-700">
            The numbers of {round.participants.length} people
          </summary>
          {said}
        </details>
      )}
      {round.mayCancel ? (
        <Button look="quiet" onClick={onCancel}>
          Cancel round {round.number}
        </Button>
      ) : (
        <WhyNotCancel claim={claim} round={round} />
      )}
    </>
  )
}

/** For somebody who could cancel the round at another time */
function WhyNotCancel({ claim, round }: { claim: Claim; round: Round }) {
  const open = cancelOf(claim)
  if (round.cancelledAt !== null || !isInRound(claim, round)) return null
  const why = open
    ? open.round === round.number
      ? 'It is proposed to cancel this round: see “Now”.'
      : `First all have to decide whether to cancel ${nameOfRound(claim, open.round)}. After that, you can propose it for this one.`
    : changeOf(claim)
      ? 'First all have to decide whether to change the text: see “Now”. After that, you can propose to cancel this round.'
      : proposalOf(claim) &&
        'While a result is proposed, nobody can cancel a round. If you want that, do not agree, or withdraw the proposal.'
  return why && <p className="mt-2 text-sm text-gray-700">{why}</p>
}
