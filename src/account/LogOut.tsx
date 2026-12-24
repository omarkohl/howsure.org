import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { forgetAccount, useAccount } from './account'
import { call } from './api'
import { asUser } from './session'
import { Button, ErrorText } from './ui'
import { useRequest } from './useRequest'

export default function LogOut() {
  const account = useAccount()
  const { error, run } = useRequest()
  const logOut = (all: boolean) =>
    run(async () => {
      await asUser(call('post', '/logout', { body: { all } }))
      forgetAccount()
      navigate(pathFor('landing', import.meta.env.BASE_URL))
    })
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
