import { answerOf, draftOfAnswer, toAnswer } from './bets'
import { ClaimForm, type FormProps } from './ClaimForms'
import { asOutcomes, peopleOf, type Claim } from './claims'
import { AmountField, NumbersField } from './fields'
import { answerDraft } from './keepForAnswer'
import KnownGuests from './KnownGuests'
import NewPeople from './NewPeople'
import { dropWaiting, isAnswerTo, type Change } from './outbox'
import { linesOf } from './inWords'
import {
  answerName,
  HAS_CHANGED,
  hasAnswered,
  loadClaim,
  roomIn,
  statesInWords,
} from './roundActions'
import { whenItStarts } from './startRule'
import { invalid } from './invalid'
import TotalRisk from './TotalRisk'
import GroupsSeeIt from './GroupsSeeIt'
import { TextArea } from '../ui'
import { useDraft } from './useDraft'
import { useWaiting } from './useWaiting'

/** Other own numbers for a round that waits; whoever has typed those of guests can change these too. */
export default function AnswerForm({
  onReload,
  ...props
}: FormProps & {
  /** The claim as it is now, while the form stays open */
  onReload: (claim: Claim) => void
}) {
  const { claim } = props
  const last = useWaiting(claim.id)
    .filter(w => !w.problem && isAnswerTo(w, claim))
    .pop()?.change
  const { draft, change, clear, goOnWith } = useDraft(
    answerDraft(claim),
    () => (last?.kind === 'answer' ? draftOfAnswer(claim, last.body) : answerOf(claim)),
    () => answerOf(claim)
  )
  const outcomes = asOutcomes(claim)
  // Those who have said another amount have a field for it
  const hasGuests = draft.guests.some(g => !g.maxBet) || draft.newGuests.length > 0
  const isFirst = !hasAnswered(claim)
  const { number } = claim.waiting!
  const isLater = number > 1
  const hasInvitations = claim.waiting!.invitations.some(i => i.state === 'waiting')
  const proposer = peopleOf(claim).find(p => p.id === claim.waiting!.proposer)

  /** The others can have come and gone. The user has to know that, and then decides again. */
  const onConflict = async (key: string) => {
    const now = await loadClaim(claim).catch(() => null)
    if (!now?.may.answer) return // the page shows what was typed, and why it is not saved
    dropWaiting(key)
    const theirs = toAnswer(now, answerOf(now))
    const isOther = JSON.stringify(theirs) !== JSON.stringify(toAnswer(claim, answerOf(claim)))
    goOnWith(answerOf(now), answerOf(now))
    onReload(now)
    // Saving again must not replace something that the user has not seen here
    throw invalid(
      isOther
        ? `You have saved other numbers in the meantime, perhaps on another device: ${inOneLine({ kind: 'answer', claim: now, body: theirs })}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.`
        : `${HAS_CHANGED} Your numbers are not saved. See above who takes part now, then save again.`
    )
  }

  return (
    <ClaimForm
      title={answerName(claim)}
      submitLabel={isFirst ? 'Take part' : undefined}
      change={{ kind: 'answer', claim, body: toAnswer(claim, draft) }}
      clear={clear}
      onConflict={onConflict}
      {...props}
    >
      {isLater && isFirst && (
        <p className="text-sm wrap-anywhere text-gray-900">
          {proposer?.name ?? 'Somebody with a deleted account'} asks you to take part in round{' '}
          {number}. Your numbers are the last ones that you have entered: change them if you think
          something else now.
        </p>
      )}
      <p className="text-sm wrap-anywhere text-gray-700">
        Who takes part: {statesInWords(claim)}.{' '}
        {isFirst
          ? `The others see that you take part, but no numbers, amounts or notes before the start. After that, nobody can change them. ${whenItStarts(number, hasInvitations)}`
          : 'Nobody notices that you change something.'}
      </p>
      <NumbersField outcomes={outcomes} numbers={draft.own} onChange={own => change({ own })} />
      <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
      <GroupsSeeIt claim={claim} inRound />
      {claim.may.addGuests && (
        <>
          <KnownGuests
            claim={claim}
            outcomes={outcomes}
            guests={draft.guests}
            onChange={guests => change({ guests })}
          />
          <NewPeople
            outcomes={outcomes}
            guests={draft.newGuests}
            room={roomIn(claim) - draft.newGuests.length}
            isOptional
            canInvite={false}
            onChange={({ guests }) => guests && change({ newGuests: guests })}
          />
        </>
      )}
      <AmountField
        label={hasGuests ? 'You and your guests bet at most' : 'You bet at most'}
        maxBet={draft.maxBet}
        stakes={claim.stakes!}
        isUnitFixed
        onChange={({ maxBet }) => maxBet && change({ maxBet })}
      />
      <TotalRisk claim={claim} maxBet={draft.maxBet} />
    </ClaimForm>
  )
}

const inOneLine = (change: Change) =>
  linesOf(change)
    .map(([name, value]) => `${name}: ${value}`)
    .join('. ')
