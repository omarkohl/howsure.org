import { useEffect, useEffectEvent, useState } from 'react'
import { listOf, t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { decodeWagerFromHash } from '../storage/urlHash'
import { getOwner } from './account'
import {
  againInHash,
  claimPath,
  draftInHash,
  draftOfAgain,
  draftOfResult,
  fitsQuickForm,
  newBet,
  newDraft,
  type Claim,
  type NewBet,
  type NewDraft,
} from './claims'
import { openKept, readDraft, writeDraft } from './drafts'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import Why from '../learn/Why'
import { OfflineNote } from './notes'
import { findWaiting } from './outbox'
import SavedBefore from './SavedBefore'
import { GroupsOfBet, StakeFields } from './table/BetFields'
import PassDevice from './table/PassDevice'
import { withLinks, type Friend } from './table/people'
import TableOfPeople from './table/TableOfPeople'
import TooMany from './table/TooMany'
import WhyNot from './table/WhyNot'
import Certainty from './Certainty'
import ClaimInput from './ClaimInput'
import Split from '../ui/Split'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, Page, TextArea } from '../ui'
import { hasKeyboard } from '../ui/hasKeyboard'
import Unsaved from './Unsaved'
import { useSetting } from './userSettings'
import PeopleField from './PeopleField'
import { MAX_OTHERS } from './bets'
import { useLoad } from './useLoad'
import { useNewClaim, type Done } from './useNewClaim'
import { QUICK } from './useNewPrediction'
import { usePrivateAddress } from './usePrivateAddress'
import { useWaiting } from './useWaiting'
import Waiting from './Waiting'

/** Whom the user has chosen at the table, in the history entry of the page */
export interface NewWith {
  with: Friend[]
  isYouIn: boolean
  table: string
}

/** The form goes on with what is typed, but with the people of this time. A reload does not choose them again. */
function peopleFromTable(name: string, owner: string): NewBet | null {
  const state = window.history.state as Partial<NewWith> | null
  if (!state?.with || !state.table) return null
  window.history.replaceState(null, '', window.location.href)
  const draft = readDraft<NewDraft>(name, owner, null)
  const bet = { ...(draft?.bet ?? newBet()), people: state.with, table: state.table }
  Object.assign(bet, { isOfOthers: state.isYouIn === false, groups: null })
  if (draft) writeDraft(name, owner, null, { ...draft, bet })
  return bet
}

/**
 * A new claim with the first numbers of the user. In the address can be a result of "How sure are you?",
 * which of those that wait on this device it is, or a claim that is over, to start with its text.
 */
export default function NewPage() {
  const [hash] = useState(window.location.hash)
  const before = againInHash(hash)
  const [result] = useState(() => (before ? null : decodeWagerFromHash(hash)))
  const { isForeign, key } = usePrivateAddress(result && 'result')
  // A form each: a result does not replace what the user is writing without one
  const [name] = useState(() => {
    const owner = getOwner()!
    const keyIn = (name: string) => readDraft<NewDraft>(name, owner, null)?.key
    const asked = draftInHash(hash)
    const name =
      asked && asked === keyIn(QUICK) ? QUICK : `new${result || asked || before ? hash : ''}`
    // It can have been changed elsewhere since this tab had it
    const kept = asked ?? keyIn(name)
    if (kept) openKept(kept, name, owner)
    const waiting = asked ? findWaiting(asked) : null
    if (waiting?.owner === owner && waiting.change.kind === 'new') {
      writeDraft(name, owner, null, waiting.change.draft)
    }
    return name
  })
  const [bet] = useState(() => peopleFromTable(name, getOwner()!))
  if (isForeign) return null
  if (before) return <AgainForm name={name} id={before} />
  return (
    <NewForm
      name={name}
      start={() => ({
        ...(result ? { ...draftOfResult(result), key } : newDraft()),
        bet: bet ?? newBet(),
      })}
      isResult={result !== null}
    />
  )
}

const TITLE = 'What do you think will happen?' as const

/** With the text and the people of a claim that is over. That one stays as it is. */
function AgainForm({ name, id }: { name: string; id: string }) {
  // What the user has changed already needs no connection
  const [first, setFirst] = useState(() => readDraft<NewDraft>(name, getOwner(), null))
  if (first) return <NewForm name={name} start={() => first} isAgain />
  return <LoadBefore id={id} onLoaded={claim => setFirst(draftOfAgain(claim))} />
}

function LoadBefore({ id, onLoaded }: { id: string; onLoaded: (claim: Claim) => void }) {
  const { data, error, retry } = useLoad('/claims/{id}', { path: { id } })
  const isPossible = data !== null && (!data.takesPart || data.askAgain !== null)
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (data && isPossible) arrived(data)
  }, [data, isPossible])
  const problem = error ?? (data && !isPossible && t('This has no result any more.'))
  return (
    <Page title={t(TITLE)} wide>
      {problem ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{problem}</ErrorText>
          {error && <Button onClick={retry}>{t('Try again')}</Button>}
          <p className="text-gray-700">
            <Trans
              text="You can also {start}."
              start={<Link to="new">{t('start with an empty form')}</Link>}
            />
          </p>
        </div>
      ) : (
        <p className="mt-2 text-gray-700">{t('Loading…')}</p>
      )}
    </Page>
  )
}

/** "Back" must not lead to an empty form. */
function leave({ id, notStarted, told }: Done): void {
  if (id === undefined) {
    redirect(pathFor('landing', import.meta.env.BASE_URL)) // it is in the list there
  } else if (notStarted) {
    redirect(`${claimPath(id)}#bet`, { notStarted } satisfies NotStarted)
  } else redirect(claimPath(id), told)
}

function NewForm({
  name,
  start,
  isResult = false,
  isAgain = false,
}: {
  name: string
  start: () => NewDraft
  isResult?: boolean
  /** Filled in with something that is over, or that somebody else shares */
  isAgain?: boolean
}) {
  const {
    draft,
    change,
    bet,
    changeBet,
    people,
    guests,
    plan,
    stakes,
    groups,
    known,
    fitting,
    seenBy,
    busy,
    error,
    earlier,
    send,
    sendAtOnce,
  } = useNewClaim({ name, start, isResult, onDone: leave })
  const { again } = draft
  // The table shows the same people, and is enough with a mouse or a finger
  const withoutMouse = useSetting('shortcuts') && hasKeyboard()
  const isBet = plan === 'bet'
  const isBetween = plan === 'between'
  const [isPassing, setIsPassing] = useState(false)
  const [problem, setProblem] = useState('')

  const submit = () => {
    setProblem('')
    if (!canSend) return
    if (isBetween && !draft.text.trim()) return setProblem(t('Say what the wager is about.'))
    if (isBet && bet.maxBet.lessThan('0.01')) {
      return setProblem(t('Say how much is at stake.'))
    }
    if (guests.length > 0 && draft.text.trim()) return setIsPassing(true)
    send()
  }

  const canSend = plan === 'prediction' || isBet || isBetween
  const waits = useWaiting().some(({ key }) => key === draft.key)
  if (isPassing && guests.length > 0) {
    return (
      <PassDevice
        text={draft.text.trim()}
        outcomes={draft.outcomes}
        guests={guests}
        isYouIn={!isBetween}
        stakes={stakes}
        busy={busy}
        error={error}
        onDone={(guestBets, byLink) =>
          isBetween
            ? void sendAtOnce(guestBets)
            : send({ guestBets, people: withLinks(people, byLink) })
        }
        onCancel={() => setIsPassing(false)}
      />
    )
  }
  return (
    <Split
      form={{
        onKeyDown: toNumbersOnEnter,
        onSubmit: event => {
          event.preventDefault()
          submit()
        },
      }}
      table={
        <TableOfPeople
          bet={bet}
          text={draft.text.trim()}
          groups={groups}
          known={known}
          onChange={changeBet}
        />
      }
      below={<TooMany people={people} />}
      foot={
        <>
          <WhyNot plan={plan} people={people} />
          {canSend && (
            <Button submit look="primary" wide>
              {busy
                ? t('Saving…')
                : plan === 'prediction'
                  ? t('Save')
                  : guests.length > 0
                    ? t('Next')
                    : t('Create wager')}
            </Button>
          )}
        </>
      }
    >
      <h1 tabIndex={-1} className="text-xl font-semibold text-gray-900 focus:outline-none">
        {t(TITLE)}
      </h1>
      {isAgain && (
        <p className="mt-2 wrap-anywhere text-gray-700">
          {draft.isOfGroup
            ? t('Filled in with the text from a group. Not saved yet.')
            : again
              ? t(
                  'Filled in with an earlier wager. Change what is different this time. Not saved yet.'
                )
              : t(
                  'Filled in with an earlier prediction. Change what is different this time. Not saved yet.'
                )}{' '}
          {again &&
            again.missing.length > 0 &&
            t('Not filled in: {names}.', { names: listOf(again.missing) })}
        </p>
      )}
      {isResult && (
        <p className="mt-2 text-gray-700">
          {t('Filled in with your result from “How sure are you?”. Not saved yet.')}
        </p>
      )}
      <OfflineNote checksFirst>
        {t('Save it anyway: it waits on this device and is sent when there is a connection.')}
      </OfflineNote>
      {waits && (
        <p className="mt-4 text-sm text-gray-900">
          {t(
            'This is saved on this device and waits for a connection. If you change something, save it again.'
          )}
        </p>
      )}
      <Waiting except={draft.key} />
      <Unsaved except={draft.key}>
        {t('These are only on this device. Open them to save them.')}
      </Unsaved>
      <div className="mt-1 space-y-7">
        <div>
          <ClaimInput
            autoFocus={hasKeyboard()}
            value={draft.text}
            onChange={text => change({ text })}
          />
          <Why lesson="question" text="What is a good question?" />
          <details open={!fitsQuickForm({ ...draft, note: '', bet: undefined })}>
            <summary className="min-h-11 py-2 text-sm font-medium text-blue-700">
              {t('Other outcomes, details')}
            </summary>
            <div className="mt-2 space-y-6">
              <MoreFields draft={draft} onChange={change} />
            </div>
          </details>
        </div>
        {!bet.isOfOthers && (
          <div>
            <h2 className={HEADING}>{t('How likely is it?')}</h2>
            <NumbersField
              whose={t('Your')}
              outcomes={draft.outcomes}
              numbers={draft.numbers}
              onChange={numbers => change({ numbers })}
            />
            <Certainty numbers={draft.numbers.map(n => n.probability.toNumber())} />
            <div className="flex flex-wrap gap-x-6">
              <Why lesson="find" text="How do I find my number?" />
              {isBet && <Why lesson="honest" text="Can I win more with another number?" />}
            </div>
          </div>
        )}
        {withoutMouse && (
          <PeopleField
            label={t('Who bets with you? (optional)')}
            known={known}
            chosen={people}
            isFull={people.length >= MAX_OTHERS}
            onChange={people => changeBet({ people })}
          />
        )}
        {!bet.isOfOthers && (
          <TextArea
            label={t('Why do you think so?')}
            optional
            value={draft.note}
            onChange={note => change({ note })}
          />
        )}
        {(isBet || isBetween) && <StakeFields bet={bet} stakes={stakes} onChange={changeBet} />}
        <ExpectedField
          hint={t('You are reminded then to say what happened.')}
          draft={draft}
          onChange={change}
        />
        {isBet && (
          <GroupsOfBet
            bet={bet}
            {...{ groups, fitting, seenBy }}
            onChange={groups => changeBet({ groups })}
          />
        )}
        {(problem || error) && <ErrorText>{problem || error}</ErrorText>}
        {earlier && (
          <SavedBefore id={earlier}>
            {t('Your first try was saved, without your last changes.')}
          </SavedBefore>
        )}
        <p className="text-sm wrap-anywhere text-gray-700">
          {plan === 'prediction'
            ? t(
                'Nobody is chosen, so this is a prediction just for you. You can still bet on it later.'
              )
            : isBetween
              ? t('Next, you enter what {names} say, one after the other.', {
                  names: listOf(people.map(p => p.name)),
                })
              : !isBet
                ? ''
                : guests.length > 0
                  ? t(
                      'Next, you enter what {names} say. Until then, your number and your amount stay hidden.',
                      { names: listOf(guests.map(p => p.name)) }
                    )
                  : t('Nobody sees your number before the others have said theirs.')}
        </p>
      </div>
    </Split>
  )
}

const HEADING = 'font-semibold text-gray-900'

/** Why the page of the claim has opened with the form for the bet */
export interface NotStarted {
  notStarted?: string
}
