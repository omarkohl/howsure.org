import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { t } from '../i18n'
import Link from '../Link'
import { Button, ErrorText, Page } from '../ui'
import { hasAccount, useAccount } from './account'
import { ApiError, call, type ResultOf } from './api'
import { fullName } from './claims'
import { focusOnMount } from './focusOnMount'
import GuestWagers from './GuestWagers'
import LoadFailed from './LoadFailed'
import LogInFirst from './LogInFirst'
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
  const [hasDeclined, setHasDeclined] = useState(false)
  useArrival(offer !== null || failure !== null, onLoaded)
  if (hasDeclined) return <Declined inviter={offer ? fullName(offer.inviter) : ''} />
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer?.guest) return <Page title={t('Loading…')}>{null}</Page>
  if (isDone || offer.accepted) return <Done inviter={fullName(offer.inviter)} />
  return (
    <AcceptForm
      token={token}
      inviter={offer.inviter}
      guest={offer.guest}
      onDone={() => setIsDone(true)}
      onDeclined={() => setHasDeclined(true)}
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

function Declined({ inviter }: { inviter: string }) {
  return (
    <Page title={t('You have taken over nothing')} headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          {t(
            'The link does not work any more, and {name} knows that it went to the wrong person. If you have bet with them under another name, ask them for the link of that guest.',
            { name: inviter }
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
  onDeclined,
  onOver,
}: {
  token: string
  inviter: Offer['inviter']
  guest: NonNullable<Offer['guest']>
  onDone: () => void
  onDeclined: () => void
  onOver: (why: ApiError) => void
}) {
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const name = fullName(inviter)
  const [isAsked, setIsAsked] = useState(false)
  const answer = (path: '/guests/accept' | '/guests/decline', then: () => void) =>
    run(async () => {
      try {
        await asUser(call('post', path, { body: { token } }))
        if (isOpen()) then()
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
          <GuestWagers wagers={guest.wagers} />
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
            <div className="flex flex-wrap gap-3">
              <Button look="primary" onClick={() => void answer('/guests/accept', onDone)}>
                {busy ? t('One moment…') : t('Yes, these are mine')}
              </Button>
              <Button onClick={() => setIsAsked(true)}>{t('These are not mine')}</Button>
            </div>
            <ConfirmDialog
              isOpen={isAsked}
              onClose={() => setIsAsked(false)}
              onConfirm={() => void answer('/guests/decline', onDeclined)}
              title={t('Are these not yours?')}
              message={t(
                'This link stops working, and {name} hears of it. Nothing changes in the wagers.',
                { name }
              )}
              confirmLabel={t('These are not mine')}
            />
          </>
        )}
      </div>
    </Page>
  )
}
