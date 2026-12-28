import { t } from '../i18n'
import { getAccount, hasAccount } from './account'
import { call } from './api'
import { today } from './days'
import { asUser } from './session'
import { Button, ErrorText } from '../ui'
import { useRequest } from './useRequest'

/** Saves a file with everything that the server holds about the user. */
export default function ExportButton() {
  const { busy, error, run } = useRequest()
  const download = () =>
    run(async () => {
      const everything = await asUser(call('get', '/me/export'))
      const account = getAccount()
      const name = ['howsure', hasAccount(account) && account.username, today()]
      offerFile(name.filter(Boolean).join('-') + '.json', JSON.stringify(everything, null, 2))
    })
  return (
    <div className="space-y-2">
      <Button onClick={download}>{busy ? t('Preparing…') : t('Download everything')}</Button>
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}

function offerFile(name: string, text: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = name
  link.click()
  // Safari reads it only after a while
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
