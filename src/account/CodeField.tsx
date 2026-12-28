import Trans from '../i18n/Trans'
import { t } from '../i18n'
import type { ReactNode } from 'react'
import { TextField } from '../ui'

/** For the code from a mail. `children` say what else matters now. */
export default function CodeField({
  email,
  orLink = false,
  value,
  onChange,
  children,
}: {
  /** Where the mail went to */
  email: string
  /** The mail has a link too */
  orLink?: boolean
  value: string
  onChange: (code: string) => void
  children?: ReactNode
}) {
  return (
    <TextField
      label={t('Code')}
      hint={
        <>
          <Trans
            text="We sent a mail to {address}."
            address={<strong className="break-all">{email}</strong>}
          />{' '}
          {orLink ? t('Enter the 6 digits, or open the link in it.') : t('Enter the 6 digits.')}{' '}
          {t('It can take a minute; look in the spam folder too.')}
          {children}
        </>
      }
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      value={value}
      // Mail programs like to add spaces to what is copied
      onChange={typed => onChange(typed.replace(/\D/g, ''))}
    />
  )
}
