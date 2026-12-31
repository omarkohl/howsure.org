import { FormProblem, type Problem } from '../ui/problem'
import type Decimal from 'decimal.js'
import DayField from './DayField'
import { useState } from 'react'
import { t } from '../i18n'
import { queryOfView } from '../pageView'
import Link from '../Link'
import { redirect } from '../navigation'
import { getOwner } from './account'
import { MAX_OTHERS } from './bets'
import {
  claimPath,
  fitsQuickForm,
  hashOfDraft,
  isEmpty,
  newBet,
  newDraft,
  type GuestBet,
  type NewDraft,
} from './claims'
import { useOffline } from './connection'
import { dropDraft, openKept, readDraft } from './drafts'
import { AmountField } from '../components/AmountField'
import { QuickPercent } from './fields'
import FormCard from './FormCard'
import type { NotStarted } from './NewPage'
import { numbersFor, setFirstOfTwo } from './ownNumbers'
import PeopleField from './PeopleField'
import SavedBefore from './SavedBefore'
import SavedHere, { type Last } from './SavedHere'
import { GroupsOfBet } from './table/BetFields'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextField } from '../ui'
import Unsaved from './Unsaved'
import { useFitsColumns } from './useMinWidth'
import { useNewClaim } from './useNewClaim'
import { QUICK } from './useNewPrediction'
import Waiting from './Waiting'

/**
 * One prediction or wager after the other, without leaving the page. For yes or no; "New" has all fields. A
 * prediction is a wager without other people.
 */
export default function QuickEntry() {
  const [saved, setSaved] = useState<Last | null>(null)
  const count = saved?.count ?? 0
  return (
    <QuickForm
      key={count}
      isNext={count > 0}
      saved={saved}
      onSaved={last => setSaved({ ...last, count: count + 1 })}
    />
  )
}

/** Goes on with what was typed here before, unless "New" has added something that has no field here. */
function openDraft(): void {
  const owner = getOwner()!
  const key = readDraft<NewDraft>(QUICK, owner, null)?.key
  if (key) openKept(key, QUICK, owner)
  const draft = readDraft<NewDraft>(QUICK, owner, null)
  if (draft && !fitsQuickForm(draft)) dropDraft(QUICK) // it is on the device, see useNewPrediction
}

function QuickForm({
  isNext,
  saved,
  onSaved,
}: {
  /** After another one: the user goes on typing */
  isNext: boolean
  saved: Last | null
  onSaved: (last: Omit<Last, 'count'>) => void
}) {
  useState(openDraft)
  const {
    draft,
    change,
    bet,
    changeBet,
    people,
    guests,
    stakes,
    known,
    groups,
    fitting,
    seenBy,
    busy,
    problem: refused,
    error,
    earlier,
    send,
    sendAtOnce,
  } = useNewClaim({
    name: QUICK,
    start: () => ({ ...newDraft(), bet: newBet() }),
    onDone: ({ id, notStarted, key, text }) => {
      if (id && notStarted) {
        redirect(claimPath(id) + queryOfView('bet'), { notStarted } satisfies NotStarted)
      } else onSaved({ key, text, id, isWager: people.length > 0 })
    },
  })
  const offline = useOffline()
  const fitsColumns = useFitsColumns()
  // On a phone, one field leaves room for the list below
  const [wasUsed, setWasUsed] = useState(!isEmpty(draft))
  const [problem, setProblem] = useState<Problem | null>(null)
  const isOpen = fitsColumns || wasUsed
  const isBet = people.length > 0
  const numbersOf = (key: string) => numbersFor(draft.outcomes, bet.guestBets[key]?.numbers ?? [])
  const setNumber = (value: Decimal) => change({ numbers: setFirstOfTwo(draft.numbers, value) })

  const submit = () => {
    setProblem(null)
    if (!isBet) return send()
    if (!draft.text.trim()) {
      return setProblem({ field: 'text', message: t('Say what the wager is about.') })
    }
    if (bet.maxBet.lessThan('0.01')) {
      return setProblem({ field: 'amount', message: t('Say how much is at stake.') })
    }
    // Here everybody sees what is typed, so one amount for all is enough
    const guestBets: Record<string, GuestBet> = Object.fromEntries(
      guests.map(({ key }) => [key, { numbers: numbersOf(key), maxBet: bet.maxBet }])
    )
    if (guests.length === people.length && seenBy.length === 0) void sendAtOnce(guestBets)
    else send({ guestBets })
  }
  return (
    <>
      <FormCard title={t('New prediction or wager')}>
        <form
          noValidate
          aria-label={t('New prediction or wager')}
          onKeyDown={toNumbersOnEnter}
          onFocus={() => setWasUsed(true)}
          onSubmit={event => {
            event.preventDefault()
            submit()
          }}
          className="space-y-4"
        >
          <FormProblem value={problem ?? refused}>
            <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
              <TextField
                at="text"
                label={t('What do you think will happen?')}
                placeholder={t('It will snow on New Year’s Eve')}
                autoFocus={isNext}
                autoComplete="off"
                enterKeyHint="next"
                wide
                value={draft.text}
                onChange={text => change({ text })}
              />
              {isOpen && (
                <QuickPercent
                  label={t('How likely is it?')}
                  name={t('How likely is it, in percent?')}
                  value={draft.numbers[0].probability}
                  onChange={setNumber}
                />
              )}
            </div>
            {isOpen && (
              <>
                <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
                  <PeopleField
                    label={t('Who bets with you? (optional)')}
                    known={known}
                    chosen={people}
                    isFull={people.length >= MAX_OTHERS}
                    onChange={people => changeBet({ people, groups: null })}
                  />
                  <DayField
                    label={t('Result expected')}
                    optional
                    wide
                    withSteps={false}
                    value={draft.expectedOn}
                    onChange={expectedOn => change({ expectedOn })}
                  />
                </div>
                {isBet && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {guests.map(({ key, name }) => (
                      <QuickPercent
                        key={key}
                        label={t('What does {name} say?', { name })}
                        name={t('How likely is it for {name}, in percent?', { name })}
                        value={numbersOf(key)[0].probability}
                        onChange={value =>
                          changeBet({
                            guestBets: {
                              ...bet.guestBets,
                              [key]: {
                                numbers: setFirstOfTwo(numbersOf(key), value),
                                maxBet: bet.maxBet,
                              },
                            },
                          })
                        }
                      />
                    ))}
                    <div className="col-span-full">
                      <AmountField
                        label={
                          guests.length === people.length
                            ? t('Everyone bets at most')
                            : t('You bet at most')
                        }
                        maxBet={bet.maxBet}
                        stakes={stakes}
                        onChange={changeBet}
                      />
                    </div>
                  </div>
                )}
                {isBet && (
                  <GroupsOfBet
                    bet={bet}
                    {...{ groups, fitting, seenBy }}
                    onChange={groups => changeBet({ groups })}
                  />
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-700">
                  <Button submit look="primary">
                    {busy ? t('Saving…') : !isBet ? t('Save prediction') : t('Create wager')}
                  </Button>
                  <Link to="new" suffix={isEmpty(draft) ? '' : hashOfDraft(draft.key)}>
                    {t('More fields')}
                  </Link>
                  {!isBet && <Link to="elicit">{t('Not sure how likely? Find out')}</Link>}
                </div>
              </>
            )}
            {(problem || error) && <ErrorText>{problem?.message ?? error}</ErrorText>}
            {earlier && (
              <SavedBefore id={earlier}>
                {t('Your first try was saved, without your last changes.')}
              </SavedBefore>
            )}
            {isOpen && offline && (
              <p className="text-sm text-gray-700">
                {t('No connection: save it anyway. It is sent when the connection is back.')}
              </p>
            )}
          </FormProblem>
        </form>
      </FormCard>
      <SavedHere saved={saved} />
      <Waiting />
      <Unsaved except={draft.key}>
        {t('These are only on this device. Open them to save them.')}
      </Unsaved>
    </>
  )
}
