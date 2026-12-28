import { call } from './api'
import { cleanName, newInvitation, type NewInvitation } from './bets'
import { problemOfInvitation } from './checks'
import { FormPage } from './ClaimForms'
import type { FormProps } from './useSaving'
import { usernamesOf } from './claims'
import InviteFields from './InviteFields'
import { invalid } from './invalid'
import { toNextOnEnter } from './toNumbersOnEnter'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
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
  const withKey = useTryKey()
  const send = async () => {
    const body = { kind: draft.kind, text: cleanName(draft.text) }
    const problem = problemOfInvitation(body)
    if (problem) throw invalid(problem)
    const { id, version } = claim
    const saved = await orPresentState(
      claim,
      withKey(body, key =>
        asUser(
          call('post', '/claims/{id}/invitations', {
            path: { id },
            body: { ...body, version, key },
          })
        )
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
      <InviteFields value={draft} taken={usernamesOf(claim)} onChange={change} />
    </FormPage>
  )
}
