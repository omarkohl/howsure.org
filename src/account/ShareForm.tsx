import { useState } from 'react'
import Link from '../Link'
import { ApiError, call } from './api'
import { FormPage } from './ClaimForms'
import { isWager, type Claim } from './claims'
import { focusOnMount } from './focusOnMount'
import { inMembers } from './groups'
import { invalid } from './invalid'
import { orPresentState } from './roundActions'
import { asUser } from './session'
import { Button, ErrorText, Page } from './ui'
import { useIsOpen } from './useIsOpen'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

const TITLE = 'Share with a group'

/** Says what a group will see before the user shows it their log. */
export default function ShareForm({
  claim,
  onShared,
  onReload,
  onCancel,
}: {
  claim: Claim
  onShared: (claim: Claim, group: string, isOpen: boolean) => void
  /** The claim as it is now, if it has changed */
  onReload: (claim: Claim) => void
  onCancel: () => void
}) {
  const { data, error: loadError, retry } = useLoad('/groups', undefined)
  const [chosen, setChosen] = useState<{ id: string; name: string } | null>(null)
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()

  // In a wager with others, only those that see the wager
  const possible = (data?.groups ?? []).filter(
    ({ id }) => claim.may.shareLogAnywhere || claim.groups.some(g => g.id === id)
  )
  const groups = possible.filter(({ id }) => !claim.logGroups.some(g => g.id === id))
  // Kept, so that no other list can put another one in its place
  if (!chosen && groups.length === 1) setChosen(groups[0])
  const group = groups.find(g => g.id === chosen?.id)
  const isGone = data && chosen && !group

  if (!data || groups.length === 0) {
    return (
      <Page title={TITLE} headingRef={focusOnMount}>
        <div className="mt-4 space-y-4 text-gray-900">
          {isGone && <Gone {...chosen} />}
          {loadError ? (
            <>
              <ErrorText>{loadError}</ErrorText>
              <Button onClick={retry}>Try again</Button>
            </>
          ) : !data ? (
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

  const share = () =>
    run(async () => {
      if (!group) throw invalid('Choose a group.')
      const path = { id: claim.id, group: group.id }
      const sent = asUser(call('put', '/claims/{id}/shares/{group}', { path })).catch(error => {
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
        retry()
        throw new ApiError('not_found', 'It is not shared: the group or the prediction is gone.')
      })
      onShared(await orPresentState(claim, sent, onReload), group.name, isOpen())
    })
  return (
    <FormPage
      title={TITLE}
      submitLabel="Share"
      claim={claim}
      withoutConnection="You can only share it with one."
      busy={busy}
      error={error}
      onSubmit={() => void share()}
      onCancel={onCancel}
    >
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
        {isGone && <Gone {...chosen} />}
      </fieldset>
      <WhatTheySee claim={claim} />
    </FormPage>
  )
}

const Gone = ({ name }: { name: string }) => (
  <p role="status" className="text-sm wrap-anywhere text-red-700">
    You are not in {name} any more.
  </p>
)

function WhatTheySee({ claim }: { claim: Claim }) {
  const seesWager = claim.groups.length > 0
  return (
    <div className="space-y-2 text-sm text-gray-700">
      <h2 className="font-medium text-gray-900">What the group sees</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          All your numbers and notes for this, with their times: the earlier ones, and those that
          you add later. Also the text, the details, the result and your score.
        </li>
        {isWager(claim) && (
          <li>
            Your numbers and notes of your bets too, once a round has started, or has ended without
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
    </div>
  )
}
