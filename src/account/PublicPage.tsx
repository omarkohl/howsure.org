import { useState } from 'react'
import { t } from '../i18n'
import { publicTokenFromPath } from '../routes'
import { Page } from '../ui'
import Split from '../ui/Split'
import { ApiError, call } from './api'
import ClaimFacts from './ClaimFacts'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import { PARTS } from './claimViews'
import { formatDay } from './claims'
import { focusOnMount } from './focusOnMount'
import Folds from './Folds'
import KindLine from './KindLine'
import LoadFailed from './LoadFailed'
import { toClaim, type PublicClaim } from './publicClaim'
import { useArrival } from './useArrival'
import { useLookup } from './useLookup'
import { useView } from './useView'
import { usePageTitle } from './usePageTitle'
import { useWhenVisible } from './useWhenVisible'
import WagerTable from './WagerTable'
import WhatIsHowSure from './WhatIsHowSure'

/** How often an open page looks for something new, in ms */
const LOOK_AGAIN = 60_000

/** A prediction or wager for whoever has the link. It needs no account and is the same with one. */
export default function PublicPage({ onLoaded }: { onLoaded: () => void }) {
  const [token] = useState(
    () =>
      publicTokenFromPath(window.location.pathname, import.meta.env.BASE_URL) ??
      window.location.hash.slice(1) // the first links
  )
  const { offer, failure, look } = useLookup(
    () => call('post', '/links/lookup', { body: { token } }),
    isPublicLinkOver
  )
  usePageTitle(offer?.text)
  useWhenVisible(() => void look(), LOOK_AGAIN)
  useArrival(offer !== null || failure !== null, onLoaded)
  if (offer) return <Seen claim={offer} />
  if (!failure) return <Page title={t('Loading…')}>{null}</Page>
  if (!isPublicLinkOver(failure)) {
    return (
      <LoadFailed
        title={t('This page could not be loaded')}
        failure={failure}
        onRetry={() => void look()}
      />
    )
  }
  return (
    <Page title={t('This link does not work any more')} headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        {t(
          'Somebody who takes part has replaced or ended it, or somebody new takes part. Ask whoever sent it to you for a new one.'
        )}
      </p>
    </Page>
  )
}

const isPublicLinkOver = ({ code }: ApiError) => code === 'public_link_over'

function Seen({ claim: seen }: { claim: PublicClaim }) {
  const { view, show } = useView(PARTS)
  const claim = toClaim(seen)
  return (
    <Split table={<WagerTable claim={claim} />}>
      <h1
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none lg:text-3xl"
      >
        {claim.text}
      </h1>
      <KindLine claim={claim}>
        {t('Anybody with the link sees it')}
        {!claim.result &&
          claim.expectedOn &&
          ` · ${t('Known by {day}', { day: formatDay(claim.expectedOn) })}`}
      </KindLine>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-700">
        <p>{t('You can only read this. The page always shows the present state.')}</p>
        <WhatIsHowSure />
      </div>
      <Folds
        view={view}
        onShow={show}
        content={{
          now: (
            <ClaimNow claim={claim}>
              {seen.waiting && (
                <p className="text-sm text-gray-900">
                  {t(
                    'It waits for answers. The people and their numbers are here once it has started.'
                  )}
                </p>
              )}
              {seen.proposed && (
                <p className="text-sm text-gray-900">
                  {claim.result
                    ? t('Another result is proposed. It counts when all have agreed.')
                    : t('A result is proposed. It counts when all have agreed.')}
                </p>
              )}
            </ClaimNow>
          ),
          log: <ClaimLog claim={claim} />,
          details: <ClaimFacts claim={claim} />,
        }}
      />
    </Split>
  )
}
