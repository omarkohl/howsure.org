import { call } from './api'
import { labelsOf, resultInWords, type Claim } from './claims'
import { FormPage, type FormProps } from './ClaimForms'
import { today, whenKnown } from './days'
import { invalid } from './invalid'
import Pills from '../ui/Pills'
import {
  cancelOf,
  changeOf,
  nameOfRound,
  lateRounds,
  proposalOf,
  proposeName,
  shareOf,
  whoProposes,
} from './proposals'
import { orPresentState } from './roundActions'
import { asUser } from './session'
import { Button, TextField } from '../ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import WhatFollows from './WhatFollows'

const INVALID = 'none'

interface Draft {
  /** The id of the outcome, `INVALID`, or empty for no choice yet */
  outcome: string
  /** Null: today, whenever it is sent */
  day: string | null
  allRounds: boolean
  /** What the user has seen: another proposal or result needs another look */
  about: string
}

const aboutOf = (claim: Claim) =>
  JSON.stringify([
    claim.proposals.map(p => p.id),
    claim.result,
    claim.rounds.map(r => r.cancelledAt),
    [claim.text, claim.details, claim.outcomes],
  ])

/**
 * Asks the others to agree to a result. It cannot wait on the device: until it is sent, somebody else can have
 * proposed something too.
 */
export default function ProposeForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & {
  /** The claim as it is now. The form stays open if there can still be a proposal. */
  onReload: (claim: Claim) => void
}) {
  const present = proposalOf(claim)
  const toCancel = cancelOf(claim)
  const { draft, change, clear, goOnWith } = useDraft<Draft>(
    `propose.${claim.id}`,
    () => ({ outcome: '', day: null, allRounds: false, about: aboutOf(claim) }),
    ({ about }) => about
  )
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()

  const known = whenKnown(draft.day || today())
  const isLate = lateRounds(claim, known.knownAt).length > 0
  const result = {
    outcome: draft.outcome === INVALID ? null : Number(draft.outcome),
    ...known,
    allRounds: isLate && draft.outcome !== INVALID && draft.allRounds,
  }
  const send = async () => {
    if (!draft.outcome) throw invalid('Choose what happened.')
    if (known.knownOn > today()) throw invalid('The day must not be in the future.')
    const { id, version } = claim
    const body = { version, kind: 'result' as const, result }
    const saved = await orPresentState(
      claim,
      withKey(body, key =>
        asUser(call('post', '/claims/{id}/proposals', { path: { id }, body: { ...body, key } }))
      ),
      now => {
        // Under another name it would be another result
        if (labelsOf(now) !== labelsOf(claim)) change({ outcome: '' })
        goOnWith({ ...draft, about: aboutOf(now) })
        onReload(now)
      }
    )
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  const bet = claim.rounds.length === 1 ? 'the bet' : 'a round'
  return (
    <FormPage
      title={proposeName(claim)}
      submitLabel="Propose"
      claim={claim}
      withoutConnection="You can only propose something with one."
      busy={busy}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      {(present || claim.result) && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {present &&
            `${whoProposes(claim, present)} “${resultInWords(claim.outcomes, present.result)}”, and not all agree. Your proposal takes the place of that one, and all answer again. `}
          {claim.result &&
            `The present result is “${resultInWords(claim.outcomes, claim.result)}”. It goes on counting until all agree to another one.`}
        </p>
      )}
      {toCancel && (
        <p className="text-sm text-gray-700">
          It is proposed to cancel {nameOfRound(claim, toCancel.round)}. That ends with your
          proposal: {nameOfRound(claim, toCancel.round)} counts then.
        </p>
      )}
      {changeOf(claim) && (
        <p className="text-sm text-gray-700">
          It is proposed to change the text. That ends with your proposal: the present text counts.
        </p>
      )}
      {shareOf(claim) && (
        <p className="text-sm text-gray-700">
          It is proposed to change which group sees the wager. That ends with your proposal: nothing
          changes about it.
        </p>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-900">What happened?</p>
        <Pills
          label="What happened?"
          options={[
            ...claim.outcomes.map(o => ({ value: String(o.id), name: o.label })),
            { value: INVALID, name: 'No valid result' },
          ]}
          value={draft.outcome}
          onChange={outcome => change({ outcome })}
        />
      </div>
      {draft.day === null ? (
        <p className="text-sm text-gray-700">
          Known since today.{' '}
          <Button look="quiet" onClick={() => change({ day: today() })}>
            Another day
          </Button>
        </p>
      ) : (
        <TextField
          label="Known since"
          hint="For the own scores, the numbers count until the end of this day. A bet that started later does not count, unless all agree to it."
          type="date"
          max={today()}
          value={draft.day}
          onChange={day => change({ day })}
        />
      )}
      {draft.outcome && (
        <section
          aria-label="What follows"
          className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm wrap-anywhere text-gray-700"
        >
          <p className="font-semibold text-gray-900">If all agree</p>
          <WhatFollows claim={claim} result={result} />
          {isLate && result.outcome !== null && (
            <Pills
              label={`Should ${bet} count that started later?`}
              options={[
                { value: 'no', name: 'Do not count it' },
                { value: 'yes', name: 'Count it all the same' },
              ]}
              value={result.allRounds ? 'yes' : 'no'}
              onChange={value => change({ allRounds: value === 'yes' })}
            />
          )}
        </section>
      )}
      <p className="text-sm text-gray-700">
        All others with an account have to agree.{' '}
        {claim.result || result.allRounds
          ? `Everybody has to answer: silence does not count, as ${
              claim.result
                ? 'this changes a result that all have agreed to'
                : `${bet} would count that started when the result was known already`
            }.`
          : 'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.'}
      </p>
    </FormPage>
  )
}
