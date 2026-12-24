import { useEffect, useRef, useState } from 'react'
import Link from '../Link'
import { call } from './api'
import { Button, ErrorText, Page } from './ui'
import { useRequest } from './useRequest'

/**
 * For the link in a reminder. It works without a login, as the mail may be read on another device. The
 * button is there because programs that check mails open the links in them.
 */
export default function RemindersPage() {
  const [token] = useState(() => window.location.hash.slice(1))
  const [isOff, setIsOff] = useState(false)
  const { busy, error, run } = useRequest()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (isOff) headingRef.current?.focus() // the button is gone
  }, [isOff])

  const turnOff = () =>
    run(async () => {
      await call('post', '/reminders/off', { body: { token } })
      setIsOff(true)
    })
  const accountPage = <Link to="account">account page</Link>
  if (isOff) {
    return (
      <Page title="Reminders are off" headingRef={headingRef}>
        <p className="mt-2 text-gray-700">
          You get no more mails about expected results. You can turn them on again on your{' '}
          {accountPage}.
        </p>
      </Page>
    )
  }
  return (
    <Page title="Turn off reminders?">
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          You get a mail when the day has come on which you expect a result. Without these mails,
          your start page still shows what waits for you.
        </p>
        {error && <ErrorText>{error}</ErrorText>}
        {token && (
          <Button look="primary" onClick={turnOff}>
            {busy ? 'Turning off…' : 'Turn off'}
          </Button>
        )}
        {(error || !token) && (
          <p>
            {!token && 'A part of the link is missing. '}You can also turn them off on your{' '}
            {accountPage}.
          </p>
        )}
      </div>
    </Page>
  )
}
