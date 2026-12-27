import { t } from '../i18n'

/** For a claim whose result was expected by now. */
export default function DueBadge() {
  return (
    <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-900">
      {t('Due')}
    </span>
  )
}
