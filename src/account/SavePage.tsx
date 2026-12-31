import { FormProblem } from '../ui/problem'
import Trans from '../i18n/Trans'
import { t, listOf } from '../i18n'
import { useId, useState, type FormEvent } from 'react'
import { formatPayout } from '../domain/stakes'
import type { Participant, Wager } from '../domain/wager'
import Link from '../Link'
import { redirect } from '../navigation'
import { hasAccount, useAccount } from './account'
import { call } from './api'
import { amountInWords } from './bets'
import {
  changesBy,
  decodeWagerToSave,
  isKnownBefore,
  isWagerSavedAs,
  nameOf,
  numbersOf,
  problemsOf,
  problemsOfGuests,
  rounded,
  toNewWager,
  type Days,
} from './calculator'
import { claimPath, inWords, newKey } from './claims'
import DayField from './DayField'
import {
  choiceFor,
  guestsIn,
  problemsOfNewGuests,
  withGuests,
  type GuestChoices,
} from './guestChoice'
import GuestChoiceFields from './GuestChoiceFields'
import { problemOfDays } from './checks'
import { today } from './days'
import MadeField from './MadeField'
import { OfflineNote } from './notes'
import SavedBefore from './SavedBefore'
import { asUser } from './session'
import { Button, ErrorText, Page } from '../ui'
import { useDraft } from './useDraft'
import { saveOnce, usePrivateAddress } from './usePrivateAddress'
import { useIsOpen } from './useIsOpen'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

/** In the place of a person: the user takes no part and saves a wager of others */
const NOBODY = -1
const TITLE = 'Save to my account'
const WAGERS = { query: { kind: 'wagers' } } as const

/** Saves the wager of the calculator that is in the address. */
export default function SavePage() {
  const [hash] = useState(window.location.hash)
  const [found] = useState(() => decodeWagerToSave(hash))
  const { isForeign, key } = usePrivateAddress('wager')
  if (isForeign) return null
  if (!found) {
    return (
      <Page title={TITLE}>
        <p className="mt-2 text-gray-700">
          <Trans
            text="There is no wager in this link. {link}"
            link={<Link to="new">{t('Start a new one')}</Link>}
          />
        </p>
      </Page>
    )
  }
  const wager = rounded(found)
  const problems = problemsOf(wager)
  return (
    <Page title={TITLE}>
      {wager.claim.trim() && <p className="mt-1 wrap-anywhere text-gray-700">{wager.claim}</p>}
      <OfflineNote checksFirst>
        {t(
          'Nothing can be saved now. The address of this page holds the whole wager: you can come back later.'
        )}
      </OfflineNote>
      {problems.length > 0 ? (
        <div className="mt-6">
          <Problems problems={problems} hash={hash} />
        </div>
      ) : (
        <SaveForm before={found} wager={wager} hash={hash} start={key} />
      )}
    </Page>
  )
}

function Problems({ problems, hash }: { problems: string[]; hash: string }) {
  return (
    <div className="space-y-3 text-sm text-gray-900">
      <div role="alert">
        <p>{t('This wager cannot be saved yet:')}</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 wrap-anywhere">
          {problems.map(problem => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      </div>
      <p>
        <Link to="wager" suffix={hash}>
          {t('Change it in the calculator')}
        </Link>
      </p>
    </div>
  )
}

function SaveForm({
  before,
  wager,
  hash,
  start,
}: {
  before: Wager
  wager: Wager
  hash: string
  /** The key of the first try */
  start: string
}) {
  // Not the ids: they are new each time that the wager is read from the address
  const { draft, change, clear } = useDraft<
    { you: number | null; key: string; guests?: GuestChoices } & Days
  >(
    'save',
    () => ({ you: null, key: start }),
    () => hash
  )
  /** The claim of an earlier try, whose answer was lost */
  const [earlier, setEarlier] = useState<string | null>(null)
  const [asked, setAsked] = useState(false)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const questionId = useId()
  // Without the list, somebody with the name of a guest would become that guest unseen
  const wagers = useLoad('/claims', WAGERS)
  const known = guestsIn(wagers.data?.claims ?? [])
  const choices = wager.participants.map((p, i) => choiceFor(p.name, draft.guests?.[i], known))
  const named = draft.you === null ? wager : withGuests(wager, choices, draft.you)
  // Undefined: not chosen yet
  const you = draft.you === null ? undefined : (named.participants[draft.you] ?? null)
  const account = useAccount()
  const username = hasAccount(account) ? account.username : ''
  const problems =
    you !== undefined && wagers.data
      ? [
          ...problemsOfGuests(named, you, username),
          ...problemsOfNewGuests(choices, draft.you!, known),
        ]
      : []
  const changes = changesBy(before, wager)
  const happened = wager.outcomes.find(o => o.id === wager.resolvedOutcomeId)

  const dayProblem = asked ? problemOfDays(draft) : null

  const save = (event: FormEvent) => {
    event.preventDefault()
    setAsked(true)
    if (you === undefined || !wagers.data || problems.length > 0 || problemOfDays(draft)) return
    void run(async () => {
      setEarlier(null)
      const body = { key: draft.key, ...toNewWager(named, you, draft) }
      const claim = await saveOnce('wager', draft.key, () =>
        asUser(call('post', '/wagers', { body }))
      )
      if (!isOpen()) return // another wager may be in the form by now
      if (!isWagerSavedAs(claim, body)) {
        change({ key: newKey() })
        setEarlier(claim.id)
        return
      }
      clear()
      redirect(claimPath(claim.id)) // "back" leads to the calculator, not to saving it again
    })
  }
  return (
    <form noValidate onSubmit={save} className="mt-6 space-y-6">
      <fieldset aria-describedby={`${questionId}-hint`}>
        <legend className="text-sm font-medium text-gray-900">{t('Which one are you?')}</legend>
        <p id={`${questionId}-hint`} className="text-sm text-gray-600">
          {t('The others become guests: they need no account, and you say what happened.')}
        </p>
        <div className="mt-2 space-y-2">
          {wager.participants.map((person, i) => (
            <Choice
              key={person.id}
              group={questionId}
              isChosen={draft.you === i}
              onChoose={() => change({ you: i })}
              label={person.name.trim() || t('Person {value}', { value: i + 1 })}
            >
              {betInWords(wager, person)}
            </Choice>
          ))}
          <Choice
            group={questionId}
            isChosen={draft.you === NOBODY}
            onChoose={() => change({ you: NOBODY })}
            label={t('None of them')}
          >
            {t('I only write down a wager of others. It does not count in my statistics.')}
          </Choice>
        </div>
      </fieldset>
      {asked && you === undefined && <p className={AT_FIELD}>{t('Choose which one you are.')}</p>}
      {wagers.error && (
        <div className="space-y-3">
          <ErrorText>{wagers.error}</ErrorText>
          <Button onClick={wagers.retry}>{t('Try again')}</Button>
        </div>
      )}
      {you !== undefined && known.length > 0 && (
        <section aria-label={you ? t('The others') : t('The guests')} className="space-y-4">
          {wager.participants.map(
            (person, i) =>
              i !== draft.you && (
                <GuestChoiceFields
                  key={person.id}
                  name={nameOf(wager, person)}
                  choice={choices[i]}
                  known={known}
                  taken={named.participants.filter((_, j) => j !== i).map(p => p.name)}
                  onChange={choice => change({ guests: { ...draft.guests, [i]: choice } })}
                />
              )
          )}
        </section>
      )}
      {changes && (
        <section aria-label={t('Rounding')} className="space-y-1 text-sm text-gray-700">
          <p>
            {t('Your account keeps two decimals. This is rounded for {names}, as you see above.', {
              names: listOf(changes.people.map(p => p.name.trim())),
            })}{' '}
            {changes.mostMoney.isZero()
              ? t('It changes no payout.')
              : t('It changes payouts by up to {value}.', {
                  value: formatPayout(changes.mostMoney.toNumber(), wager.stakes).verbose.slice(1),
                })}
          </p>
        </section>
      )}
      <FormProblem value={dayProblem}>
        <MadeField isOfAll value={draft.madeOn} onChange={madeOn => change({ madeOn })} />
        {happened && (
          <section aria-label={t('Result')} className="space-y-2">
            <p className="text-sm wrap-anywhere text-gray-700">
              <Trans
                text={
                  you === null
                    ? 'The result {name} is saved too.'
                    : isKnownBefore(draft)
                      ? 'The result {name} is saved too. It counts for the wager, but not for your own score, as it was known before your numbers.'
                      : 'The result {name} is saved too. It counts for the wager and for your own score.'
                }
                name={<strong>{happened.label}</strong>}
              />
            </p>
            <DayField
              at="knownOn"
              label={t('Known since')}
              max={today()}
              value={draft.knownOn ?? today()}
              onChange={knownOn => change({ knownOn })}
            />
          </section>
        )}
      </FormProblem>
      {dayProblem && <ErrorText>{dayProblem.message}</ErrorText>}
      {asked && you === undefined && <ErrorText>{t('Choose which one you are.')}</ErrorText>}
      {problems.length > 0 && <Problems problems={problems} hash={hash} />}
      {error && <ErrorText>{error}</ErrorText>}
      {earlier && (
        <SavedBefore id={earlier}>
          {t('Your first try was saved, without your last changes.')}
        </SavedBefore>
      )}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button submit look="primary" isBlocked={!wagers.data}>
          {busy ? t('Saving…') : t('Save')}
        </Button>
        <Link to="wager" suffix={hash} className="text-sm font-medium text-blue-700 underline">
          {t('Back to the calculator')}
        </Link>
      </div>
    </form>
  )
}

const AT_FIELD = 'text-sm text-red-700'

function Choice({
  group,
  isChosen,
  onChoose,
  label,
  children,
}: {
  group: string
  isChosen: boolean
  onChoose: () => void
  label: string
  children: string
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 has-checked:border-blue-600">
      <input
        type="radio"
        name={group}
        checked={isChosen}
        onChange={onChoose}
        className="mt-1 h-4 w-4 shrink-0"
      />
      <span className="min-w-0 wrap-anywhere">
        <span className="text-gray-900">{label}</span>
        <span className="block text-sm text-gray-700">{children}</span>
      </span>
    </label>
  )
}

function betInWords(wager: Wager, person: Participant): string {
  const outcomes = wager.outcomes.map((o, id) => ({ id, label: o.label.trim() }))
  const amount = amountInWords(person.maxBet.times(100).toNumber(), wager.stakes)
  return t('{inWords} · up to {amount}', {
    inWords: inWords(outcomes, numbersOf(wager, person)),
    amount,
  })
}
