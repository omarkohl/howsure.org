import { useId, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { formatTime, type Claim } from './claims'
import { canShare } from './sharing'
import { Button } from './ui'

type SharedGroup = Claim['logGroups'][number]

/** The groups that see the log of the user, for the page of the claim */
export default function SharedWith({
  claim,
  isCopy,
  onShare,
  onStop,
}: {
  claim: Claim
  isCopy: boolean
  onShare: () => void
  onStop: (group: SharedGroup) => void
}) {
  const titleId = useId()
  const [asked, setAsked] = useState<SharedGroup | null>(null)
  // Its text stays while it fades out
  const [last, setLast] = useState(asked)
  if (asked && asked !== last) setLast(asked)
  if (claim.logMovedTo !== null) return null // that is up to the copy
  const { logGroups, may } = claim
  const mayReturn = may.shareLogAnywhere || claim.groups.some(g => g.id === last?.id && g.member)
  return (
    <section aria-labelledby={titleId} className="space-y-3 text-sm text-gray-900">
      <h2 id={titleId} className="font-semibold">
        Shared with
      </h2>
      {logGroups.length === 0 ? (
        <p>No group sees this.</p>
      ) : (
        <ul aria-labelledby={titleId} className="space-y-1">
          {logGroups.map(group => (
            <li key={group.id} className="flex flex-wrap items-center gap-x-4">
              <span className="min-w-0 wrap-anywhere">
                <Link to="groups" suffix={`/${group.id}`}>
                  {group.name}
                </Link>{' '}
                <span className="text-gray-600">since {formatTime(group.sharedAt)}</span>
              </span>
              {!isCopy && (
                <Button
                  look="quiet"
                  name={`Stop sharing with ${group.name}`}
                  onClick={() => setAsked(group)}
                >
                  Stop sharing
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canShare(claim) ? (
        <Button onClick={onShare}>Share with a group</Button>
      ) : (
        may.shareLog && (
          <p className="text-gray-700">
            Others take part in this wager, so you cannot show it to{' '}
            {logGroups.length > 0 ? 'another' : 'a'} group.
            {may.copy && ' To share your own numbers, make your own copy, and share that.'}
          </p>
        )
      )}
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && onStop(asked)}
        title={`Stop sharing with ${last?.name}?`}
        message={`The group does not see your numbers and notes any more, but what somebody has opened can stay on their device until they use this app there again with a connection. The group sees that you have withdrawn a prediction, and when, but not which one.${mayReturn ? '' : ` Others take part in this wager, so you cannot share it with ${last?.name} again.`}`}
        confirmLabel="Stop sharing"
      />
    </section>
  )
}
