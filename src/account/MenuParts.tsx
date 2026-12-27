import { MENU_ITEM } from '../SiteMenu'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { useAccount } from './account'
import { ErrorText } from '../ui'
import { t } from '../i18n'
import { useLogOut } from './useLogOut'
import { useUnsaved } from './useUnsaved'
import { useWaiting } from './useWaiting'

/**
 * Logs out at once, unless that would delete something that is only on this device, or might be: then the
 * account page shows what it is first.
 */
export function LogOutItem({ close }: { close: () => void }) {
  const account = useAccount()
  const { busy, error, logOut } = useLogOut()
  const onlyHere = useWaiting().length + useUnsaved().length
  const isSafe = account.kind === 'in' && !account.unconfirmed && onlyHere === 0
  const onClick = () => {
    if (isSafe) return void logOut(false)
    close()
    navigate(pathFor('account', import.meta.env.BASE_URL))
  }
  return (
    <div>
      <button type="button" onClick={onClick} className={MENU_ITEM}>
        {busy ? t('Logging out…') : t('Log out')}
      </button>
      {error && (
        <div className="px-3 py-1">
          <ErrorText>{error}</ErrorText>
        </div>
      )}
    </div>
  )
}
