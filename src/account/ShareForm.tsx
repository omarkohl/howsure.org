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
    ? 'Show the wager to a group'
    : isWager(claim)
      ? 'Share my numbers with a group'
      : 'Share with a group'

  if (groups.length === 0) {
    return (
      <Page title={title} headingRef={focusOnMount}>
        <div className="mt-4 space-y-4 text-gray-900">
          <GoneGroups groups={gone} />
          {loadError ? (
            <>
              <ErrorText>{loadError}</ErrorText>
              <Button onClick={retry}>Try again</Button>
            </>
          ) : !own ? (
            <p>Loading…</p>
          ) : possible.length > 0 ? (
            <p>All your groups see it already.</p>
          ) : (
            <p>
              You are in no group yet. Make one, also if you want to share with one person only:{' '}
              <Link to="groups">My groups</Link>
            </p>
          )}
          <Button look="quiet" onClick={onCancel}>
            Back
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
      if (!group) throw invalid('Choose a group.')
      const sent = request(group.id).catch(error => {
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
        retry()
        const what = isWager(claim) ? 'wager' : 'prediction'
        throw new ApiError('not_found', `It is not shared: the group or the ${what} is gone.`)
      })
      onShared(await orPresentState(claim, sent, onReload), group.name, isOpen())
    })
  return (
    <FormPage
      title={title}
      submitLabel={asks ? 'Propose' : 'Share'}
      claim={claim}
      withoutConnection={`You can only ${asks ? 'propose something' : 'share it'} with one.`}
      busy={busy}
      error={error}
      onSubmit={() => void share()}
      onCancel={onCancel}
    >
      {asks && <p className="text-sm wrap-anywhere text-gray-700">{whoHasToAgree(claim)}</p>}
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium text-gray-900">Which group?</legend>
        {groups.map(({ id, name, members }) => (
          <label key={id} className="flex min-h-11 items-center gap-3 text-gray-900">
            <input
              type="radio"
              name="group"
              checked={id === group?.id}
              onChange={() => setChosen({ id, name })}
              className="h-5 w-5 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">
              {name}, {inMembers(members)}
            </span>
          </label>
        ))}
        <GoneGroups groups={gone} />
      </fieldset>
      <div className="space-y-2 text-sm text-gray-700">
        <h2 className="font-medium text-gray-900">What the group sees</h2>
        {isOfWager ? <WhatTheGroupSees /> : <OfTheLog claim={claim} />}
      </div>
    </FormPage>
  )
}

function OfTheLog({ claim }: { claim: Claim }) {
  const seesWager = claim.groups.length > 0
  return (
    <ul className="list-disc space-y-1 pl-5">
      <li>
        All your numbers and notes for this, with their times: the earlier ones, and those that you
        add later. Also the text, the details, the result and your score.
      </li>
      {isWager(claim) && (
        <li>
          Your numbers and notes of your bets too, once the wager has started, or has ended without
          a start.
          {!seesWager && ' But nothing else of the wager, and not that there is one.'}
        </li>
      )}
      <li>Everybody in the group can read it, also people who join later.</li>
      <li>
        If you delete a number later, they see that there was one, and when. If you stop sharing,
        they see that you have withdrawn a prediction, but not which one. What somebody has opened
        can stay on their device until they use this app there again with a connection.
      </li>
    </ul>
  )
}
