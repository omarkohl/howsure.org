import { useId, type KeyboardEvent, type ReactNode } from 'react'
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
import { ApiError } from './api'
import { save } from './delivery'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { OfflineNote } from './notes'
import type { ClaimChange } from './outbox'
import { numbersFor } from './ownNumbers'
import GroupsSeeIt from './GroupsSeeIt'
import { groupsSee, updateName, youSeeIt } from './sharing'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextArea, TextField } from '../ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { usePresentNumbers } from './useWaiting'

export interface FormProps {
  claim: Claim
  /** With whether the form is still there: the answer can take long */
  onSaved: (claim: Claim, isOpen: boolean) => void
  /** It waits for a connection, or the claim has changed elsewhere in the meantime */
  onNotSaved: (why: 'waiting' | 'conflict', isOpen: boolean) => void
  onCancel: () => void
}

/** New numbers of the user, in a wager only for the log. They start with the last ones. */
export function UpdateForm(props: FormProps) {
  const { claim } = props
  const present = usePresentNumbers(claim)
  const { draft, change, clear } = useDraft(draftName('update', claim), () => ({
    numbers: present,
    note: '',
  }))
  const outcomes = asOutcomes(claim)
  // The outcomes may have changed since the draft was written
  const numbers = numbersFor(outcomes, draft.numbers)
  return (
    <ClaimForm
      title={updateName(claim)}
      change={{ kind: 'numbers', claim, body: toEntry({ ...draft, numbers }) }}
      clear={clear}
      {...props}
    >
      {isWager(claim) && (
        <p className="text-sm wrap-anywhere text-gray-700">
          What do you think now? Only {youSeeIt(claim)}: the bet stays as it is.
        </p>
      )}
      <NumbersField
        outcomes={outcomes}
        numbers={numbers}
        onChange={numbers => change({ numbers })}
      />
      <TextArea
        label="What has changed?"
        optional
        value={draft.note}
        onChange={note => change({ note })}
      />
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
  const see = groupsSee(claim, 'still ')
  return (
    <ClaimForm
      title="Edit"
      change={{ kind: 'edit', claim, body: toChange(claim, draft) }}
      clear={edit.clear}
      {...props}
    >
      {claim.may.changeText ? (
        <>
          <TextField
            label="Claim"
            autoComplete="off"
            wide
            value={draft.text}
            onChange={text => change({ text })}
          />
          <MoreFields
            draft={draft}
            onChange={change}
            outcomesFixedBy={
              claim.may.changeOutcomes
                ? undefined
                : claim.result
                  ? 'there is a result'
                  : isWager(claim)
                    ? 'people have bet on them'
                    : 'there are older numbers for them'
            }
          />
        </>
      ) : (
        <p className="text-sm text-gray-700">
          Others have agreed to the text and the outcomes, so only the day can change here. For the
          rest, choose “Propose a change” in “Details”: all have to agree.
        </p>
      )}
      <ExpectedField draft={draft} onChange={change} />
      {hasOtherOutcomes(claim, draft) && (
        <section aria-label="Your numbers for the new outcomes" className="space-y-6">
          <p className="text-sm text-gray-900">
            Other outcomes need other numbers. These replace your entry and count from now on.
          </p>
          <NumbersField
            outcomes={draft.outcomes}
            numbers={draft.numbers}
            onChange={numbers => change({ numbers })}
          />
          <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
          <GroupsSeeIt claim={claim} />
          {see && (
            <p className="text-sm wrap-anywhere text-gray-700">
              {see} that there was an entry, and when.
            </p>
          )}
        </section>
      )}
    </ClaimForm>
  )
}

interface PageProps {
  title: string
  submitLabel?: string
  /** Where Enter leads, as it must not save what the user has not looked at */
  onEnter?: (event: KeyboardEvent<HTMLFormElement>) => void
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
  onRefused,
  ...page
}: FormProps &
  PageProps & {
    /** What is saved */
    change: ClaimChange
    /** Forgets the draft */
    clear: () => void
    /** Can keep the form open: then it throws what the user has to read */
    onConflict?: (key: string) => Promise<void>
    /** For a list that is out of date. The form shows the error itself. */
    onRefused?: (error: ApiError) => void
  }) {
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const send = async () => {
    const result = await save(change, async key => {
      if (isOpen()) await onConflict?.(key)
    }).catch(error => {
      if (error instanceof ApiError) onRefused?.(error)
      throw error
    })
    if (isOpen()) clear()
    if (result.kind === 'saved') onSaved(result.claim, isOpen())
    else onNotSaved(result.kind, isOpen())
  }
  return (
    <FormPage
      {...page}
      withoutConnection="Save it anyway: it waits on this device and is sent when there is a connection."
      busy={busy}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    />
  )
}

export function FormPage({
  title,
  submitLabel = 'Save',
  onEnter = toNumbersOnEnter,
  startsInField = false,
  claim,
  withoutConnection,
  busy,
  error,
  onSubmit,
  onCancel,
  children,
}: PageProps & {
  /** What one can do then */
  withoutConnection: string
  busy: boolean
  error: string | null
  onSubmit: () => void
  onCancel: () => void
}) {
  const titleId = useId()
  return (
    <form
      noValidate
      aria-labelledby={titleId}
      onKeyDownCapture={onEnter}
      onSubmit={event => {
        event.preventDefault()
        onSubmit()
      }}
      className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6"
    >
      <div>
        <h1
          id={titleId}
          ref={startsInField ? undefined : focusOnMount}
          tabIndex={-1}
          className="text-2xl font-bold text-gray-900 focus:outline-none"
        >
          {title}
        </h1>
        <p className="mt-1 wrap-anywhere text-gray-700">{claim.text}</p>
      </div>
      <OfflineNote checksFirst>{withoutConnection}</OfflineNote>
      {children}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button submit look="primary">
          {busy ? 'Saving…' : submitLabel}
        </Button>
        <Button look="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
