import { useState } from 'react'
import { t } from '../i18n'
import { FormPage } from './ClaimForms'
import { hasOthers, isWager, type Claim } from './claims'
import { namesOfOthers } from './sharing'
import { proposeLink } from './proposals'
import { orPresentState } from './roundActions'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import WhatThePublicSees from './WhatThePublicSees'

/** Says what a public link shows before there is one, or changes whether it shows the notes. */
export default function PublicLinkForm({
  claim,
  onSend,
  onDone,
  onReload,
  onCancel,
}: {
  claim: Claim
  /** With the click: a browser copies nothing later */
  onSend: (answer: Promise<Claim>) => void
  onDone: (claim: Claim, isOpen: boolean) => void
  /** The claim as it is now, if it has changed */
  onReload: (claim: Claim) => void
  onCancel: () => void
}) {
  const [notes, setNotes] = useState(claim.link?.notes ?? false)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()
  const asks = hasOthers(claim)
  const make = () =>
    run(async () => {
      const sent = withKey([claim.version, notes], key => proposeLink(claim, { notes }, key))
      onSend(sent)
      onDone(await orPresentState(claim, sent, onReload), isOpen())
    })
  return (
    <FormPage
      title={claim.link ? t('Change the public link') : t('Make a public link')}
      submitLabel={asks ? t('Propose') : claim.link ? t('Save') : t('Make the link')}
      claim={claim}
      withoutConnection={t('You can only make a link with one.')}
      busy={busy}
      error={error}
      onSubmit={() => void make()}
      onCancel={onCancel}
    >
      <p className="text-sm text-gray-900">
        {t(
          'Whoever has the link can read this without an account. It is in no list, and nobody can guess it.'
        )}
      </p>
      {asks && (
        <p className="text-sm wrap-anywhere text-gray-900">
          {t(
            '{names} have to say yes within 7 days. Silence is no yes. After that, each of you can end the link at any time.',
            { names: namesOfOthers(claim) }
          )}
        </p>
      )}
      {!asks && isWager(claim) && (
        <p className="text-sm text-gray-900">
          {t('Guests cannot agree here: ask them whether they mind.')}
        </p>
      )}
      <div className="space-y-2">
        <h2 className="font-semibold text-gray-900">{t('What can be read')}</h2>
        <WhatThePublicSees isWager={isWager(claim)} notes={asks ? false : undefined} />
      </div>
      {!asks && (
        <label className="flex min-h-11 items-center gap-3 text-gray-900">
          <input
            type="checkbox"
            checked={notes}
            onChange={event => setNotes(event.target.checked)}
            className="size-5 shrink-0"
          />
          {t('Show the notes too')}
        </label>
      )}
    </FormPage>
  )
}
