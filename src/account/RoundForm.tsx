import PayoutPreview from '../components/PayoutPreview'
import { ApiError, call } from './api'
import {
  answerOf,
  newLaterRound,
  rounding,
  toAnswer,
  toLaterRound,
  toWager,
  type LaterRoundDraft,
} from './bets'
import { problemOfRound } from './checks'
import { FormPage, type FormProps } from './ClaimForms'
import { asOutcomes, draftName, peopleOf, usernamesOf, type Claim } from './claims'
import { AmountField, NumbersField } from './fields'
import { invalid } from './invalid'
import { keepForAnswer } from './keepForAnswer'
import KnownGuests from './KnownGuests'
import NewPeople from './NewPeople'
import { ME, numbersFor } from './ownNumbers'
import { HAS_CHANGED, listed, orPresentState, roomIn, whoHasLeft } from './roundActions'
import { asUser } from './session'
import { whenItStarts } from './startRule'
import { toNextOnEnter } from './toNumbersOnEnter'
import TotalRisk from './TotalRisk'
import GroupsSeeIt from './GroupsSeeIt'
import { TextArea } from '../ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import { usePresentNumbers } from './useWaiting'

/**
 * Another round of a wager. It cannot wait on the device: what one risks in total, and who takes part, can be
 * different by the time it is sent.
 */
export default function RoundForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & {
  /** The claim as it is now. The form stays open if there can still be a new round. */
  onReload: (claim: Claim) => void
}) {
  const present = usePresentNumbers(claim)
  const { draft, change, clear, goOnWith } = useDraft<LaterRoundDraft>(
    draftName('round', claim),
    () => newLaterRound(claim, present),
    ({ number }) => number
  )
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()

  const { guests, newGuests, invited, maxBet } = draft
  const outcomes = asOutcomes(claim)
  const stakes = claim.stakes!
  const asked = peopleOf(claim).filter(({ id }) =>
    claim.participants.some(p => p.id === id && p.kind === 'account' && p.leftAt === null)
  )
  const left = whoHasLeft(claim)
  const waits = asked.length + invited.length > 0
  const people = 1 + asked.length + guests.length + newGuests.length + invited.length
  const body = toLaterRound(claim, draft)

  const send = async () => {
    const problem =
      people < 2 ? 'Nobody else takes part in this round.' : problemOfRound(claim, body)
    if (problem) throw invalid(problem)
    const { id, version } = claim
    const sent = withKey(body, key =>
      asUser(call('post', '/claims/{id}/rounds', { path: { id }, body: { ...body, version, key } }))
    )
    let now: Claim | undefined
    try {
      const saved = await orPresentState(claim, sent, found => (now = found))
      if (isOpen()) clear()
      onSaved(saved, isOpen())
    } catch (error) {
      if (!now || !isOpen()) throw error
      const isOwn = now.participants.some(p => p.kind === 'you' && p.id === now!.waiting?.proposer)
      if (isOwn && JSON.stringify(toAnswer(now, answerOf(now)).own) === JSON.stringify(body.own)) {
        // An earlier try, whose answer was lost
        clear()
        onSaved(now, true)
        return
      }
      if (now.waiting && now.may.answer) keepForAnswer(now, draft)
      const hasStarted = now.rounds.length > claim.rounds.length
      goOnWith(change({ number: newLaterRound(now, present).number }))
      onReload(now)
      if (hasStarted && error instanceof ApiError) {
        throw invalid(
          `${HAS_CHANGED} Round ${now.rounds.length} has started since you opened this form. Nothing is sent. Decide again whether you want one more.`
        )
      }
      throw error
    }
  }

  return (
    <FormPage
      title={`New round: round ${draft.number}`}
      submitLabel={waits ? 'Propose the round' : 'Start the round'}
      claim={claim}
      onEnter={toNextOnEnter}
      withoutConnection="You can only make a new round with one. What you type stays here until you close this tab."
      busy={busy}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      <p className="text-sm wrap-anywhere text-gray-700">
        {asked.length > 0 &&
          `${listed(asked.map(p => p.name))} ${asked.length === 1 ? 'is' : 'are'} asked to take part, and can decline. `}
        {left && `${left} left the wager, and will not be asked. `}
        Earlier rounds stay as they are, and all rounds add up.
      </p>
      <div>
        <p className="mb-2 text-sm font-medium text-gray-900">How sure are you now?</p>
        <NumbersField outcomes={outcomes} numbers={draft.own} onChange={own => change({ own })} />
      </div>
      <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
      <GroupsSeeIt claim={claim} inRound />
      {claim.may.addGuests && (
        <KnownGuests
          claim={claim}
          outcomes={outcomes}
          guests={guests}
          onChange={guests => change({ guests })}
        />
      )}
      <NewPeople
        outcomes={outcomes}
        guests={newGuests}
        invited={invited}
        taken={usernamesOf(claim)}
        room={roomIn(claim) - newGuests.length - invited.length}
        isOptional
        canAddGuests={claim.may.addGuests}
        onChange={({ guests, invited }) =>
          change({ ...(guests && { newGuests: guests }), ...(invited && { invited }) })
        }
      />
      {invited.length > 0 && (
        <p className="text-sm text-gray-700">
          Whoever is new sees that there were earlier rounds, but no numbers of them before this one
          starts.
        </p>
      )}
      <div className="space-y-2">
        <AmountField
          label={
            !waits
              ? undefined
              : guests.length + newGuests.length > 0
                ? 'You and your guests bet at most'
                : 'You bet at most'
          }
          maxBet={maxBet}
          stakes={stakes}
          isUnitFixed
          onChange={({ maxBet }) => maxBet && change({ maxBet })}
        />
        <TotalRisk claim={claim} maxBet={maxBet} />
        <p className="text-sm text-gray-600">
          {waits
            ? `The others choose their own amounts, and the lowest one counts for everybody. All numbers, amounts and notes stay hidden until the round starts. ${whenItStarts(draft.number, invited.length > 0)}`
            : 'Whoever is further off pays the others, up to this amount.'}
          {rounding(people, stakes)}
        </p>
      </div>
      {!waits && (
        <PayoutPreview
          {...toWager([
            { id: ME, name: 'You', maxBet, numbers: draft.own },
            ...guests.map(g => ({
              ...{ id: `known-${g.id}`, maxBet, numbers: g.numbers },
              name: claim.participants.find(p => p.id === g.id)!.name!,
            })),
            ...newGuests.map(g => ({
              ...{ id: `new-${g.id}`, maxBet, name: g.name.trim() },
              numbers: numbersFor(outcomes, g.numbers),
            })),
          ])}
          outcomes={outcomes}
          stakes={stakes}
          claim={claim.text}
          resolvedOutcomeId={null}
        />
      )}
    </FormPage>
  )
}
