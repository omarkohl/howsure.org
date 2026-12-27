import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { useAccount } from './account'
import { ErrorText } from '../ui'
import { t } from '../i18n'
import { useLogOut } from './useLogOut'
import { useUnsaved } from './useUnsaved'
import { useWaiting } from './useWaiting'

export const MENU_PANEL =
  'absolute top-full z-40 mt-1 rounded-lg border border-gray-200 bg-white py-2 shadow-lg focus:outline-none'
export const MENU_ITEM =
  'flex min-h-11 w-full items-center px-4 text-base text-gray-900 hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:ring-inset aria-[current=page]:bg-gray-100 aria-[current=page]:font-semibold'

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
    <div className="mt-2 border-t border-gray-200 pt-2">
      <button type="button" onClick={onClick} className={MENU_ITEM}>
        {busy ? t('Logging out…') : t('Log out')}
      </button>
      {error && (
        <div className="px-4 py-1">
          <ErrorText>{error}</ErrorText>
        </div>
      )}
    </div>
  )
}
