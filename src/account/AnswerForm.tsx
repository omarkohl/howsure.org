import { t } from '../i18n'
import { answerOf, draftOfAnswer, toAnswer } from './bets'
import { ClaimForm } from './ClaimForms'
import type { FormProps } from './useSaving'
import { asOutcomes, type Claim } from './claims'
import { AmountField } from '../components/AmountField'
import { NumbersField } from './fields'
import { answerDraft } from './keepForAnswer'
import KnownGuests from './KnownGuests'
import NewPeople from './NewPeople'
import { dropWaiting, isAnswerTo, type Change } from './outbox'
import { linesOf } from './inWords'
import { answerName, hasChangedText, loadClaim, roomIn, statesInWords } from './roundActions'
import { invalid } from './invalid'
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
        ? t(
            'You have saved other numbers in the meantime, perhaps on another device: {numbers}. Those in this form are not saved. “Save” replaces the others with them, “Cancel” keeps the others.',
            { numbers: inOneLine({ kind: 'answer', claim: now, body: theirs }) }
          )
        : `${hasChangedText()} ${t('Your numbers are not saved. See above who takes part now, then save again.')}`
    )
  }

  return (
    <ClaimForm
      title={answerName()}
      change={{ kind: 'answer', claim, body: toAnswer(claim, draft) }}
      clear={clear}
      onConflict={onConflict}
      {...props}
    >
      <p className="text-sm wrap-anywhere text-gray-700">
        {t('Who takes part: {statesInWords}. Nobody notices that you change something.', {
          statesInWords: statesInWords(claim),
        })}
      </p>
      <NumbersField outcomes={outcomes} numbers={draft.own} onChange={own => change({ own })} />
      <TextArea
        at="note"
        label={t('Why?')}
        optional
        value={draft.note}
        onChange={note => change({ note })}
      />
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
            onChange={guests => change({ newGuests: guests })}
          />
        </>
      )}
      <AmountField
        label={hasGuests ? t('You and your guests bet at most') : t('You bet at most')}
        maxBet={draft.maxBet}
        stakes={claim.stakes!}
        isUnitFixed
        withSteps
        onChange={({ maxBet }) => maxBet && change({ maxBet })}
      />
    </ClaimForm>
  )
}

const inOneLine = (change: Change) =>
  linesOf(change)
    .map(([name, value]) => `${name}: ${value}`)
    .join('. ')
