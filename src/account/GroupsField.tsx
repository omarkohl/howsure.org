import GoneGroups from './GoneGroups'
import { inMembers } from './groups'
import type { Chosen, useOwnGroups } from './useOwnGroups'
import WhatTheGroupSees from './WhatTheGroupSees'

/** Which groups see a new wager. Nothing appears for somebody without a group. */
export default function GroupsField({
  own: { groups, kept, gone, error },
  invites,
  onChange,
}: {
  own: ReturnType<typeof useOwnGroups>
  invites: boolean
  onChange: (groups: Chosen[]) => void
}) {
  // Without the list, at least what was chosen before
  const options = groups ?? kept.map(group => ({ ...group, members: null }))
  if (options.length + gone.length === 0) {
    return (
      error && (
        <p className="text-sm text-gray-700">
          Your groups could not be loaded, so none of them will see this wager.
        </p>
      )
    )
  }
  return (
    <div className="space-y-3">
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium text-gray-900">
          Which groups see this wager? (optional)
        </legend>
        {options.map(({ id, name, members }) => (
          <label key={id} className="flex min-h-11 items-center gap-3 text-gray-900">
            <input
              type="checkbox"
              checked={kept.some(g => g.id === id)}
              onChange={({ target }) =>
                onChange(target.checked ? [...kept, { id, name }] : kept.filter(g => g.id !== id))
              }
              className="h-5 w-5 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">
              {name}
              {members !== null && `, ${inMembers(members)}`}
            </span>
          </label>
        ))}
        <GoneGroups groups={gone} />
      </fieldset>
      {kept.length > 0 && (
        <>
          <p className="text-sm text-gray-700">They see:</p>
          <WhatTheGroupSees isSeveral={kept.length > 1} />
          {invites && (
            <p className="text-sm text-gray-700">
              Whoever you invite sees that before they take part. From then on, all have to agree to
              change it.
            </p>
          )}
        </>
      )}
    </div>
  )
}
