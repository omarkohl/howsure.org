import type { ReactNode } from 'react'
import { t } from '../i18n'

/** What only few people want to read before they decide */
export default function MoreAbout({
  title = t('More about this'),
  children,
}: {
  title?: string
  children: ReactNode
}) {
  return (
    <details className="text-sm text-gray-700">
      <summary className="min-h-8 cursor-pointer content-center font-medium text-blue-700">
        {title}
      </summary>
      <div className="mt-1 space-y-2">{children}</div>
    </details>
  )
}
