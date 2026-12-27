import { useState } from 'react'
import { plural, t } from '../i18n'
import Link from '../Link'
import { Button, ErrorText, Page } from '../ui'
import { hasAccount, useAccount } from './account'
import { ApiError, call, type ResultOf } from './api'
import { fullName } from './claims'
import { focusOnMount } from './focusOnMount'
import LoadFailed from './LoadFailed'
import LogInFirst from './LogInFirst'
import { CARD } from './looks'
import { OfflineNote } from './notes'
import { ownerOfAddress } from './returnAddress'
import { asUser } from './session'
import { MembersOnly } from './shell'
import { useArrival } from './useArrival'
import { useIsOpen } from './useIsOpen'
import { isOver, useLookup } from './useLookup'
import { usePrivateAddress } from './usePrivateAddress'
import { useRequest } from './useRequest'

type Offer = ResultOf<'/guests/lookup', 'post'>

const lookUp = (token: string) => call('post', '/guests/lookup', { body: { token } })

/** The link for a guest who gets an account. Before the login it only says who has sent it. */
export default function GuestPage({ onLoaded }: { onLoaded: () => void }) {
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
      <p className="mt-2 text-gray-700">
        {t('It works once, for 7 days. Ask your friend for a new one.')}
      </p>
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
    <Page title={t('Your wagers with {name}', { name: fullName(offer.inviter) })}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            'You have bet as a guest. With an account, these wagers are yours: you see them at any time, and how good your numbers were.'
          )}
        </p>
        <LogInFirst isNew={isNew}>{t('You see the wagers after you have logged in.')}</LogInFirst>
      </div>
    </Page>
  )
}

function ForMember({ token, onLoaded }: { token: string; onLoaded: () => void }) {
  const { isForeign } = usePrivateAddress('invitation')
  if (isForeign) return null
  return <Invitation token={token} onLoaded={onLoaded} />
}

function Invitation({ token, onLoaded }: { token: string; onLoaded: () => void }) {
  const { offer, failure, look, end } = useLookup(() => asUser(lookUp(token)))
  const [isDone, setIsDone] = useState(false)
  useArrival(offer !== null || failure !== null, onLoaded)
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer?.guest) return <Page title={t('Loading…')}>{null}</Page>
  if (isDone || offer.accepted) return <Done inviter={fullName(offer.inviter)} />
  return (
    <AcceptForm
      token={token}
      inviter={offer.inviter}
      guest={offer.guest}
      onDone={() => setIsDone(true)}
      onOver={end}
    />
  )
}

function Done({ inviter }: { inviter: string }) {
  return (
    <Page title={t('These wagers are yours now')} headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            '{name} sees your account in place of the guest. The results count in your statistics.',
            {
              name: inviter,
            }
          )}
        </p>
        <p>
          <Link to="landing">{t('Go to the table')}</Link>
        </p>
      </div>
    </Page>
  )
}

function AcceptForm({
  token,
  inviter,
  guest,
  onDone,
  onOver,
}: {
  token: string
  inviter: Offer['inviter']
  guest: NonNullable<Offer['guest']>
  onDone: () => void
  onOver: (why: ApiError) => void
}) {
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const name = fullName(inviter)
  const accept = () =>
    run(async () => {
      try {
        await asUser(call('post', '/guests/accept', { body: { token } }))
        if (isOpen()) onDone()
      } catch (error) {
        if (!(error instanceof ApiError && isOver(error))) throw error
        onOver(error)
      }
    })
  const count = guest.wagers.length
  return (
    <Page title={t('Are you {name}?', { name: guest.name })}>
      <OfflineNote>{t('You can only accept with one.')}</OfflineNote>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>{t('{name} has bet with you under this name, without an account.', { name })}</p>
        {count > 0 ? (
          <div className={CARD}>
            <h2 id="wagers" className="font-semibold text-gray-900">
              {plural(count, '1 wager', '{n} wagers')}
            </h2>
            <ul
              aria-labelledby="wagers"
              className="mt-2 max-h-80 list-disc space-y-1 overflow-y-auto pl-5 wrap-anywhere text-gray-900"
            >
              {guest.wagers.map((text, i) => (
                <li key={i}>{text}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p>{t('You take part in all of these wagers already.')}</p>
        )}
        {count > 0 && (
          <>
            <p>
              {t(
                'Your numbers, results and payments in them become part of your account. The people in these wagers see your name. This cannot be undone.'
              )}
            </p>
            {error && <ErrorText>{error}</ErrorText>}
            <Button look="primary" onClick={() => void accept()}>
              {busy ? t('One moment…') : t('Yes, these are mine')}
            </Button>
            <p className="text-sm">{t('If this is not you, there is nothing to do.')}</p>
          </>
        )}
      </div>
    </Page>
  )
}
