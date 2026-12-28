import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { navigate } from '../navigation'
import { call } from './api'
import { claimPath, hasOthers, type Claim } from './claims'
import { orPresentState } from './roundActions'
import { preload } from './preload'
import { onlyYouSeeIt } from './sharing'
import { asUser } from './session'
import { Button } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useTryKey } from './useTryKey'

/** For the page of the copy, in its history entry */
export interface Copied {
  copied?: boolean
}

/** Where the log of the user is, if it is not here or was not always here */
export function WhereTheLogIs({ claim: { logMovedTo, copyOf } }: { claim: Claim }) {
  if (logMovedTo !== null) {
    return (
      <p className="mt-2 text-sm text-gray-900">
        <Trans
          text="You have made a copy of this. Your private numbers are there, and only the copy counts for your score. The wager stays here. {link}"
          link={
            <Link to="claims" suffix={`/${logMovedTo}`}>
              {t('Open my copy')}
            </Link>
          }
        />
      </p>
    )
  }
  if (copyOf === null) return null
  return (
    <p className="mt-2 text-sm text-gray-900">
      <Trans
        text="This is your own copy of a wager. {link}"
        link={
          <Link to="claims" suffix={`/${copyOf}`}>
            {t('Open the wager')}
          </Link>
        }
      />
    </p>
  )
}

/** Makes a private claim of a wager, to which the log of the user moves, and opens it. */
export function CopyButton({
  claim,
  run,
  onReload,
}: {
  claim: Claim
  run: (action: () => Promise<void>) => Promise<unknown>
  /** The claim as it is now, if it has changed */
  onReload: (claim: Claim) => void
}) {
  const [asked, setAsked] = useState(false)
  const isOpen = useIsOpen()
  const withKey = useTryKey()
  const copy = () =>
    run(async () => {
      const path = { id: claim.id }
      const sent = withKey(claim.id, key =>
        asUser(call('post', '/claims/{id}/copy', { path, body: { key } }))
      )
      const { id } = await orPresentState(claim, sent, onReload)
      void preload()
      const state: Copied = { copied: true }
      if (isOpen()) navigate(claimPath(id), state)
    })
  return (
    <>
      <Button onClick={() => setAsked(true)}>{t('Make my own copy')}</Button>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={() => void copy()}
        isHarmless
        title={t('Make your own copy?')}
        message={[
          t('You get a new prediction with the same text. {who}.', { who: onlyYouSeeIt(claim) }),
          t(
            'You can set its result alone, or bet on it with other people. Your numbers and notes go along, and count for your score only there.'
          ),
          hasOthers(claim)
            ? t('The wager stays here as it is, and the others do not notice anything.')
            : t('The wager stays here as it is.'),
        ].join(' ')}
        confirmLabel={t('Make a copy')}
      />
    </>
  )
}
