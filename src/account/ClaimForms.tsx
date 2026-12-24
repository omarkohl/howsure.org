import { useId, type KeyboardEvent, type ReactNode } from 'react'
import { asUser } from './session'
import { ApiError, call } from './api'
import {
  basisOfEdit,
  draftOf,
  hasOtherOutcomes,
  isWager,
  lastNumbers,
  asOutcomes,
  toChange,
  toEntry,
  upToDate,
  type Claim,
  type ClaimDraft,
} from './claims'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { OfflineNote } from './notes'
import { numbersFor } from './ownNumbers'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextArea, TextField } from './ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

export interface FormProps {
  claim: Claim
  /** With whether the form is still there: the answer can take long */
  onSaved: (claim: Claim, isOpen: boolean) => void
  /** The claim has changed in the meantime, so that nothing could be saved */
  onOutdated: (claim: Claim, error: ApiError) => void
  onCancel: () => void
}

/** New numbers of the user, in a wager only for the log. They start with the last ones. */
export function UpdateForm(props: FormProps) {
  const { claim } = props
  const { draft, change, clear } = useDraft(`update.${claim.id}`, () => ({
    numbers: lastNumbers(claim),
    note: '',
  }))
  const outcomes = asOutcomes(claim)
  // The outcomes may have changed since the draft was written
  const numbers = numbersFor(outcomes, draft.numbers)
  const send = () =>
    call('post', '/claims/{id}/entries', {
      path: { id: claim.id },
      body: toEntry({ ...draft, numbers }),
    })
  return (
    <ClaimForm
      title={isWager(claim) ? 'Add a private entry' : 'Update my numbers'}
      send={send}
      clear={clear}
      {...props}
    >
      {isWager(claim) && (
        <p className="text-sm text-gray-700">
          What do you think now? Only you see it: the bet stays as it is.
        </p>
      )}
      <NumbersField
        outcomes={outcomes}
        numbers={numbers}
        onChange={numbers => change({ numbers })}
      />
      <TextArea
        label="What has changed? (optional)"
        value={draft.note}
        onChange={note => change({ note })}
      />
    </ClaimForm>
  )
}

/** Text, outcomes, details and date. Other outcomes need new numbers. */
export function EditForm(props: FormProps) {
  const { claim } = props
  const edit = useDraft(`edit.${claim.id}`, () => draftOf(claim), basisOfEdit)
  const draft = upToDate(claim, edit.draft)
  const change = (what: Partial<ClaimDraft>) => edit.change({ ...draft, ...what })
  const send = () =>
    call('patch', '/claims/{id}', { path: { id: claim.id }, body: toChange(claim, draft) })
  return (
    <ClaimForm title="Edit" send={send} clear={edit.clear} {...props}>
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
          <TextArea
            label="Why? (optional)"
            value={draft.note}
            onChange={note => change({ note })}
          />
        </section>
      )}
    </ClaimForm>
  )
}

/** Something else was saved before, on another device or by an earlier try whose answer was lost. */
const OUTDATED: ApiError['code'][] = ['has_round', 'has_result', 'outcomes_fixed']

export function ClaimForm({
  title,
  submitLabel = 'Save',
  onEnter = toNumbersOnEnter,
  startsInField = false,
  claim,
  send,
  clear,
  onSaved,
  onOutdated,
  onCancel,
  children,
}: FormProps & {
  title: string
  submitLabel?: string
  /** Where Enter leads, as it must not save what the user has not looked at */
  onEnter?: (event: KeyboardEvent<HTMLFormElement>) => void
  /** One of the fields takes the focus, not the title */
  startsInField?: boolean
  send: () => Promise<Claim>
  /** Forgets the draft */
  clear: () => void
  children: ReactNode
}) {
  const titleId = useId()
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const save = async () => {
    let saved: Claim
    try {
      saved = await asUser(send())
    } catch (error) {
      if (error instanceof ApiError && OUTDATED.includes(error.code)) {
        const path = { id: claim.id }
        const present = await asUser(call('get', '/claims/{id}', { path }))
        if (error.code === 'has_round') clear() // it cannot be typed into this form any more
        onOutdated(present, error)
      }
      throw error
    }
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  const cancel = () => {
    clear()
    onCancel()
  }
  return (
    <form
      noValidate
      aria-labelledby={titleId}
      onKeyDownCapture={onEnter}
      onSubmit={event => {
        event.preventDefault()
        void run(save)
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
      <OfflineNote checksFirst>
        You can write, but not save it now. What you type stays in this tab until then.
      </OfflineNote>
      {children}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button submit look="primary">
          {busy ? 'Saving…' : submitLabel}
        </Button>
        <Button look="quiet" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
