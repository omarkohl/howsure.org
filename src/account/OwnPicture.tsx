import { useRef, useState } from 'react'
import { t } from '../i18n'
import { Button, ErrorText } from '../ui'
import Face from '../ui/Face'
import { usePicture, YOU } from '../ui/pictures'
import { call } from './api'
import { showPictures, smallPicture } from './pictures'
import { asUser } from './session'
import { useRequest } from './useRequest'

/** The own face, and how to give it a picture */
export default function OwnPicture({ username }: { username: string }) {
  const hasPicture = usePicture(YOU) !== undefined
  const fileRef = useRef<HTMLInputElement>(null)
  const { busy, error, run } = useRequest()
  const [problem, setProblem] = useState('')
  const [message, setMessage] = useState('')

  const send = async (file: File) => {
    setMessage('')
    setProblem('')
    let jpeg: string
    try {
      jpeg = await smallPicture(file)
    } catch {
      return setProblem(
        t('This file is no picture that your browser can read. Choose another one.')
      )
    }
    await run(async () => {
      const { pictures } = await asUser(call('put', '/me/picture', { body: { jpeg } }))
      showPictures(pictures, username)
      setMessage(t('Your picture is saved.'))
    })
  }
  const remove = () =>
    run(async () => {
      setProblem('')
      const { pictures } = await asUser(call('delete', '/me/picture'))
      showPictures(pictures, username)
      setMessage(t('Your picture is removed.'))
    })
  return (
    <section aria-label={t('Your picture')} className="mt-5 flex items-center gap-4">
      <Face person={null} className="size-20 text-2xl" />
      <div className="min-w-0">
        <p className="text-sm text-gray-700">
          {t(
            'Your picture is for people in your groups and wagers, and for those whom you invite.'
          )}
        </p>
        <div className="flex flex-wrap gap-x-4">
          <Button look="quiet" isBlocked={busy} onClick={() => fileRef.current?.click()}>
            {busy ? t('Saving…') : hasPicture ? t('Change the picture') : t('Choose a picture')}
          </Button>
          {hasPicture && (
            <Button look="quiet" isBlocked={busy} onClick={() => void remove()}>
              {t('Remove the picture')}
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          aria-label={t('Your picture')}
          className="hidden"
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = '' // the same file can be chosen again
            if (file) void send(file)
          }}
        />
        <p role="status" className="text-sm text-gray-900">
          {message}
        </p>
        {(problem || error) && <ErrorText>{problem || error}</ErrorText>}
      </div>
    </section>
  )
}
