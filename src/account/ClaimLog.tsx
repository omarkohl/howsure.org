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
  isPrivate,
  peopleOf,
  type Claim,
  type Entry,
  type Person,
} from './claims'
import { CARD, NOTE } from './looks'
import { isUnsent } from './outbox'
import { cancelOf, isInRound, nameOfRound, proposalOf, type Round } from './proposals'
import { asUser } from './session'
import { Button, ErrorText } from './ui'
import { useRequest } from './useRequest'

/** All rounds and the entries outside of them, the newest first. */
export default function ClaimLog({
  claim,
  onDeleted,
  onCancel,
}: {
  claim: Claim
  onDeleted: (claim: Claim) => void
  /** Asks before it proposes to cancel a round */
  onCancel: (round: Round) => void
}) {
  const [asked, setAsked] = useState<Entry | null>(null)
  const { error, run } = useRequest()
  const remove = (entry: Entry) =>
    run(async () => {
      const path = { id: claim.id, entry: entry.id }
      onDeleted(await asUser(call('delete', '/claims/{id}/entries/{entry}', { path })))
    })
  // A round stands where its first entry is
  const moments = claim.entries.filter(
    (e, i) => e.round === null || claim.entries.findIndex(other => other.round === e.round) === i
  )
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <ol reversed className="space-y-3">
        {moments.reverse().map(entry => {
          const round = claim.rounds.find(r => r.number === entry.round)
          return (
            <li key={entry.id} className={CARD}>
              {round ? (
                <RoundCard claim={claim} round={round} onCancel={() => onCancel(round)} />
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
            ? `“${inWords(claim.outcomes, asked.probabilities)}” of ${formatTime(countsFrom(asked))} will be gone. You cannot undo this.${claim.score !== null && countsFor(claim, asked) ? ' Your score changes with it.' : ''}`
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
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-gray-600">
          <Times receivedAt={entry.createdAt} madeAt={entry.madeAt} />
          {isPrivate(claim, entry) && ' · only you see it'}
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
        {inWords(claim.outcomes, entry.probabilities)}
      </p>
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <TooLate claim={claim} entry={entry} />
    </>
  )
}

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
              withTime={entry.madeAt !== null}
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
  withTime,
}: {
  claim: Claim
  person: Person
  entry: Entry
  withTime: boolean
}) {
  return (
    <li className="wrap-anywhere">
      <Name person={person} />{' '}
      <strong className="align-middle">{inWords(claim.outcomes, entry.probabilities)}</strong>
      {withTime && (
        <p className="text-xs text-gray-600">
          <Times receivedAt={entry.createdAt} madeAt={entry.madeAt} />
        </p>
      )}
      {entry.note && <p className={NOTE}>{entry.note}</p>}
      <TooLate claim={claim} entry={entry} />
    </li>
  )
}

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
  // Without others, the user has typed everything at once
  const together = !hasOthers(claim)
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
        Round {round.number} · up to {amountInWords(stakeOf(round), claim.stakes!)} each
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
      <ul className="mt-2 space-y-2 text-sm text-gray-900">
        {round.participants.map(p => {
          return (
            <Said
              key={p.participant}
              claim={claim}
              person={people.find(person => person.id === p.participant)!}
              entry={entryIn(claim, round, p.participant)}
              withTime={!together}
            />
          )
        })}
      </ul>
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
    : proposalOf(claim) &&
      'While a result is proposed, nobody can cancel a round. If you want that, do not agree, or withdraw the proposal.'
  return why && <p className="mt-2 text-sm text-gray-700">{why}</p>
}
