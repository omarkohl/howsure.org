import { useEffect, type ReactNode } from 'react'
import { t } from '../i18n'
import { formatTime } from './claims'
import { useOffline, useSlow } from './connection'
import { refreshAccount } from './session'
import { Button } from '../ui'

/** What a page shows if the server has not answered, see `useLoad` */
export interface Copy {
  copiedAt: number | null
  busy: boolean
  retry: () => void
}

/** How a note starts. The note calls the server "it". */
function useStart(): string {
  const slow = useSlow()
  return useOffline() && !slow
    ? t('No connection to the server.')
    : t('The server has not answered yet.')
}

/** Always there, so that screen readers notice when the text comes. */
function Note({ text, busy, retry }: { text: ReactNode; busy: boolean; retry: () => void }) {
  return (
    <div role="status">
      {text && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-gray-900">
          <p>{text}</p>
          <Button look="quiet" onClick={retry}>
            {busy ? t('Trying…') : t('Try again')}
          </Button>
        </div>
      )}
    </div>
  )
}

/** Whether the server is there shows in what follows: this note, or that the session has ended. */
const check = () => void refreshAccount().catch(() => {})

/** For a page on which one can do something. `children` say what does not work without the server. */
export function OfflineNote({
  checksFirst = false,
  children,
}: {
  /** For a form, which would only find out when it is sent */
  checksFirst?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    if (checksFirst) check()
  }, [checksFirst])
  const start = useStart()
  const text = useOffline() && (
    <>
      {start} {children}
    </>
  )
  return <Note text={text} busy={false} retry={check} />
}

/** For a page that shows something from the server. */
export function CopyNote({ copiedAt, busy, retry, children }: Copy & { children?: ReactNode }) {
  const start = useStart()
  const text = copiedAt !== null && (
    <>
      {start}{' '}
      {t('This is from {time} and can be out of date.', { time: formatTime(copiedAt / 1000) })}{' '}
      {children}
    </>
  )
  return <Note text={text} busy={busy} retry={retry} />
}
