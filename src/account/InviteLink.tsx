import { useState } from 'react'
import { t } from '../i18n'
import { Button, TextField } from '../ui'
import { urlOfLink } from './invitationLink'
import MailLink from './MailLink'

type Kind = 'join' | 'groupJoin' | 'guest' | 'public'

/** There can be several on one page, and they do very different things. */
function namesOf(kind: Kind, name: string) {
  if (kind === 'public') {
    const [copy, share] = [t('Copy public link'), t('Share public link')]
    return { copy, copyFor: copy, share, shareFor: share, field: t('Public link') }
  }
  if (kind === 'guest') {
    return {
      copy: t('Copy guest link'),
      copyFor: t('Copy guest link for {name}', { name }),
      share: t('Share guest link'),
      shareFor: t('Share guest link for {name}', { name }),
      field: t('Guest link for {name}', { name }),
    }
  }
  return {
    copy: t('Copy invitation link'),
    copyFor: t('Copy invitation link for {name}', { name }),
    share: t('Share invitation link'),
    shareFor: t('Share invitation link for {name}', { name }),
    field: t('Invitation link for {name}', { name }),
  }
}

/** The link of an invitation, to be sent to that person, or the one of a group for everybody. */
export default function InviteLink({
  label = '',
  token,
  to = 'join',
  isForMany = false,
}: {
  /** Whom it is for */
  label?: string
  token: string
  to?: Kind
  /** Then it goes to a chat, and not to one address */
  isForMany?: boolean
}) {
  const names = namesOf(to, label)
  const [copied, setCopied] = useState<boolean | null>(null)
  const url = urlOfLink(to, token)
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
        <Button name={names.copyFor} onClick={() => void copy()}>
          {names.copy}
        </Button>
        {typeof navigator.share === 'function' && (
          <Button name={names.shareFor} onClick={() => void share()}>
            {names.share}
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-gray-700">
        {copied !== null && (copied ? t('Copied.') : t('Could not copy it. Select it here:'))}
      </p>
      {copied === false && (
        <TextField label={names.field} readOnly value={url} onChange={() => {}} wide />
      )}
      {!isForMany && <MailLink label={label} token={token} />}
    </>
  )
}
