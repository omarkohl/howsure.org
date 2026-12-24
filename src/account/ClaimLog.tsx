import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { call } from './api'
import { amountInWords, entryIn, stakeOf } from './bets'
import { Name, Times, TooLate } from './claimParts'
import {
  countsFor,
  countsFrom,
  formatTime,
  inWords,
  isPrivate,
  peopleOf,
  type Claim,
  type Entry,
} from './claims'
import { CARD, NOTE } from './looks'
import { isUnsent } from './outbox'
import { asUser } from './session'
import { Button, ErrorText } from './ui'
import { useRequest } from './useRequest'

/** All rounds and the entries outside of them, the newest first. */
export default function ClaimLog({
  claim,
  onDeleted,
}: {
  claim: Claim
  onDeleted: (claim: Claim) => void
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
                <RoundCard claim={claim} round={round} />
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

function RoundCard({ claim, round }: { claim: Claim; round: Claim['rounds'][number] }) {
  const people = peopleOf(claim)
  return (
    <>
      <p className="text-xs text-gray-600">
        <Times
          receivedAt={round.createdAt}
          madeAt={entryIn(claim, round, round.participants[0].participant).madeAt}
        />
      </p>
      <h2 className="mt-1 text-sm font-semibold text-gray-900">
        Round {round.number} · up to {amountInWords(stakeOf(round), claim.stakes!)} each
      </h2>
      <ul className="mt-2 space-y-2 text-sm text-gray-900">
        {round.participants.map(p => {
          const entry = entryIn(claim, round, p.participant)
          return (
            <li key={p.participant} className="wrap-anywhere">
              <Name person={people.find(person => person.id === p.participant)!} />{' '}
              <strong className="align-middle">
                {inWords(claim.outcomes, entry.probabilities)}
              </strong>
              {entry.note && <p className={NOTE}>{entry.note}</p>}
              <TooLate claim={claim} entry={entry} />
            </li>
          )
        })}
      </ul>
    </>
  )
}
