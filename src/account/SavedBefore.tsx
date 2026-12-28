import { t } from '../i18n'
import Trans from '../i18n/Trans'
import type { ReactNode } from 'react'
import Link from '../Link'

/** An earlier try has saved something else than what the form shows now. */
export default function SavedBefore({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p role="alert" className="text-sm wrap-anywhere text-gray-900">
      <Trans
        text="{children} {link}, or save again to have both."
        children={children}
        link={
          <Link to="claims" suffix={`/${id}`}>
            {t('Open it')}
          </Link>
        }
      />
    </p>
  )
}
