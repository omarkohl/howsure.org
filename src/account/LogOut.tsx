import { useAccount } from './account'
import { Button, ErrorText } from '../ui'
import { useLogOut } from './useLogOut'

export default function LogOut() {
  const account = useAccount()
  const { error, logOut } = useLogOut()
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => logOut(false)}>Log out</Button>
        {/* That needs a session. After its end, this browser can still forget the account. */}
        {account.kind !== 'expired' && (
          <Button onClick={() => logOut(true)}>Log out on all devices</Button>
        )}
      </div>
    </>
  )
}
