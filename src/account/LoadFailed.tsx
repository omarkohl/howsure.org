import type { ApiError } from './api'
import { t, translated } from '../i18n'
import { Button, ErrorText, Page } from '../ui'

/** In place of a page that needs an answer of the server. */
export default function LoadFailed({
  title,
  failure,
  onRetry,
}: {
  title: string
  failure: Pick<ApiError, 'message'>
  onRetry: () => void
}) {
  return (
    <Page title={title}>
      <div className="mt-6 space-y-3">
        <ErrorText>{translated(failure.message)}</ErrorText>
        <Button onClick={onRetry}>{t('Try again')}</Button>
      </div>
    </Page>
  )
}
