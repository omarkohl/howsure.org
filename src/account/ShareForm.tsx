import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useState } from 'react'
import Link from '../Link'
import { ApiError, call } from './api'
import { FormPage } from './ClaimForms'
import { hasOthers, isWager, type Claim } from './claims'
import { focusOnMount } from './focusOnMount'
import GoneGroups from './GoneGroups'
import { inMembers } from './groups'
import { invalid } from './invalid'
import { proposeToShare } from './proposals'
import { orPresentState } from './roundActions'
import { asUser } from './session'
import { whoHasToAgree } from './sharing'
import { Button, ErrorText, Page } from '../ui'
import { useIsOpen } from './useIsOpen'
import { useOwnGroups, type Chosen } from './useOwnGroups'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import WhatTheGroupSees from './WhatTheGroupSees'

/** What a group will see: all numbers of the user, or the wager, to which all others have to agree */
export type Part = 'log' | 'wager'

/** Says what a group will see before the user shows it to them. */
export default function ShareForm({
  claim,
  part,
  onShared,
  onReload,
  onCancel,
}: {
  claim: Claim
  part: Part
  onShared: (claim: Claim, group: string, isOpen: boolean) => void
  /** The claim as it is now, if it has changed */
  onReload: (claim: Claim) => void
  onCancel: () => void
}) {
  const [chosen, setChosen] = useState<Chosen | null>(null)
  const { groups: own, error: loadError, retry, gone } = useOwnGroups(chosen ? [chosen] : [])
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()

  const isOfWager = part === 'wager'
  const asks = isOfWager && hasOthers(claim)
  // In a wager with others, only those that see the wager
  const possible = (own ?? []).filter(
    ({ id }) => isOfWager || claim.may.shareLogAnywhere || claim.groups.some(g => g.id === id)
  )
  const seeIt = isOfWager ? claim.groups : claim.logGroups
  const groups = possible.filter(({ id }) => !seeIt.some(g => g.id === id))
  // Kept, so that no other list can put another one in its place
  if (!chosen && groups.length === 1) setChosen(groups[0])
  const group = groups.find(g => g.id === chosen?.id)
  const title = isOfWager
    ? t('Show the wager to a group')
    : isWager(claim)
      ? t('Share my numbers with a group')
      : t('Share with a group')

  if (groups.length === 0) {
    return (
      <Page title={title} headingRef={focusOnMount}>
        <div className="mt-4 space-y-4 text-gray-900">
          <GoneGroups groups={gone} />
          {loadError ? (
            <>
              <ErrorText>{loadError}</ErrorText>
              <Button onClick={retry}>{t('Try again')}</Button>
            </>
          ) : !own ? (
            <p>{t('Loading…')}</p>
          ) : possible.length > 0 ? (
            <p>{t('All your groups see it already.')}</p>
          ) : (
            <p>
              <Trans
                text="You are in no group yet. Make one, also if you want to share with one person only: {link}"
                link={<Link to="groups">{t('My groups')}</Link>}
              />
            </p>
          )}
          <Button look="quiet" onClick={onCancel}>
            {t('Back')}
          </Button>
        </div>
      </Page>
    )
  }

  const request = (group: string) =>
    isOfWager
      ? withKey([claim.version, group], key =>
          proposeToShare(claim, { group, withdraw: false }, key)
        )
      : asUser(call('put', '/claims/{id}/shares/{group}', { path: { id: claim.id, group } }))
  const share = () =>
    run(async () => {
      if (!group) throw invalid(t('Choose a group.'))
      const sent = request(group.id).catch(error => {
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
        retry()

        throw new ApiError(
          'not_found',
          isWager(claim)
            ? t('It is not shared: the group or the wager is gone.')
            : t('It is not shared: the group or the prediction is gone.')
        )
      })
      onShared(await orPresentState(claim, sent, onReload), group.name, isOpen())
    })
  return (
    <FormPage
      title={title}
      submitLabel={asks ? t('Propose') : t('Share')}
      claim={claim}
      withoutConnection={
        asks ? t('You can only propose something with one.') : t('You can only share it with one.')
      }
      busy={busy}
      error={error}
      onSubmit={() => void share()}
      onCancel={onCancel}
    >
      {asks && <p className="text-sm wrap-anywhere text-gray-700">{whoHasToAgree(claim)}</p>}
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold text-gray-900">{t('Which group?')}</legend>
        {groups.map(({ id, name, members }) => (
          <label
            key={id}
            className="flex min-h-14 items-center gap-3 rounded-2xl border border-gray-300 px-4 text-gray-900 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:ring-2 has-focus-visible:ring-blue-500"
          >
            <input
              type="radio"
              name="group"
              aria-label={`${name}, ${inMembers(members)}`}
              checked={id === group?.id}
              onChange={() => setChosen({ id, name })}
              className="size-5 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">
              <span className="font-semibold">{name}</span>{' '}
              <span className="text-sm text-gray-700">{inMembers(members)}</span>
            </span>
          </label>
        ))}
        <GoneGroups groups={gone} />
      </fieldset>
      <div className="text-sm text-gray-700">
        <p>
          {isOfWager
            ? t(
                'All in the group see the numbers, notes and amounts of everybody, but only after the start.'
              )
            : t(
                'All in the group see your numbers and notes for this, also those that you add later.'
              )}
        </p>
        <details>
          <summary className="min-h-11 py-2 font-medium text-blue-700">
            {t('What exactly does the group see?')}
          </summary>
          {isOfWager ? <WhatTheGroupSees /> : <OfTheLog claim={claim} />}
        </details>
      </div>
    </FormPage>
  )
}

function OfTheLog({ claim }: { claim: Claim }) {
  const seesWager = claim.groups.length > 0
  return (
    <ul className="list-disc space-y-1 pl-5">
      <li>
        {t(
          'All your numbers and notes for this, with their times: the earlier ones, and those that you add later. Also the text, the details, the result and your score.'
        )}
      </li>
      {isWager(claim) && (
        <li>
          {' '}
          {t(
            'Your numbers and notes of your wagers too, once the wager has started, or has ended without a start.'
          )}{' '}
          {!seesWager && t('But nothing else of the wager, and not that there is one.')}
        </li>
      )}
      <li>{t('Everybody in the group can read it, also people who join later.')}</li>
      <li>
        {t(
          'If you delete a number later, they see that there was one, and when. If you stop sharing, they see that you have withdrawn a prediction, but not which one. What somebody has opened can stay on their device until they use this app there again with a connection.'
        )}
      </li>
    </ul>
  )
}
