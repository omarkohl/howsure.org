import { useEffect } from 'react'
import { hasAccount, useAccount } from './account'
import LogOut from './LogOut'
import { OfflineNote } from './notes'
import { refreshAccount } from './session'
import { Page } from './ui'
import Unsaved from './Unsaved'

export default function AccountPage() {
  const account = useAccount()

  useEffect(() => {
    refreshAccount().catch(() => {}) // the note says it
  }, [])

  if (!hasAccount(account)) return null // never, inside of MembersOnly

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
        <OfflineNote>You cannot log out without it.</OfflineNote>
        <Unsaved>Logging out deletes this.</Unsaved>
        <LogOut />
      </div>
    </Page>
  )
}
