import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { redirect } from '../navigation'
import { hasAccount, nameOf, useAccount } from './account'
import { ApiError, call, type ResultOf } from './api'
import { fullName } from './claims'
import { focusOnMount } from './focusOnMount'
import { groupPath, whatFor, type Arrival } from './groups'
import { needsLogin, whichOf } from './invitationLink'
import LoadFailed from './LoadFailed'
import LogInFirst from './LogInFirst'
import { CARD } from './looks'
import { OfflineNote } from './notes'
import { preload } from './preload'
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

const lookUp = (link: string) => call('post', '/groups/lookup', { body: whichOf(link) })

/**
 * The link of a group. Before the login it only says that it works. The start page leads here too, without the token:
 * see `needsLogin`.
 */
export default function GroupJoinPage({ onLoaded }: { onLoaded: () => void }) {
  const [link] = useState(() => window.location.hash.slice(1))
  const account = useAccount()
  // After a logout, the page still belongs to whoever has left it open
  if (hasAccount(account) || ownerOfAddress() !== null || needsLogin(link)) {
    return (
      <MembersOnly title={t('Invitation')}>
        <ForMember link={link} onLoaded={onLoaded} />
      </MembersOnly>
    )
  }
  return <ForVisitor link={link} isNew={account.kind === 'new'} onLoaded={onLoaded} />
}

function Failed({
  failure,
  link,
  onRetry,
}: {
  failure: ApiError
  link: string
  onRetry: () => void
}) {
  if (!isOver(failure)) {
    return (
      <LoadFailed
        title={t('This invitation could not be loaded')}
        failure={failure}
        onRetry={onRetry}
      />
    )
  }
  if (needsLogin(link)) {
    return (
      <Page title={t('This invitation does not work any more')} headingRef={focusOnMount}>
        <div className="mt-2 space-y-4 text-gray-700">
          <p>
            {t(
              'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the group is gone.'
            )}
          </p>
          <p>{t('Ask an admin of the group for a new one if you want to join.')}</p>
        </div>
      </Page>
    )
  }
  return (
    <Page title={t('This link does not work any more')} headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            'The link of a group works for 7 days, and one that is for you alone works once. This one is too old or was used, or an admin has ended it, or a part of it is missing.'
          )}
        </p>
        <p>{t('Ask an admin of the group for a new one if you want to join.')}</p>
      </div>
    </Page>
  )
}

function ForVisitor({
  link,
  isNew,
  onLoaded,
}: {
  link: string
  isNew: boolean
  onLoaded: () => void
}) {
  const { offer, failure, look } = useLookup(() => lookUp(link))
  const [hasDeclined, setHasDeclined] = useState(false)
  useArrival(offer !== null || failure !== null, onLoaded)
  if (failure) return <Failed failure={failure} link={link} onRetry={() => void look()} />
  if (hasDeclined) return <Declined />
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
        {offer.forOne && (
          <Decline link={link} send={request => request} onDeclined={() => setHasDeclined(true)} />
        )}
      </div>
    </Page>
  )
}

function ForMember({ link, onLoaded }: { link: string; onLoaded: () => void }) {
  const { isForeign } = usePrivateAddress('invitation')
  if (isForeign) return null
  return <Invitation link={link} onLoaded={onLoaded} />
}

const openGroup = (id: string, arrived: Arrival['arrived']) =>
  redirect(groupPath(id), { arrived } satisfies Arrival)

function Invitation({ link, onLoaded }: { link: string; onLoaded: () => void }) {
  const { offer, failure, look, end } = useLookup(() => asUser(lookUp(link)))
  const [hasDeclined, setHasDeclined] = useState(false)
  const joined = offer?.joined ?? null
  useEffect(() => {
    if (joined) openGroup(joined, 'earlier')
  }, [joined])
  useArrival((offer !== null && !joined) || failure !== null, onLoaded)
  if (hasDeclined) return <Declined />
  if (failure) return <Failed failure={failure} link={link} onRetry={() => void look()} />
  if (!offer?.group || joined) return <Page title={t('Loading…')}>{null}</Page>
  return (
    <JoinForm
      link={link}
      group={offer.group}
      isForOne={offer.forOne}
      onOver={end}
      onDeclined={() => setHasDeclined(true)}
    />
  )
}

function JoinForm({
  link,
  group,
  isForOne,
  onOver,
  onDeclined,
}: {
  link: string
  group: NonNullable<Offer['group']>
  /** Then a no counts for something */
  isForOne: boolean
  onOver: (why: ApiError) => void
  onDeclined: () => void
}) {
  const account = useAccount()
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const join = () =>
    run(async () => {
      try {
        const { id } = await asUser(call('post', '/groups/join', { body: whichOf(link) }))
        void preload() // the start page must not show the invitation any more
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
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button look="primary" onClick={() => void join()}>
            {busy ? t('Joining…') : t('Join the group')}
          </Button>
          {isForOne && <Decline link={link} send={asUser} onDeclined={onDeclined} />}
        </div>
        {!isForOne && (
          <p className="text-sm">{t('If you do not want to join, there is nothing to do.')}</p>
        )}
      </div>
    </Page>
  )
}

function Decline({
  link,
  send,
  onDeclined,
}: {
  link: string
  send: (request: Promise<void>) => Promise<void>
  onDeclined: () => void
}) {
  const [isAsked, setIsAsked] = useState(false)
  const { error, run } = useRequest()
  const isOpen = useIsOpen()
  const decline = () =>
    run(async () => {
      await send(call('post', '/groups/decline', { body: whichOf(link) }))
      void preload() // the start page must not show it any more
      if (isOpen()) onDeclined()
    })
  return (
    <>
      <Button look="quiet" onClick={() => setIsAsked(true)}>
        {t('Do not join')}
      </Button>
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={() => void decline()}
        title={t('Do not join?')}
        message={t('The admins of the group see that you have not joined. The invitation ends.')}
        confirmLabel={t('Do not join')}
      />
    </>
  )
}

function Declined() {
  return (
    <Page title={t('You have not joined the group')} headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        <Trans
          text="If you change your mind, ask for a new invitation. {link}"
          link={<Link to="landing">{t('Go to the home page')}</Link>}
        />
      </p>
    </Page>
  )
}
