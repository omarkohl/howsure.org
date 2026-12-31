import { FormProblem, type Problem } from '../ui/problem'
import { useContext, useId, type KeyboardEvent, type ReactNode } from 'react'
import { t } from '../i18n'
import Split from '../ui/Split'
import Certainty from './Certainty'
import ClaimInput from '../components/ClaimInput'
import { FormMessage } from './formMessage'
import PeopleAtTable from './PeopleAtTable'
import {
  basisOfEdit,
  draftName,
  draftOf,
  hasOtherOutcomes,
  isWager,
  asOutcomes,
  toChange,
  toEntry,
  upToDate,
  type Claim,
  type ClaimDraft,
} from './claims'
import { whenMade } from './days'
import { ExpectedField, FoldedFields, NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import MadeField from './MadeField'
import { OfflineNote } from './notes'
import type { ClaimChange } from './outbox'
import { numbersFor } from './ownNumbers'
import GroupsSeeIt, { OthersSeeText } from './GroupsSeeIt'
import { groupsSeeDeletion, onlyYouSeeIt, updateName } from './sharing'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextArea } from '../ui'
import { useDraft } from './useDraft'
import { useSaving, type FormProps } from './useSaving'
import { usePresentNumbers } from './useWaiting'

/** New numbers of the user, in a wager only for the log. They start with the last ones. */
export function UpdateForm(props: FormProps) {
  const { claim } = props
  const present = usePresentNumbers(claim)
  const { draft, change, clear } = useDraft(draftName('update', claim), () => ({
    numbers: present,
    note: '',
    madeOn: undefined as string | undefined,
  }))
  const outcomes = asOutcomes(claim)
  // The outcomes may have changed since the draft was written
  const numbers = numbersFor(outcomes, draft.numbers)
  return (
    <ClaimForm
      title={updateName(claim)}
      change={{
        kind: 'numbers',
        claim,
        body: { ...toEntry({ ...draft, numbers }), ...whenMade(draft.madeOn) },
      }}
      clear={clear}
      {...props}
    >
      {isWager(claim) && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {t('What do you think now?')} {onlyYouSeeIt(claim)}. {t('The wager stays as it is.')}
        </p>
      )}
      <NumbersField
        outcomes={outcomes}
        numbers={numbers}
        onChange={numbers => change({ numbers })}
      />
      <Certainty numbers={numbers.map(n => n.probability.toNumber())} />
      <TextArea
        label={t('What has changed?')}
        optional
        value={draft.note}
        onChange={note => change({ note })}
      />
      <MadeField value={draft.madeOn} onChange={madeOn => change({ madeOn })} />
      {!isWager(claim) && <GroupsSeeIt claim={claim} />}
    </ClaimForm>
  )
}

/** Text, outcomes, details and date. Other outcomes need new numbers. */
export function EditForm(props: FormProps) {
  const { claim } = props
  const edit = useDraft(`edit.${claim.id}`, () => draftOf(claim), basisOfEdit)
  const draft = upToDate(claim, edit.draft)
  const change = (what: Partial<ClaimDraft>) => edit.change({ ...draft, ...what })
  const see = groupsSeeDeletion(claim)
  return (
    <ClaimForm
      title={t('Edit')}
      about={draft.text}
      change={{ kind: 'edit', claim, body: toChange(claim, draft) }}
      clear={edit.clear}
      {...props}
    >
      {claim.may.changeText ? (
        <>
          <ClaimInput value={draft.text} onChange={text => change({ text })} />
          <FoldedFields
            draft={draft}
            onChange={change}
            outcomesFixedBy={
              claim.may.changeOutcomes
                ? undefined
                : claim.result
                  ? t('There is a result, so you can rename them, but not add or remove any.')
                  : isWager(claim)
                    ? t(
                        'People have bet on them, so you can rename them, but not add or remove any.'
                      )
                    : t(
                        'There are older numbers for them, so you can rename them, but not add or remove any.'
                      )
            }
          />
          <OthersSeeText claim={claim} />
        </>
      ) : (
        <p className="text-sm text-gray-700">
          {t(
            'Others have agreed to the text and the outcomes, so only the day can change here. For the rest, choose “Propose a change” in “More”: all have to agree.'
          )}
        </p>
      )}
      <ExpectedField draft={draft} onChange={change} />
      {hasOtherOutcomes(claim, draft) && (
        <section aria-label={t('Your numbers for the new outcomes')} className="space-y-6">
          <p className="text-sm text-gray-900">
            {t(
              'Other outcomes need other numbers. These replace your entry and count from now on.'
            )}
          </p>
          <NumbersField
            outcomes={draft.outcomes}
            numbers={draft.numbers}
            onChange={numbers => change({ numbers })}
          />
          <TextArea
            at="note"
            label={t('Why?')}
            optional
            value={draft.note}
            onChange={note => change({ note })}
          />
          <GroupsSeeIt claim={claim} />
          {see && <p className="text-sm wrap-anywhere text-gray-700">{see}</p>}
        </section>
      )}
    </ClaimForm>
  )
}

interface PageProps {
  title: string
  /** Null: there is nothing to save yet */
  submitLabel?: string | null
  /** Where Enter leads, as it must not save what the user has not looked at */
  onEnter?: (event: KeyboardEvent<HTMLFormElement>) => void
  /** What it is about, while the user changes it */
  about?: string
  /** One of the fields takes the focus, not the title */
  startsInField?: boolean
  claim: Claim
  children: ReactNode
}

/** A form that waits on the device if there is no connection. */
export function ClaimForm({
  change,
  clear,
  onSaved,
  onNotSaved,
  onCancel,
  onConflict,
  ...page
}: FormProps &
  PageProps & {
    /** What is saved */
    change: ClaimChange
    /** Forgets the draft */
    clear: () => void
    /** Can keep the form open: then it throws what the user has to read */
    onConflict?: (key: string) => Promise<void>
  }) {
  const { busy, problem, error, send } = useSaving({ clear, onSaved, onNotSaved, onConflict })
  return (
    <FormPage
      {...page}
      withoutConnection={t(
        'Save it anyway: it waits on this device and is sent when there is a connection.'
      )}
      busy={busy}
      problem={problem}
      error={error}
      onSubmit={() => send(change)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    />
  )
}

/** A form about a claim, beside the people who take part in it */
export function FormPage({
  title,
  table,
  below,
  submitLabel = t('Save'),
  onEnter = toNumbersOnEnter,
  startsInField = false,
  claim,
  about,
  withoutConnection,
  busy,
  error,
  problem = null,
  onSubmit,
  onCancel,
  children,
}: PageProps & {
  /** Instead of those who take part */
  table?: ReactNode
  below?: ReactNode
  /** What one can do then */
  withoutConnection: string
  busy: boolean
  error: string | null
  /** To show the error also at its field */
  problem?: Problem | null
  onSubmit: () => void
  onCancel: () => void
}) {
  const titleId = useId()
  const message = useContext(FormMessage)
  return (
    <Split
      table={table ?? <PeopleAtTable claim={claim} text={about} />}
      below={below}
      form={{
        'aria-labelledby': titleId,
        onKeyDownCapture: onEnter,
        onSubmit: event => {
          event.preventDefault()
          onSubmit()
        },
      }}
      foot={
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            {submitLabel !== null && (
              <Button submit wide look="primary">
                {busy ? t('Saving…') : submitLabel}
              </Button>
            )}
          </div>
          <div className="shrink-0">
            <Button look="quiet" onClick={onCancel}>
              {t('Cancel')}
            </Button>
          </div>
        </div>
      }
    >
      <div role="status" className="text-sm text-gray-900">
        {message && <p className="pb-3">{message}</p>}
      </div>
      <h1
        id={titleId}
        ref={startsInField ? undefined : focusOnMount}
        tabIndex={-1}
        className="text-xl font-semibold text-gray-900 focus:outline-none"
      >
        {title}
      </h1>
      <FormProblem value={problem}>
        <div className="mt-3 space-y-6">
          <OfflineNote checksFirst>{withoutConnection}</OfflineNote>
          {children}
          {error && <ErrorText>{error}</ErrorText>}
        </div>
      </FormProblem>
    </Split>
  )
}
