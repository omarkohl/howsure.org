import type { Problem } from '../ui/problem'
import { useRef, useState } from 'react'
import { listOf, t } from '../i18n'
import Trans from '../i18n/Trans'
import { saveAmount } from '../storage/amountPreference'
import { TextArea } from '../ui'
import {
  betDraftName,
  betDraftOf,
  completed,
  newBetForm,
  toRound,
  whenBet,
  type BetFormDraft,
} from './bets'
import Certainty from './Certainty'
import { FormPage } from './ClaimForms'
import { asOutcomes, inWords, type GuestBet, type NewBet } from './claims'
import { NumbersField } from './fields'
import GroupsSeeIt from './GroupsSeeIt'
import { tellPeople, type Told } from './linkMails'
import MadeField from './MadeField'
import { numbersFor, toHundredths } from './ownNumbers'
import { GroupsOfBet, StakeFields } from './table/BetFields'
import PassDevice from './table/PassDevice'
import { withLinks } from './table/people'
import TableOfPeople from './table/TableOfPeople'
import TooMany from './table/TooMany'
import { useBet } from './useBet'
import { useDraft } from './useDraft'
import { useSaving, type FormProps } from './useSaving'
import { usePresentNumbers } from './useWaiting'

/** Makes a wager of a prediction: the same as the form for a new one, but what it is about is there already. */
export function BetForm({
  claim,
  onCancel,
  onTold,
  ...props
}: FormProps & { onTold: (what: Told) => void }) {
  const { draft, change, clear } = useDraft<BetFormDraft>(betDraftName(claim), newBetForm)
  const { bet } = draft
  const changeBet = (what: Partial<NewBet>) => change({ bet: { ...bet, ...what } })
  const { people, guests, stakes, groups, known, fitting, seenBy, decided, retryGroups } =
    useBet(bet)
  const sentBet = useRef<Pick<NewBet, 'people' | 'guestBets'>>({ people: [], guestBets: {} })
  const {
    busy,
    problem: refused,
    error,
    send,
  } = useSaving({
    ...props,
    clear,
    onSaved: (saved, isOpen) => {
      props.onSaved(saved, isOpen)
      void tellPeople(saved, sentBet.current.people, known, sentBet.current.guestBets).then(onTold)
    },
    onRefused: ({ code }) => {
      if (code === 'not_found') retryGroups() // a group is gone
    },
  })
  const present = usePresentNumbers(claim)
  const outcomes = asOutcomes(claim)
  const own = numbersFor(outcomes, draft.own ?? present)
  // Only at first: from then on, the user opens and closes it
  const [startsOpen] = useState(draft.own !== null || draft.note !== '')
  const [isPassing, setIsPassing] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)

  const start = (said: Record<string, GuestBet> = {}, byLink: Record<string, string> = {}) => {
    const people = withLinks(decided.people, byLink)
    sentBet.current = { people, guestBets: said }
    saveAmount(decided.maxBet)
    const bet = betDraftOf(claim, { ...decided, people, guestBets: said }, draft)
    const names = decided.groups.map(g => g.name)
    const body = {
      ...toRound(completed(claim, bet, present)),
      ...whenBet(people, draft.madeOn),
    }
    send({
      ...{ kind: 'bet', claim, body },
      ...(names.length > 0 && { groups: names }),
    })
  }
  const submit = () => {
    if (people.length === 0) return
    if (bet.maxBet.lessThan('0.01')) {
      return setProblem({ field: 'amount', message: t('Say how much is at stake.') })
    }
    setProblem(null)
    if (guests.length > 0) setIsPassing(true)
    else start()
  }

  if (isPassing && guests.length > 0) {
    return (
      <PassDevice
        text={claim.text}
        {...{ outcomes, guests, stakes, busy, error }}
        onDone={start}
        onCancel={() => setIsPassing(false)}
      />
    )
  }
  return (
    <FormPage
      title={t('What do the others think?')}
      claim={claim}
      table={
        <TableOfPeople
          isYouFixed
          bet={bet}
          text={claim.text}
          groups={groups}
          known={known}
          onChange={changeBet}
        />
      }
      below={<TooMany people={people} />}
      submitLabel={people.length === 0 ? null : guests.length > 0 ? t('Next') : t('Create wager')}
      withoutConnection={t(
        'Save it anyway: it waits on this device and is sent when there is a connection.'
      )}
      busy={busy}
      problem={problem ?? refused}
      error={problem?.message ?? error}
      onSubmit={submit}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      {people.length === 0 && <p className="text-gray-900">{t('Tap whoever bets with you.')}</p>}
      <div>
        <p className="wrap-anywhere text-gray-900">
          <Trans
            text="You say {numbers}."
            numbers={<strong>{inWords(claim.outcomes, toHundredths(own))}</strong>}
          />
        </p>
        <details open={startsOpen}>
          <summary className="min-h-11 py-2 text-sm font-medium text-blue-700">
            {t('Change my number, or say why')}
          </summary>
          <div className="mt-2 space-y-4">
            <NumbersField
              whose={t('Your')}
              outcomes={outcomes}
              numbers={own}
              onChange={own => change({ own })}
            />
            <Certainty numbers={own.map(n => n.probability.toNumber())} />
            <TextArea
              at="note"
              label={t('Why do you think so?')}
              optional
              value={draft.note}
              onChange={note => change({ note })}
            />
          </div>
        </details>
        <GroupsSeeIt claim={claim} />
      </div>
      {people.length > 0 && (
        <>
          <StakeFields bet={bet} stakes={stakes} onChange={changeBet} />
          {guests.length === people.length && (
            <MadeField isOfAll value={draft.madeOn} onChange={madeOn => change({ madeOn })} />
          )}
          <GroupsOfBet
            bet={bet}
            {...{ groups, fitting, seenBy }}
            onChange={groups => changeBet({ groups })}
          />
          <p className="text-sm wrap-anywhere text-gray-700">
            {guests.length > 0
              ? t(
                  'Next, you enter what {names} say. Until then, your number and your amount stay hidden.',
                  { names: listOf(guests.map(p => p.name)) }
                )
              : t('Nobody sees your number before the others have said theirs.')}
          </p>
        </>
      )}
    </FormPage>
  )
}
