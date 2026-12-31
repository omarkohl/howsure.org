import { useState } from 'react'
import { t } from '../i18n'
import Link from '../Link'
import { Page } from '../ui'
import Split from '../ui/Split'
import { ApiError, call } from './api'
import ClaimFacts from './ClaimFacts'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import type { Part } from './claimViews'
import { formatDay, isWager, kindInWords, resultInWords } from './claims'
import { focusOnMount } from './focusOnMount'
import Folds from './Folds'
import KindBadge from './KindBadge'
import LoadFailed from './LoadFailed'
import { toClaim, type PublicClaim } from './publicClaim'
import { useArrival } from './useArrival'
import { useLookup } from './useLookup'
import { usePageTitle } from './usePageTitle'
import { useWhenVisible } from './useWhenVisible'
import WagerTable from './WagerTable'

/** How often an open page looks for something new, in ms */
const LOOK_AGAIN = 60_000

/** A prediction or wager for whoever has the link. It needs no account and is the same with one. */
export default function PublicPage({ onLoaded }: { onLoaded: () => void }) {
  const [token] = useState(() => window.location.hash.slice(1))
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
  // Not in the hash, which holds the token
  const [view, setView] = useState<Part>('now')
  const claim = toClaim(seen)
  return (
    <Split table={<WagerTable claim={claim} />}>
      <h1
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none lg:text-3xl"
      >
        {claim.text}
      </h1>
      <p className="mt-1 text-xs text-gray-600">
        <KindBadge isWager={isWager(claim)}>
          {kindInWords(claim)}
          {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
        </KindBadge>{' '}
        {t('Anybody with the link sees it')}
        {!claim.result &&
          claim.expectedOn &&
          ` · ${t('Known by {day}', { day: formatDay(claim.expectedOn) })}`}
      </p>
      <p className="mt-2 text-sm text-gray-700">
        {t('You can only read this. The page always shows the present state.')}{' '}
        <Link to="landing">{t('What is HowSure?')}</Link>
      </p>
      <Folds
        view={view}
        onShow={setView}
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
