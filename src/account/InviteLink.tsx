import { useState } from 'react'
import { pathFor } from '../routes'
import { Button, TextField } from './ui'

/** The link of one invitation, to be sent to that person. */
export default function InviteLink({ label, token }: { label: string; token: string }) {
  const [copied, setCopied] = useState<boolean | null>(null)
  const url = `${window.location.origin}${pathFor('join', import.meta.env.BASE_URL)}#${token}`
  const copy = async () => {
    setCopied(null) // so that the same message is read out again
    setCopied(
      await navigator.clipboard.writeText(url).then(
        () => true,
        () => false
      )
    )
  }
  // Without the claim: the message can go to a group, and the link shows it only after a login
  const share = () => navigator.share({ url }).catch(() => {}) // the user has closed the sheet
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button name={`Copy link for ${label}`} onClick={() => void copy()}>
          Copy link
        </Button>
        {typeof navigator.share === 'function' && (
          <Button name={`Share link for ${label}`} onClick={() => void share()}>
            Share link
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-gray-700">
        {copied !== null && (copied ? 'Copied.' : 'Could not copy it. Select it here:')}
      </p>
      {copied === false && (
        <TextField label={`Link for ${label}`} readOnly value={url} onChange={() => {}} wide />
      )}
    </>
  )
}
