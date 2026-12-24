import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { forgetAccount } from './account'
import { call } from './api'
import { asUser } from './session'
import { useRequest } from './useRequest'

export function useLogOut() {
  const { busy, error, run } = useRequest()
  const logOut = (all: boolean) =>
    run(async () => {
      await asUser(call('post', '/logout', { body: { all } }))
      forgetAccount()
      navigate(pathFor('landing', import.meta.env.BASE_URL))
    })
  return { busy, error, logOut }
}
