import { GlobeAltIcon, UserGroupIcon } from '@heroicons/react/16/solid'
import { translated, type Text } from '../i18n'
import { hasOthers, type Claim, type ClaimSummary } from './claims'
import { audienceOf, whoSeesClaim } from './sharing'

export type Audience = ClaimSummary['seenBy']

const LOOKS: Record<
  NonNullable<Audience>,
  { Icon: typeof GlobeAltIcon; name: Text; color: string }
> = {
  public: { Icon: GlobeAltIcon, name: 'Anybody with the link sees it', color: 'text-amber-800' },
  groups: { Icon: UserGroupIcon, name: 'Groups see it', color: 'text-gray-600' },
}

/** In a list: that more people than those in it can read a claim. Nothing for one that is private. */
export function SeenByIcon({ by }: { by: Audience }) {
  if (!by) return null
  const name = translated(LOOKS[by].name)
  return (
    <span title={name} className="inline-flex shrink-0 align-middle">
      <Picture by={by} />
      <span className="sr-only">{name}</span>
    </span>
  )
}

/** On the page of a claim, and beside the table: the same picture with the words */
export function WhoSeesIt({ claim }: { claim: Claim }) {
  const by = audienceOf(claim)
  return (
    <span className="inline-flex min-w-0 items-center gap-1">
      {by && <Picture by={by} />}
      <span className="min-w-0 wrap-anywhere">
        {whoSeesClaim(claim, hasOthers(claim) || claim.waiting !== null)}
      </span>
    </span>
  )
}

function Picture({ by }: { by: NonNullable<Audience> }) {
  const { Icon, color } = LOOKS[by]
  return <Icon aria-hidden="true" className={`size-4 shrink-0 ${color}`} />
}
