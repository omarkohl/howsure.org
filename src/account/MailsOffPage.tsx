import Trans from '../i18n/Trans'
import { t, type Text } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import Link from '../Link'
import { call } from './api'
import { Button, ErrorText, Page } from '../ui'
import { useRequest } from './useRequest'

const TEXTS = {
  reminders: {
    path: '/reminders/off' as const,
    question: 'Turn off reminders?',
    about:
      'You get a mail when the day has come on which you expect a result. Without these mails, your start page still shows what waits for you.',
    done: 'Reminders are off',
    after: 'You get no more mails about expected results.',
  },
  invitations: {
    path: '/invitations/off' as const,
    question: 'Turn off mails about invitations?',
    about:
      'You get a mail when somebody invites you to a wager or a group. Without these mails, your start page still shows them.',
    done: 'Mails about invitations are off',
    after: 'You get no more mails about invitations. Your start page still shows them.',
  },
  address: {
    path: '/invitations/off' as const,
    question: 'Get no more invitations by mail?',
    about:
      'Then nobody can have an invitation sent to your address from here, whoever it is. Your friends can still send you a link themselves.',
    done: 'No more invitations by mail',
    after: 'Nobody can have an invitation sent to your address from here any more.',
  },
  results: {
    path: '/results/off' as const,
    question: 'Turn off mails about results and other questions?',
    about:
      'You get a mail when somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder if you do not answer. Without these mails, your start page still shows them. If you do not answer for 7 days, that can count as a yes.',
    done: 'Mails about results and other questions are off',
    after:
      'You get no more mails about results and other questions. Look at your start page from time to time: if you do not answer for 7 days, that can count as a yes.',
  },
} satisfies Record<string, { path: string; question: Text; about: Text; done: Text; after: Text }>

/**
 * For the link in a mail that turns such mails off. It works without a login, as the mail may be read on another device. The
 * button is there because programs that check mails open the links in them.
 */
export default function MailsOffPage({
  mails,
}: {
  mails: 'reminders' | 'invitations' | 'results'
}) {
  const [token] = useState(() => window.location.hash.slice(1))
  // The mail came because a user has typed the address. Maybe there is no account, so nothing is said about one
  const isAboutAddress = mails === 'invitations' && token.startsWith('address.')
  const { path, question, about, done, after } = TEXTS[isAboutAddress ? 'address' : mails]
  const [isOff, setIsOff] = useState(false)
  const { busy, error, run } = useRequest()
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (isOff) headingRef.current?.focus() // the button is gone
  }, [isOff])

  const turnOff = () =>
    run(async () => {
      await call('post', path, { body: { token } })
      setIsOff(true)
    })
  const accountPage = <Link to="account">{t('account page')}</Link>
  if (isOff) {
    return (
      <Page title={t(done)} headingRef={headingRef}>
        <p className="mt-2 text-gray-700">
          {t(after)}{' '}
          {!isAboutAddress && (
            <Trans
              text="You can turn the mails on again on your {accountPage}."
              accountPage={accountPage}
            />
          )}
        </p>
      </Page>
    )
  }
  return (
    <Page title={t(question)}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>{t(about)}</p>
        {error && <ErrorText>{error}</ErrorText>}
        {token && (
          <Button look="primary" onClick={turnOff}>
            {busy ? t('Turning off…') : t('Turn off')}
          </Button>
        )}
        {(error || !token) && !isAboutAddress && (
          <p>
            {!token && `${t('A part of the link is missing.')} `}
            <Trans
              text="You can also turn them off on your {accountPage}."
              accountPage={accountPage}
            />
          </p>
        )}
      </div>
    </Page>
  )
}
