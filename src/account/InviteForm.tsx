import FieldError from '../ui/FieldError'
import { useState } from 'react'
import { t } from '../i18n'
import { ErrorText } from '../ui'
import { hasKeyboard } from '../ui/hasKeyboard'
import { call } from './api'
import { answerOf, invitationOf, newGuest, toAnswer } from './bets'
import { problemOf, problemOfInvitation } from './checks'
import { asOutcomes, peopleOf, usernamesOf, type Claim, type GuestBet } from './claims'
import { FormPage } from './ClaimForms'
import { invalid } from './invalid'
import { tellPeople, type Told } from './linkMails'
import { isAnswerTo } from './outbox'
import PeopleField from './PeopleField'
import { orPresentState, statesInWords } from './roundActions'
import { asUser } from './session'
import PassDevice from './table/PassDevice'
import { takesOver } from './table/takesOver'
import { guest, isGuest, withLinks, type Friend } from './table/people'
import { useKnown } from './table/useKnown'
import { toNextOnEnter } from './toNumbersOnEnter'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import type { FormProps } from './useSaving'
import { useTryKey } from './useTryKey'
import { useWaiting } from './useWaiting'

type Invitation = NonNullable<Claim['waiting']>['invitations'][number]

interface InviteDraft {
  person: Friend | null
}

/**
 * One more place in a round that waits. Whom to choose, and what a guest says, is asked as in a new wager. It cannot
 * wait on the device: only the server can make a link.
 */
export default function InviteForm({
  claim,
  onTold,
  onSaved,
  onCancel,
  onReload,
  answering = null,
}: Omit<FormProps, 'onNotSaved'> & {
  onTold: (what: Told) => void
  onReload: (claim: FormProps['claim']) => void
  /** Somebody who was invited, but has told the user their numbers. */
  answering?: Invitation | null
}) {
  const { draft, change, clear } = useDraft<InviteDraft>(`inviting.${claim.id}`, () => ({
    person: null,
  }))
  const { person } = draft
  const [isPassing, setIsPassing] = useState(false)
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()
  const hasUnsent = useWaiting(claim.id).some(w => isAnswerTo(w, claim))
  const taken = [
    ...usernamesOf(claim).map(username => `@${username}`),
    ...peopleOf(claim).map(p => guest(p.name).key),
    ...claim.waiting!.invitations.flatMap(({ label }) => [`@${label}`, guest(label).key]),
  ]
  const { known } = useKnown()
  const mayAddGuests = claim.may.addGuests

  const finish = async (person: Friend, saving: Promise<Claim>, bet?: GuestBet) => {
    const saved = await orPresentState(claim, saving, onReload)
    const told = await tellPeople(saved, [person], [], bet ? { [person.key]: bet } : {})
    if (isOpen()) clear()
    onSaved(saved, isOpen())
    onTold(told)
  }
  const submit = () => {
    void run(async () => {
      if (!person) throw invalid(t('Say whom you invite.'), 'person')
      if (!isGuest(person)) await finish(person, invite(claim, person, withKey))
      else if (!hasUnsent) setIsPassing(true)
    })
  }

  if (answering) {
    const who = guest(answering.label)
    const isLast = !claim.waiting!.invitations.some(
      i => i.state === 'waiting' && i.id !== answering.id
    )
    return (
      <PassDevice
        text={claim.text}
        outcomes={asOutcomes(claim)}
        guests={[who]}
        stakes={claim.stakes!}
        isInvited
        submitLabel={isLast ? t('Save and start') : t('Save')}
        busy={busy}
        error={error}
        onDone={bets => {
          const bet = bets[who.key]
          void run(() => finish(who, addGuest(claim, who, bet, withKey, answering.id), bet))
        }}
        onCancel={onCancel}
      >
        <p className="mt-3 text-gray-700">
          {t(
            '{name} takes part as a guest then. The link goes on working: with it, they can take over the wager later.',
            { name: who.name }
          )}{' '}
          {isLast &&
            t('Nobody is missing any more, so the wager starts, and everybody sees all numbers.')}
        </p>
      </PassDevice>
    )
  }
  if (isPassing && person && isGuest(person)) {
    return (
      <PassDevice
        text={claim.text}
        outcomes={asOutcomes(claim)}
        guests={[person]}
        stakes={claim.stakes!}
        submitLabel={t('Add {name}', { name: person.name })}
        busy={busy}
        error={error}
        onDone={(bets, byLink) => {
          const [who] = withLinks([person], byLink)
          const bet = bets[person.key]
          void run(() =>
            isGuest(who)
              ? finish(who, addGuest(claim, who, bet, withKey), bet)
              : finish(who, invite(claim, who, withKey))
          )
        }}
        onCancel={() => setIsPassing(false)}
      />
    )
  }
  return (
    <FormPage
      title={t('Invite someone else')}
      submitLabel={person && isGuest(person) ? t('Next') : t('Invite')}
      claim={claim}
      onEnter={toNextOnEnter}
      startsInField={hasKeyboard()}
      withoutConnection={t('You can only invite somebody with one.')}
      busy={busy}
      problem={problem}
      error={error}
      onSubmit={submit}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      <p className="text-sm wrap-anywhere text-gray-700">
        {t('Who takes part: {people}.', { people: statesInWords(claim) })}
      </p>
      <PeopleField
        label={t('Who else bets with you?')}
        autoFocus={hasKeyboard()}
        placeholder={t('Name, username or email address')}
        known={known.filter(f => !taken.includes(f.key) && (mayAddGuests || !isGuest(f)))}
        chosen={person ? [person] : []}
        isFull={person !== null}
        mayAddGuests={mayAddGuests}
        onChange={people => change({ person: people[0] ?? null })}
      />
      <FieldError at="person" />
      {person && <p className="text-sm wrap-anywhere text-gray-700">{whatFollows(person)}</p>}
      {person && isGuest(person) && hasUnsent && (
        <ErrorText>
          {t('Your last numbers are not sent yet. After that, you can add a guest.')}
        </ErrorText>
      )}
    </FormPage>
  )
}

function whatFollows(person: Friend): string {
  const { name } = person
  if (isGuest(person)) {
    return t('Next, you enter what {names} say. You get a link too, so that they can join later.', {
      names: name,
    })
  }
  if (person.invite) {
    return [
      person.email
        ? t(
            'We send a link to {name}. The mail says who you are, but not what the wager is about.',
            { name: person.email }
          )
        : t('You get a link for {name}. They log in with it, and enter their number themselves.', {
            name,
          }),
      takesOver(name),
    ].join(' ')
  }
  return t('{name} sees the invitation in the app.', { name })
}

type WithKey = ReturnType<typeof useTryKey>

async function invite(claim: Claim, person: Friend, withKey: WithKey): Promise<Claim> {
  const body = invitationOf(person)
  const problem = problemOfInvitation(body)
  if (problem) throw invalid(problem.message, problem.field)
  const { id, version } = claim
  return withKey(body, key =>
    asUser(
      call('post', '/claims/{id}/invitations', { path: { id }, body: { ...body, version, key } })
    )
  )
}

/** The own answer stays as it is, with one more guest. */
async function addGuest(
  claim: Claim,
  { name }: Friend,
  { numbers, maxBet }: GuestBet,
  withKey: WithKey,
  /** Whose place they take */
  invitation?: number
): Promise<Claim> {
  const newGuests = [{ ...newGuest(1), name, numbers, maxBet }]
  const answer = toAnswer(claim, { ...answerOf(claim), newGuests })
  const problem = problemOf({ kind: 'answer', claim, body: answer })
  if (problem) throw invalid(problem.message, problem.field)
  const guests = answer.guests.map(({ name, ...bet }) =>
    name === undefined ? bet : invitation ? { ...bet, invitation } : { ...bet, name }
  )
  const body = { ...answer, guests }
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
