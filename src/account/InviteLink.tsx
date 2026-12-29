import { useState } from 'react'
import { t } from '../i18n'
import { pathFor, type PageId } from '../routes'
import { Button, TextField } from '../ui'
import MailLink from './MailLink'

/** The link of an invitation, to be sent to that person, or the one of a group for everybody. */
export default function InviteLink({
  label,
  token,
  to = 'join',
  isForMany = false,
}: {
  label: string
  token: string
  to?: PageId
  /** Then it goes to a chat, and not to one address */
  isForMany?: boolean
}) {
  const [copied, setCopied] = useState<boolean | null>(null)
  const url = `${window.location.origin}${pathFor(to, import.meta.env.BASE_URL)}#${token}`
  const copy = async () => {
    setCopied(null) // so that the same message is read out again
    setCopied(
      await navigator.clipboard.writeText(url).then(
        () => true,
        () => false
      )
    )
  }
  // Without the claim or the name of the group: the message can go to a group, and the link shows it only after a login
  const share = () => navigator.share({ url }).catch(() => {}) // the user has closed the sheet
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button name={t('Copy link for {name}', { name: label })} onClick={() => void copy()}>
          {t('Copy link')}
        </Button>
        {typeof navigator.share === 'function' && (
          <Button name={t('Share link for {name}', { name: label })} onClick={() => void share()}>
            {t('Share link')}
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-gray-700">
        {copied !== null && (copied ? t('Copied.') : t('Could not copy it. Select it here:'))}
      </p>
      {copied === false && (
        <TextField
          label={t('Link for {name}', { name: label })}
          readOnly
          value={url}
          onChange={() => {}}
          wide
        />
      )}
      {!isForMany && <MailLink label={label} token={token} />}
    </>
  )
}
