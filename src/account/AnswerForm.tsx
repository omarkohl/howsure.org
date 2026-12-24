import { answerOf, toAnswer } from './bets'
import { ClaimForm, type FormProps } from './ClaimForms'
import { asOutcomes, peopleOf, type Claim } from './claims'
import { AmountField, NumbersField } from './fields'
import { dropWaiting, type Change } from './outbox'
import { linesOf } from './inWords'
import { answerName, HAS_CHANGED, hasAnswered, loadClaim, statesInWords } from './roundActions'
import { WHEN_IT_STARTS } from './startRule'
import { invalid } from './invalid'
import { TextArea } from './ui'
import { useDraft } from './useDraft'

/** Other own numbers for a round that waits; whoever has typed those of guests can change these too. */
export default function AnswerForm({
  onReload,
  ...props
}: FormProps & {
  /** The claim as it is now, while the form stays open */
  onReload: (claim: Claim) => void
}) {
  const { claim } = props
  const { draft, change, clear, goOnWith } = useDraft(`answer.${claim.id}`, () => answerOf(claim))
  const outcomes = asOutcomes(claim)
  const people = peopleOf(claim)
  const hasGuests = draft.guests.length > 0
  const isFirst = !hasAnswered(claim)

  /** The others can have come and gone. The user has to know that, and then decides again. */
  const onConflict = async (key: string) => {
    const now = await loadClaim(claim).catch(() => null)
    if (!now?.may.answer) return // the page shows what was typed, and why it is not saved
    dropWaiting(key)
    const theirs = toAnswer(answerOf(now))
    const isOther = JSON.stringify(theirs) !== JSON.stringify(toAnswer(answerOf(claim)))
    goOnWith(answerOf(now))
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
      change={{ kind: 'answer', claim, body: toAnswer(draft) }}
      clear={clear}
      onConflict={onConflict}
      {...props}
    >
      <p className="text-sm wrap-anywhere text-gray-700">
        Who takes part: {statesInWords(claim)}.{' '}
        {isFirst
          ? `The others see that you take part, but no numbers before the start. ${WHEN_IT_STARTS}`
          : 'Nobody notices that you change something.'}
      </p>
      <NumbersField outcomes={outcomes} numbers={draft.own} onChange={own => change({ own })} />
      <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
      {draft.guests.map(guest => {
        const name = people.find(p => p.id === guest.id)?.name ?? ''
        return (
          <div
            key={guest.id}
            role="group"
            aria-label={name}
            className="space-y-3 border-t border-gray-200 pt-4"
          >
            <p className="text-sm font-medium wrap-anywhere text-gray-900">How sure is {name}?</p>
            <NumbersField
              whose={`${name}’s`}
              outcomes={outcomes}
              numbers={guest.numbers}
              onChange={numbers =>
                change({
                  guests: draft.guests.map(g => (g.id === guest.id ? { ...g, numbers } : g)),
                })
              }
            />
          </div>
        )
      })}
      <AmountField
        label={hasGuests ? 'You and your guests bet at most' : 'You bet at most'}
        maxBet={draft.maxBet}
        stakes={claim.stakes!}
        isUnitFixed
        onChange={({ maxBet }) => maxBet && change({ maxBet })}
      />
    </ClaimForm>
  )
}

const inOneLine = (change: Change) =>
  linesOf(change)
    .map(([name, value]) => `${name}: ${value}`)
    .join('. ')
