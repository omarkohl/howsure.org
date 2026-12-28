import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useEffect, useState } from 'react'
import { redirect } from '../navigation'
import { hasAccount, nameOf, useAccount } from './account'
import { ApiError, call, type ResultOf } from './api'
import { fullName } from './claims'
import { focusOnMount } from './focusOnMount'
import { groupPath, whatFor, type Arrival } from './groups'
import LoadFailed from './LoadFailed'
import LogInFirst from './LogInFirst'
import { CARD } from './looks'
import { OfflineNote } from './notes'
import { ownerOfAddress } from './returnAddress'
import { asUser } from './session'
import { MembersOnly } from './shell'
import { Button, ErrorText, Page } from '../ui'
import { useArrival } from './useArrival'
import { useIsOpen } from './useIsOpen'
import { isOver, useLookup } from './useLookup'
import { usePrivateAddress } from './usePrivateAddress'
import { useRequest } from './useRequest'

type Offer = ResultOf<'/groups/lookup', 'post'>

const lookUp = (token: string) => call('post', '/groups/lookup', { body: { token } })

/** The link of a group. Before the login it only says that it works. */
export default function GroupJoinPage({ onLoaded }: { onLoaded: () => void }) {
  const [token] = useState(() => window.location.hash.slice(1))
  const account = useAccount()
  // After a logout, the page still belongs to whoever has left it open
  if (hasAccount(account) || ownerOfAddress() !== null) {
    return (
      <MembersOnly title={t('Invitation')}>
        <ForMember token={token} onLoaded={onLoaded} />
      </MembersOnly>
    )
  }
  return <ForVisitor token={token} isNew={account.kind === 'new'} onLoaded={onLoaded} />
}

function Failed({ failure, onRetry }: { failure: ApiError; onRetry: () => void }) {
  if (!isOver(failure)) {
    return (
      <LoadFailed
        title={t('This invitation could not be loaded')}
        failure={failure}
        onRetry={onRetry}
      />
    )
  }
  return (
    <Page title={t('This link does not work any more')} headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            'The link of a group works for 7 days. This one is too old, or an admin has ended it, or a part of it is missing.'
          )}
        </p>
        <p>{t('Ask an admin of the group for a new one if you want to join.')}</p>
      </div>
    </Page>
  )
}

function ForVisitor({
  token,
  isNew,
  onLoaded,
}: {
  token: string
  isNew: boolean
  onLoaded: () => void
}) {
  const { offer, failure, look } = useLookup(() => lookUp(token))
  useArrival(offer !== null || failure !== null, onLoaded)
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer) return <Page title={t('Loading…')}>{null}</Page>
  return (
    <Page title={t('You are invited to a group')}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            'On this site, people write down how likely they think something is, and bet on it with their friends.'
          )}
        </p>
        <LogInFirst isNew={isNew}>
          {t('You see which group it is, and who is in it, after you have logged in.')}
        </LogInFirst>
      </div>
    </Page>
  )
}

function ForMember({ token, onLoaded }: { token: string; onLoaded: () => void }) {
  const { isForeign } = usePrivateAddress('invitation')
  if (isForeign) return null
  return <Invitation token={token} onLoaded={onLoaded} />
}

const openGroup = (id: string, arrived: Arrival['arrived']) =>
  redirect(groupPath(id), { arrived } satisfies Arrival)

function Invitation({ token, onLoaded }: { token: string; onLoaded: () => void }) {
  const { offer, failure, look, end } = useLookup(() => asUser(lookUp(token)))
  const joined = offer?.joined ?? null
  useEffect(() => {
    if (joined) openGroup(joined, 'earlier')
  }, [joined])
  useArrival((offer !== null && !joined) || failure !== null, onLoaded)
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer?.group || joined) return <Page title={t('Loading…')}>{null}</Page>
  return <JoinForm token={token} group={offer.group} onOver={end} />
}

function JoinForm({
  token,
  group,
  onOver,
}: {
  token: string
  group: NonNullable<Offer['group']>
  onOver: (why: ApiError) => void
}) {
  const account = useAccount()
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const join = () =>
    run(async () => {
      try {
        const { id } = await asUser(call('post', '/groups/join', { body: { token } }))
        if (isOpen()) openGroup(id, 'joined')
      } catch (error) {
        if (!(error instanceof ApiError && isOver(error))) throw error
        onOver(error)
      }
    })
  return (
    <Page title={t('You are invited to the group “{name}”', { name: group.name })}>
      <OfflineNote>{t('You can only join with one.')}</OfflineNote>
      <div className="mt-4 space-y-4 text-gray-700">
        <div>
          <h2 id="members" className="font-semibold text-gray-900">
            {t('Who is in it')}
          </h2>
          <ul
            aria-label={t('Members')}
            className={`${CARD} mt-2 space-y-1 wrap-anywhere text-gray-900`}
          >
            {group.members.map((member, i) => (
              <li key={i}>{fullName(member)}</li>
            ))}
          </ul>
        </div>
        <p>{whatFor()}</p>
        {hasAccount(account) && (
          <p className="wrap-anywhere">
            <Trans
              text="Everybody in the group, now and later, can see your name and username: {name}. You can leave at any time."
              name={
                <strong>{fullName({ name: nameOf(account), username: account.username })}</strong>
              }
            />
          </p>
        )}
        {error && <ErrorText>{error}</ErrorText>}
        <Button look="primary" onClick={() => void join()}>
          {busy ? t('Joining…') : t('Join the group')}
        </Button>
        <p className="text-sm">{t('If you do not want to join, there is nothing to do.')}</p>
      </div>
    </Page>
  )
}
