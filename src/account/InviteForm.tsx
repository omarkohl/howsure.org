import Decimal from 'decimal.js'
import type { Prediction } from '../domain/wager'
import { t } from '../i18n'
import { ErrorText } from '../ui'
import { call } from './api'
import { answerOf, cleanName, newGuest, toAnswer, type NewInvitation } from './bets'
import { problemOf, problemOfInvitation } from './checks'
import { asOutcomes, usernamesOf, type Claim } from './claims'
import { FormPage } from './ClaimForms'
import { NumbersField } from './fields'
import InviteFields from './InviteFields'
import { invalid } from './invalid'
import { isAnswerTo } from './outbox'
import { numbersFor } from './ownNumbers'
import { orPresentState, statesInWords } from './roundActions'
import { asUser } from './session'
import { AmountPicker } from './table/BetFields'
import { toNextOnEnter } from './toNumbersOnEnter'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import type { FormProps } from './useSaving'
import { useTryKey } from './useTryKey'
import { useWaiting } from './useWaiting'

export interface InviteDraft {
  kind: 'username' | 'email' | 'guest'
  text: string
  /** For a guest: whether the user types what they say, or they do it themselves after a login */
  isTyped: boolean
  numbers: Prediction[]
  /** Zero: not said. The amount of the user is hidden from the guest, so it does not stand there */
  maxBet: Decimal
}

const newDraft = (): InviteDraft => ({
  ...{ kind: 'username', text: '', isTyped: true, numbers: [], maxBet: new Decimal(0) },
})

/** One more place in a round that waits. It cannot wait on the device: only the server can make a link. */
export default function InviteForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & { onReload: (claim: FormProps['claim']) => void }) {
  const { draft, change, clear } = useDraft<InviteDraft>(`invite.${claim.id}`, newDraft)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()
  const hasUnsent = useWaiting(claim.id).some(w => isAnswerTo(w, claim))
  const outcomes = asOutcomes(claim)
  const isTyped = draft.kind === 'guest' && draft.isTyped && claim.may.addGuests

  const send = async () => {
    const saved = await orPresentState(
      claim,
      isTyped ? addGuest(claim, draft, withKey) : invite(claim, draft, withKey),
      onReload
    )
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  return (
    <FormPage
      title={t('Invite someone else')}
      submitLabel={
        isTyped ? t('Add guest') : draft.kind === 'guest' ? t('Make a link') : t('Invite')
      }
      claim={claim}
      onEnter={toNextOnEnter}
      startsInField
      withoutConnection={t('You can only invite somebody with one.')}
      busy={busy}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      <p className="text-sm wrap-anywhere text-gray-700">
        {t('Who takes part: {people}.', { people: statesInWords(claim) })}
      </p>
      <InviteFields
        value={draft}
        taken={usernamesOf(claim)}
        mayType={claim.may.addGuests}
        onChange={change}
      />
      {isTyped &&
        (hasUnsent ? (
          <ErrorText>
            {t('Your last numbers are not sent yet. After that, you can add a guest.')}
          </ErrorText>
        ) : (
          <>
            <NumbersField
              whose={t('{name}’s', { name: draft.text.trim() || t('Guest') })}
              outcomes={outcomes}
              numbers={numbersFor(outcomes, draft.numbers)}
              onChange={numbers => change({ numbers })}
            />
            <AmountPicker
              label={t('The guest bets at most')}
              maxBet={draft.maxBet}
              stakes={claim.stakes!}
              isUnitFixed
              onChange={({ maxBet }) => maxBet && change({ maxBet })}
            />
          </>
        ))}
    </FormPage>
  )
}

type WithKey = ReturnType<typeof useTryKey>

async function invite(claim: Claim, draft: InviteDraft, withKey: WithKey): Promise<Claim> {
  const kind = draft.kind === 'guest' ? 'link' : draft.kind
  const body: NewInvitation = { kind, text: cleanName(draft.text) }
  const problem = problemOfInvitation(body)
  if (problem) throw invalid(problem)
  const { id, version } = claim
  return withKey(body, key =>
    asUser(
      call('post', '/claims/{id}/invitations', { path: { id }, body: { ...body, version, key } })
    )
  )
}

/** The own answer stays as it is, with one more guest. */
async function addGuest(claim: Claim, draft: InviteDraft, withKey: WithKey): Promise<Claim> {
  const { text: name, numbers, maxBet } = draft
  if (!name.trim()) throw invalid(t('Say who the guest is.'))
  if (maxBet.lessThan('0.01')) throw invalid(t('Say how much is at stake.'))
  const newGuests = [{ ...newGuest(1), name, numbers, maxBet }]
  const body = toAnswer(claim, { ...answerOf(claim), newGuests })
  const problem = problemOf({ kind: 'answer', claim, body })
  if (problem) throw invalid(problem)
  const path = { id: claim.id, round: claim.waiting!.number }
  return withKey(body, key =>
    asUser(
      call('put', '/claims/{id}/rounds/{round}/answer', {
        path,
        body: { ...body, version: claim.version, key },
      })
    )
  )
}
