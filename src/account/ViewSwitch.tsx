import { t } from '../i18n'
import Link from '../Link'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import type { Query } from './claimQuery'
import { useShortcuts } from './shortcuts'
import { hashOfStats, hashOfTable } from './views'

const VIEW =
  'flex min-h-11 items-center rounded-lg px-4 text-sm font-semibold text-gray-900 hover:bg-white/60 focus-visible:ring-2 focus-visible:ring-blue-500 focus:outline-none pointer-fine:min-h-9 aria-[current=page]:bg-white aria-[current=page]:shadow-sm'

/** The same wagers and predictions as a table or as statistics: the search goes along. */
export default function ViewSwitch({ view, query }: { view: 'claims' | 'stats'; query: Query }) {
  const suffixes = { claims: hashOfTable(query), stats: hashOfStats(query) }
  const other = view === 'claims' ? 'stats' : 'claims'
  useShortcuts([
    {
      keys: 'v',
      label: t('Table or statistics'),
      run: () => navigate(pathFor(other, import.meta.env.BASE_URL) + suffixes[other]),
    },
  ])
  // Where one is, the address has it already
  const suffixOf = (to: typeof view) => (to === view ? window.location.hash : suffixes[to])
  return (
    <nav aria-label={t('View')} className="mt-4 inline-flex gap-1 rounded-xl bg-gray-100 p-1">
      <Link to="claims" suffix={suffixOf('claims')} current={view} className={VIEW}>
        {t('Table')}
      </Link>
      <Link to="stats" suffix={suffixOf('stats')} current={view} className={VIEW}>
        {t('Statistics')}
      </Link>
    </nav>
  )
}
