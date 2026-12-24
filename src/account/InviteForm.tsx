import { useRef } from 'react'
import { call } from './api'
import { cleanName, newInvitation, type NewInvitation } from './bets'
import { problemOfInvitation } from './checks'
import { newKey } from './claims'
import { FormPage, type FormProps } from './ClaimForms'
import InviteFields from './InviteFields'
import { invalid } from './invalid'
import { toNextOnEnter } from './toNumbersOnEnter'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { orPresentState, statesInWords } from './roundActions'
import { asUser } from './session'

/** One more place in a round that waits. It cannot wait on the device: only the server can make the link. */
export default function InviteForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & { onReload: (claim: FormProps['claim']) => void }) {
  const { draft, change, clear } = useDraft<NewInvitation>(`invite.${claim.id}`, newInvitation)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  /** The server takes each key once, so a second try after a lost answer makes no second place. */
  const tried = useRef({ body: '', key: '' })
  const send = async () => {
    const body = { kind: draft.kind, text: cleanName(draft.text) }
    const problem = problemOfInvitation(body)
    if (problem) throw invalid(problem)
    const text = JSON.stringify(body)
    if (tried.current.body !== text) tried.current = { body: text, key: newKey() }
    const { key } = tried.current
    const { id, version } = claim
    const saved = await orPresentState(
      claim,
      asUser(
        call('post', '/claims/{id}/invitations', { path: { id }, body: { ...body, version, key } })
      ),
      onReload
    )
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  return (
    <FormPage
      title="Invite someone else"
      submitLabel="Invite"
      claim={claim}
      onEnter={toNextOnEnter}
      startsInField
      withoutConnection="You can only invite somebody with one."
      busy={busy}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      <p className="text-sm wrap-anywhere text-gray-700">Who takes part: {statesInWords(claim)}.</p>
      <InviteFields value={draft} onChange={change} />
    </FormPage>
  )
}
