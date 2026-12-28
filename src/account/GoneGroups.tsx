import { listOf, t } from '../i18n'
import type { Chosen } from './useOwnGroups'

/** That the user has chosen a group in which they are not any more */
export default function GoneGroups({ groups }: { groups: Chosen[] }) {
  return (
    groups.length > 0 && (
      <p role="status" className="text-sm wrap-anywhere text-red-700">
        {t('You are not in {names} any more.', { names: listOf(groups.map(g => g.name)) })}
      </p>
    )
  )
}
