import { t } from '../i18n'
import { useState } from 'react'
import { getOwner } from './account'
import { ApiError } from './api'
import { readPendingCode, savePendingCode, type PendingCode } from './pendingCode'
import { asUser } from './session'
import { useRequest } from './useRequest'

/** The code cannot work any more */
const isOver = (error: unknown) =>
  error instanceof ApiError && ['confirmation_over', 'address_taken'].includes(error.code)

/** A wrong code costs one of a few tries. One that is not complete must not. */
export function requireCode(code: string): void {
  if (code.length !== 6) throw new ApiError('wrong_code', t('Enter the 6 digits from the mail.'))
}

/** For something in the account that needs a code from a mail: ask for the mail, then send the code. */
export function useMailedCode(purpose: PendingCode['purpose']) {
  const owner = getOwner()!
  const [pending, setPending] = useState(() => {
    const found = readPendingCode()
    return found?.purpose === purpose && found.owner === owner ? found : null
  })
  const [code, setCode] = useState('')
  /** Why the last code is over */
  const [failure, setFailure] = useState<string | null>(null)
  const { busy, error, run } = useRequest()

  const change = (next: PendingCode | null) => {
    savePendingCode(next)
    setPending(next)
    setCode('')
  }
  return {
    /** Null until a mail was sent */
    sentTo: pending?.email ?? null,
    /** The address that gets the next mail */
    next: pending?.next ?? null,
    code,
    setCode,
    busy,
    problem: error ?? failure,
    /** Whose account it is about, if it is not the own one */
    username: pending?.username ?? null,
    ask: (
      email: string,
      request: () => Promise<{ confirmation: string }>,
      about?: Pick<PendingCode, 'next' | 'username'>
    ) =>
      run(async () => {
        setFailure(null)
        const { confirmation } = await asUser(request())
        change({ purpose, owner, confirmation, email, ...about, sentAt: Date.now() })
      }),
    /** The request can return another mail that was sent, whose code is needed too. */
    confirm: (
      request: (body: {
        confirmation: string
        code: string
      }) => Promise<Pick<PendingCode, 'confirmation' | 'email'> | void>
    ) =>
      run(async () => {
        setFailure(null)
        requireCode(code)
        try {
          const another = await request({ confirmation: pending!.confirmation, code })
          if (another) return change({ purpose, owner, ...another, sentAt: Date.now() })
        } catch (e) {
          if (!isOver(e)) throw e
          change(null)
          setFailure((e as ApiError).message)
          return
        }
        savePendingCode(null)
      }),
    /** The user wants another mail, or nothing at all. */
    forget: () => {
      change(null)
      setFailure(null)
    },
  }
}
