import type { ReactNode } from 'react'
import { asUser } from './session'
import { call } from './api'
import {
  basisOfEdit,
  draftOf,
  hasOtherOutcomes,
  lastNumbers,
  asOutcomes,
  toChange,
  toEntry,
  upToDate,
  type Claim,
  type ClaimDraft,
} from './claims'
import { MoreFields, NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { numbersFor } from './ownNumbers'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextArea, TextField } from './ui'
import { useDraft } from './useDraft'
import { useRequest } from './useRequest'

interface FormProps {
  claim: Claim
  onSaved: (claim: Claim) => void
  onCancel: () => void
}

/** New numbers of the user. They start with the last ones. */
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
    <ClaimForm title="Update my numbers" send={send} clear={clear} {...props}>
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
              : 'there are older numbers for them'
        }
      />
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

function ClaimForm({
  title,
  claim,
  send,
  clear,
  onSaved,
  onCancel,
  children,
}: FormProps & {
  title: string
  send: () => Promise<Claim>
  /** Forgets the draft */
  clear: () => void
  children: ReactNode
}) {
  const { busy, error, run } = useRequest()
  const save = async () => {
    const saved = await asUser(send())
    clear()
    onSaved(saved)
  }
  const cancel = () => {
    clear()
    onCancel()
  }
  return (
    <form
      noValidate
      onKeyDown={toNumbersOnEnter}
      onSubmit={event => {
        event.preventDefault()
        void run(save)
      }}
      className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6"
    >
      <div>
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="text-2xl font-bold text-gray-900 focus:outline-none"
        >
          {title}
        </h1>
        <p className="mt-1 wrap-anywhere text-gray-700">{claim.text}</p>
      </div>
      {children}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Button submit look="primary">
          {busy ? 'Saving…' : 'Save'}
        </Button>
        <Button look="quiet" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
