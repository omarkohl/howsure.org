import { readMailed, writeMailed } from './mailed'

/** A mail with a code is on its way that confirms something in the account. */
export interface PendingCode {
  purpose: 'email' | 'deletion'
  owner: string
  confirmation: string
  /** Where the mail went to */
  email: string
  sentAt: number
}

const STORAGE_KEY = 'howsure.code'

export const readPendingCode = () => readMailed<PendingCode>(STORAGE_KEY)
export const savePendingCode = (pending: PendingCode | null) => writeMailed(STORAGE_KEY, pending)
