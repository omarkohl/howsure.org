import { FormProblem, type Problem } from '../ui/problem'
import { useEffect, useEffectEvent, useState } from 'react'
import { listOf, t } from '../i18n'
import { queryOfView } from '../pageView'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { decodeWagerFromHash } from '../storage/urlHash'
import { getOwner } from './account'
import {
  againIn,
  claimPath,
  draftInHash,
  draftOfAgain,
  draftOfResult,
  isEmpty,
  newBet,
  newDraft,
  type Claim,
  type NewBet,
  type NewDraft,
} from './claims'
import { dropNew, openKept, readDraft, writeDraft } from './drafts'
import { ExpectedField, FoldedFields, NumbersField } from './fields'
import Why from '../learn/Why'
import MadeField from './MadeField'
import { OfflineNote } from './notes'
import { findWaiting } from './outbox'
import SavedBefore from './SavedBefore'
import { GroupsOfBet, StakeFields } from './table/BetFields'
import PassDevice from './table/PassDevice'
import { withLinks, type Friend } from './table/people'
import TableOfPeople from './table/TableOfPeople'
import TooMany from './table/TooMany'
import WhyNot from './table/WhyNot'
import ConfirmDialog from '../components/ConfirmDialog'
import Certainty from './Certainty'
import ClaimInput from '../components/ClaimInput'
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
  const [before] = useState(() => againIn(window.location.search || hash))
  const [result] = useState(() => (before ? null : decodeWagerFromHash(hash)))
  const { isForeign, key } = usePrivateAddress(result && 'result')
  // A form each: a result does not replace what the user is writing without one
  const [name] = useState(() => {
    const owner = getOwner()!
    const keyIn = (name: string) => readDraft<NewDraft>(name, owner, null)?.key
    const asked = draftInHash(hash)
    const name =
      asked && asked === keyIn(QUICK)
        ? QUICK
        : `new${before ? `#again=${before}` : result || asked ? hash : ''}`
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
  /** How often the user has cleared the form */
  const [cleared, setCleared] = useState(0)
  const onClear = () => setCleared(cleared + 1)
  if (isForeign) return null
  if (cleared > 0) {
    const start = () => ({ ...newDraft(), bet: newBet() })
    return <NewForm key={cleared} name={name} start={start} onClear={onClear} />
  }
  if (before) return <AgainForm name={name} id={before} onClear={onClear} />
  return (
    <NewForm
      name={name}
      start={() => ({
        ...(result ? { ...draftOfResult(result), key } : newDraft()),
        bet: bet ?? newBet(),
      })}
      isResult={result !== null}
      onClear={onClear}
    />
  )
}

const TITLE = 'What do you think will happen?' as const

/** With the text and the people of a claim that is over. That one stays as it is. */
function AgainForm({ name, id, onClear }: { name: string; id: string; onClear: () => void }) {
  // What the user has changed already needs no connection
  const [first, setFirst] = useState(() => readDraft<NewDraft>(name, getOwner(), null))
  if (first) return <NewForm name={name} start={() => first} isAgain onClear={onClear} />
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
    redirect(claimPath(id) + queryOfView('bet'), { notStarted } satisfies NotStarted)
  } else redirect(claimPath(id), told)
}

function NewForm({
  name,
  start,
  isResult = false,
  isAgain = false,
  onClear,
}: {
  name: string
  start: () => NewDraft
  isResult?: boolean
  /** Filled in with something that is over, or that somebody else shares */
  isAgain?: boolean
  /** The user wants an empty form */
  onClear: () => void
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
    problem: refused,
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
  const [problem, setProblem] = useState<Problem | null>(null)
  const [isClearing, setIsClearing] = useState(false)

  const submit = () => {
    setProblem(null)
    if (!canSend) return
    if (isBetween && !draft.text.trim()) {
      return setProblem({ field: 'text', message: t('Say what the wager is about.') })
    }
    if (isBet && bet.maxBet.lessThan('0.01')) {
      return setProblem({ field: 'amount', message: t('Say how much is at stake.') })
    }
    if (guests.length > 0 && draft.text.trim()) return setIsPassing(true)
    send()
  }

  const canSend = plan === 'prediction' || isBet || isBetween
  const waits = useWaiting().some(({ key }) => key === draft.key)
  const hasContent = !isEmpty(draft) || people.length > 0 || draft.numbers.some(n => n.touched)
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
          <div className="flex items-center gap-4">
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
            {/* What waits for a connection is saved already: the list below discards it */}
            {hasContent && !waits && !busy && (
              <div className="shrink-0">
                <Button look="quiet" onClick={() => setIsClearing(true)}>
                  {t('Clear form')}
                </Button>
              </div>
            )}
          </div>
          <ConfirmDialog
            isOpen={isClearing}
            onClose={() => setIsClearing(false)}
            onConfirm={() => {
              dropNew(draft.key)
              onClear()
            }}
            title={t('Clear the form?')}
            message={t('Everything that you have entered here goes. You cannot undo this.')}
            confirmLabel={t('Clear form')}
          />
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
      <FormProblem value={problem ?? refused}>
        <div className="mt-1 space-y-7">
          <div>
            <ClaimInput
              autoFocus={hasKeyboard()}
              value={draft.text}
              onChange={text => change({ text })}
            />
            <Why lesson="question" text="What is a good question?" />
            <FoldedFields draft={draft} onChange={change} />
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
              at="note"
              label={t('Why do you think so?')}
              optional
              value={draft.note}
              onChange={note => change({ note })}
            />
          )}
          {(isBet || isBetween) && <StakeFields bet={bet} stakes={stakes} onChange={changeBet} />}
          <ExpectedField draft={draft} onChange={change} />
          <MadeField
            isOfAll={(isBet || isBetween) && guests.length === people.length}
            value={draft.madeOn}
            onChange={madeOn => change({ madeOn })}
          />
          {draft.madeOn !== undefined && isBet && guests.length < people.length && (
            <p className="text-sm wrap-anywhere text-gray-700">
              {t(
                'Only your number is from that day. The wager starts when {names} have answered. Was it made on that day too? Then add them as guests by name: with a link, they can take it over later.',
                { names: listOf(people.filter(p => !guests.includes(p)).map(p => p.name)) }
              )}
            </p>
          )}
          {isBet && (
            <GroupsOfBet
              bet={bet}
              {...{ groups, fitting, seenBy }}
              onChange={groups => changeBet({ groups })}
            />
          )}
          {(problem || error) && <ErrorText>{problem?.message ?? error}</ErrorText>}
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
      </FormProblem>
    </Split>
  )
}

const HEADING = 'font-semibold text-gray-900'

/** Why the page of the claim has opened with the form for the bet */
export interface NotStarted {
  notStarted?: string
}
