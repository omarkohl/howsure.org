import { useEffect, useEffectEvent, useState } from 'react'
import { DEFAULT_STAKES } from '../domain/defaults'
import { listOf, t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { getSavedStakes } from '../storage/stakesPreference'
import { decodeWagerFromHash } from '../storage/urlHash'
import { getOwner } from './account'
import { ApiError } from './api'
import {
  betDraftOf,
  betDraftName,
  cleanName,
  completed,
  MAX_OTHERS,
  toAmount,
  toRound,
} from './bets'
import { problemOfInvitation } from './checks'
import {
  againInHash,
  claimPath,
  draftInHash,
  draftOfAgain,
  draftOfResult,
  fitsQuickForm,
  newBet,
  newDraft,
  toNewClaim,
  type Claim,
  type GuestBet,
  type NewBet,
  type NewDraft,
} from './claims'
import { save as saveChange } from './delivery'
import { dropDraft, dropNew, openKept, readDraft, writeDraft } from './drafts'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import Why from '../learn/Why'
import { OfflineNote } from './notes'
import { findWaiting } from './outbox'
import SavedBefore from './SavedBefore'
import { GroupChoice, StakeFields } from './table/BetFields'
import PassDevice from './table/PassDevice'
import PeopleSheet, { ROW } from './table/PeopleSheet'
import {
  fittingGroups,
  groupAtFirst,
  isGuest,
  outsidersOf,
  planFor,
  seated,
  stranger,
  type Friend,
} from './table/people'
import WhyNot from './table/WhyNot'
import { toHundredths } from './ownNumbers'
import RoundTable, { PLACES } from './table/RoundTable'
import Certainty from './Certainty'
import Split from '../ui/Split'
import { useKnown } from './table/useKnown'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, Page, TextArea } from '../ui'
import Unsaved from './Unsaved'
import { useLoad } from './useLoad'
import { useIsOpen } from './useIsOpen'
import { QUICK, useNewPrediction } from './useNewPrediction'
import { useRequest } from './useRequest'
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
  const { draft, change, busy, error, earlier, save } = useNewPrediction({ name, start, isResult })
  const { bet = newBet(), again } = draft
  const changeBet = (what: Partial<NewBet>) => change({ bet: { ...bet, ...what } })
  const { groups, known } = useKnown()
  const { people } = bet
  const guests = people.filter(isGuest)
  const plan = planFor(people, !bet.isOfOthers)
  const isBet = plan === 'bet'
  const isBetween = plan === 'between'
  const fitting = isBet ? fittingGroups(groups, people) : []
  const first = isBet ? groupAtFirst(groups, people, bet.table) : undefined
  // A choice of the user stays as long as it is possible
  const seenBy = bet.groups
    ? fitting.filter(g => bet.groups!.some(chosen => chosen.id === g.id))
    : first
      ? [first]
      : []
  const stakes = bet.stakes ?? getSavedStakes() ?? DEFAULT_STAKES

  const starting = useRequest()
  const isOpen = useIsOpen()
  const [isPassing, setIsPassing] = useState(false)
  const [problem, setProblem] = useState('')

  /** The claim is there. If the bet does not start, the form for it goes on: saving has filled it in. */
  const startBet = (claim: Claim, bet: NewBet) =>
    starting.run(async () => {
      const url = claimPath(claim.id)
      try {
        const body = toRound(completed(claim, betDraftOf(claim, bet)))
        const names = bet.groups?.map(g => g.name) ?? []
        await saveChange({
          ...{ kind: 'bet', claim, body },
          ...(names.length > 0 && { groups: names }),
        })
        dropDraft(betDraftName(claim))
        if (isOpen()) redirect(url)
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        if (isOpen()) redirect(`${url}#bet`, { notStarted: error.message } satisfies NotStarted)
      }
    })

  /** Only guests have a bet, so there are no numbers of the user to save first. */
  const sendOfOthers = (guestBets: Record<string, GuestBet>) =>
    starting.run(async () => {
      const { text, details, expectedOn, outcomes } = toNewClaim(draft)
      const participants = guests.map(({ key, name }) => ({
        name: cleanName(name),
        probabilities: toHundredths(guestBets[key].numbers),
        maxBet: toAmount(guestBets[key].maxBet),
      }))
      const result = await saveChange({
        kind: 'wager',
        // Not the key of the draft: that may have become a prediction before
        body: {
          key: `${draft.key} others`,
          text,
          details,
          expectedOn,
          outcomes,
          stakes,
          participants,
        },
      })
      dropNew(draft.key)
      if (!isOpen()) return
      redirect(
        result.kind === 'saved'
          ? claimPath(result.claim.id)
          : pathFor('landing', import.meta.env.BASE_URL)
      )
    })

  const send = (what: Partial<NewBet> = {}) => {
    const sent = { ...bet, ...what, groups: seenBy.map(({ id, name }) => ({ id, name })) }
    void save(
      result => {
        if (result.kind === 'saved' && people.length > 0) void startBet(result.claim, sent)
        // "Back" must not lead to an empty form
        else if (result.kind === 'saved') redirect(claimPath(result.claim.id))
        else redirect(pathFor('landing', import.meta.env.BASE_URL)) // it is in the list there
      },
      { bet: people.length > 0 ? sent : undefined }
    )
  }

  const submit = () => {
    setProblem('')
    if (!canSend) return
    if (isBetween && !draft.text.trim()) return setProblem(t('Say what the bet is about.'))
    if (isBet && bet.maxBet.lessThan('0.01')) {
      return setProblem(t('Say how much is at stake.'))
    }
    if (guests.length > 0 && draft.text.trim()) return setIsPassing(true)
    send()
  }

  const canSend = plan === 'prediction' || isBet || isBetween
  const isBusy = busy || starting.busy
  const waits = useWaiting().some(({ key }) => key === draft.key)
  if (isPassing && guests.length > 0) {
    return (
      <PassDevice
        text={draft.text.trim()}
        outcomes={draft.outcomes}
        guests={guests}
        stakes={stakes}
        busy={isBusy}
        error={error || starting.error}
        onDone={guestBets => (isBetween ? void sendOfOthers(guestBets) : send({ guestBets }))}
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
              {isBusy
                ? t('Saving…')
                : plan === 'prediction'
                  ? t('Save')
                  : isBetween
                    ? t('Bet between {names}', { names: listOf(people.map(p => p.name)) })
                    : guests.length === people.length
                      ? t('Bet with {names}', { names: listOf(people.map(p => p.name)) })
                      : t('Invite {names}', {
                          names: listOf(people.filter(p => !isGuest(p)).map(p => p.name)),
                        })}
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
          <input
            aria-label={t('Claim')}
            placeholder={t('It will snow on New Year’s Eve')}
            autoFocus={hasKeyboard()}
            autoComplete="off"
            enterKeyHint="next"
            value={draft.text}
            onChange={event => change({ text: event.target.value })}
            className="min-h-12 w-full border-b-3 border-gray-900 bg-transparent text-xl text-gray-900 placeholder:text-gray-500 focus:border-blue-600 focus:outline-none"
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
          <>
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
            <TextArea
              label={t('Why do you think so?')}
              optional
              value={draft.note}
              onChange={note => change({ note })}
            />
          </>
        )}
        {(isBet || isBetween) && <StakeFields bet={bet} stakes={stakes} onChange={changeBet} />}
        <ExpectedField
          hint={t('You are reminded then to say what happened.')}
          draft={draft}
          onChange={change}
        />
        {isBet && (
          <GroupChoice
            key={people.map(p => p.key).join()}
            fitting={fitting}
            chosen={seenBy.map(g => g.id)}
            outsiders={
              bet.groups
                ? []
                : outsidersOf(
                    groups.find(g => g.id === bet.table),
                    people
                  )
            }
            onChange={groups => changeBet({ groups })}
          />
        )}
        {(problem || error || starting.error) && (
          <ErrorText>{problem || error || starting.error}</ErrorText>
        )}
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
              ? t('Next, you give the device to {names}, one after the other.', {
                  names: listOf(people.map(p => p.name)),
                })
              : !isBet
                ? ''
                : guests.length > 0
                  ? t(
                      'Next, you give the device to {names}. Nobody sees your number and your amount until then.',
                      { names: listOf(guests.map(p => p.name)) }
                    )
                  : t('Nobody sees your number before the others have said theirs.')}
        </p>
      </div>
    </Split>
  )
}

const HEADING = 'font-semibold text-gray-900'

/** With a touch screen, the keyboard would cover the table and most of the form. */
const hasKeyboard = () => !window.matchMedia?.('(pointer: coarse)').matches

/** Why the page of the claim has opened with the form for the bet */
export interface NotStarted {
  notStarted?: string
}

const TooMany = ({ people }: { people: Friend[] }) =>
  people.length >= MAX_OTHERS && (
    <p role="status" className="text-center text-sm text-gray-900">
      {t('A wager has room for 8 people, you included.')}
    </p>
  )

/** The usual friends. A tap is enough to bet with somebody. */
function TableOfPeople({
  bet: { people, table, isOfOthers },
  text,
  groups,
  known,
  onChange,
}: {
  bet: NewBet
  text: string
  groups: ReturnType<typeof useKnown>['groups']
  known: Friend[]
  onChange: (change: Partial<NewBet>) => void
}) {
  const [isSearching, setIsSearching] = useState(false)
  // Those of the table from which the user has come are the nearest. Here, nobody sits at the table of a group
  const group = groups.find(g => g.id === table)
  const isNear = (f: Friend) => !!f.username && !!group?.usernames.includes(f.username)
  const nearest = [...known.filter(isNear), ...known.filter(f => !isNear(f))]
  const { seats, more } = seated(nearest, people, PLACES)
  const toggle = (friend: Friend) => {
    const isIn = people.some(p => p.key === friend.key)
    if (!isIn && people.length >= MAX_OTHERS) return
    onChange({
      people: isIn ? people.filter(p => p.key !== friend.key) : [...people, friend],
    })
  }
  return (
    <>
      <RoundTable
        label={t('Who bets with you?')}
        seats={seats}
        more={more}
        chosen={people}
        isYouOn={!isOfOthers}
        onYou={() => onChange({ isOfOthers: !isOfOthers })}
        onToggle={toggle}
        onMore={() => setIsSearching(true)}
      >
        <p className="line-clamp-5 text-lg leading-tight font-semibold wrap-anywhere lg:text-3xl">
          {text ||
            (people.length === 0
              ? t('Tap whoever sees it differently')
              : listOf([...(isOfOthers ? [] : [t('You')]), ...people.map(p => p.name)]))}
        </p>
      </RoundTable>
      <PeopleSheet
        title={t('Who bets with you?')}
        isOpen={isSearching}
        people={[...people.filter(p => !known.some(k => k.key === p.key)), ...nearest]}
        groups={groups}
        chosen={people}
        onToggle={toggle}
        onClose={() => setIsSearching(false)}
        extra={(typed, done) => (
          <Strangers
            typed={typed}
            onInvite={friend => {
              toggle(friend)
              done()
            }}
          />
        )}
      />
    </>
  )
}

/** For somebody with whom the user has never bet: by username, by mail, or with a link to send in a chat */
function Strangers({ typed, onInvite }: { typed: string; onInvite: (friend: Friend) => void }) {
  if (!typed) {
    return (
      <p className="text-sm text-gray-700">
        {t('For somebody new, type a name, a username or an email address.')}
      </p>
    )
  }
  const isMail = typed.includes('@')
  const username = typed.toLowerCase()
  const isUsername = problemOfInvitation({ kind: 'username', text: username }) === null
  return (
    <ul aria-label={t('Invite')} className="-mx-2">
      {(isMail
        ? [{ friend: stranger('email', typed), text: t('Invite {name} by mail', { name: typed }) }]
        : [
            {
              friend: stranger('link', typed),
              text: t('Invite {name} with a link', { name: typed }),
            },
            ...(isUsername
              ? [
                  {
                    friend: { key: `@${username}`, name: username, username },
                    text: t('Invite the user {name}', { name: username }),
                  },
                ]
              : []),
          ]
      ).map(({ friend, text }) => (
        <li key={friend.key}>
          <button type="button" onClick={() => onInvite(friend)} className={ROW}>
            <span className="font-medium wrap-anywhere text-blue-700 underline">{text}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
