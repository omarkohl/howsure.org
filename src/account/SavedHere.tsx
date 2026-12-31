import { t } from '../i18n'
import { queryOfView } from '../pageView'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { useWaiting } from './useWaiting'

/** What was saved last with the short form */
export interface Last {
  key: string
  text: string
  /** Undefined if it had to wait for a connection */
  id?: string
  isWager: boolean
  count: number
}

/** Below the short form, which is empty again. */
export default function SavedHere({ saved }: { saved: Last | null }) {
  const waits = useWaiting().some(({ key }) => key === saved?.key)
  const text = saved?.text ?? ''
  return (
    <p role="status" className="mt-2 text-sm wrap-anywhere text-gray-900">
      {saved &&
        (waits
          ? t('“{text}” is saved on this device. It is sent when there is a connection.', { text })
          : saved.isWager
            ? t('“{text}” is saved.', { text })
            : t('“{text}” is saved. Only you see it.', { text }))}{' '}
      {saved?.id &&
        (saved.isWager ? (
          <Link to="claims" suffix={`/${saved.id}`}>
            {t('Open it')}
          </Link>
        ) : (
          <Trans
            text="{open} or {bet}"
            open={
              <Link to="claims" suffix={`/${saved.id}`}>
                {t('Open it')}
              </Link>
            }
            bet={
              <Link to="claims" suffix={`/${saved.id}${queryOfView('bet')}`}>
                {t('bet on it')}
              </Link>
            }
          />
        ))}
    </p>
  )
}
