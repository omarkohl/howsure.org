import { useEffect, useState } from 'react'
import Link from '../Link'
import { navigate, redirect } from '../navigation'
import { pathFor } from '../routes'
import { asUser, forgetAccount, hasAccount, refreshAccount, useAccount } from './account'
import { call, messageOf } from './api'
import { Button, ErrorText, Page } from './ui'
import { useRequest } from './useRequest'

const BASE = import.meta.env.BASE_URL

export default function AccountPage() {
  const account = useAccount()
  const [loadError, setLoadError] = useState<string | null>(null)
  const { error, run } = useRequest()

  useEffect(() => {
    refreshAccount().catch(e => setLoadError(messageOf(e)))
  }, [])

  const isNew = account.kind === 'new'
  useEffect(() => {
    if (isNew) redirect(pathFor('login', BASE))
  }, [isNew])

  if (!hasAccount(account)) {
    return (
      <Page title="Account">
        <p className="mt-2 text-gray-700">
          You are not logged in. <Link to="login">Log in</Link>
        </p>
      </Page>
    )
  }

  const logOut = (all: boolean) =>
    run(async () => {
      await asUser(call('post', '/logout', { all }))
      forgetAccount()
      navigate(pathFor('landing', BASE))
    })
  const problem = error ?? loadError
  return (
    <Page title="Account">
      <dl className="mt-4 space-y-3">
        <div>
          <dt className="text-sm text-gray-600">Username</dt>
          <dd className="text-gray-900">{account.username}</dd>
        </div>
        {account.kind === 'in' && account.email && (
          <div>
            <dt className="text-sm text-gray-600">Email address, only you see it</dt>
            <dd className="break-all text-gray-900">{account.email}</dd>
          </div>
        )}
      </dl>
      <div className="mt-6 space-y-3">
        {problem && <ErrorText>{problem}</ErrorText>}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => logOut(false)}>Log out</Button>
          <Button onClick={() => logOut(true)}>Log out on all devices</Button>
        </div>
      </div>
    </Page>
  )
}
