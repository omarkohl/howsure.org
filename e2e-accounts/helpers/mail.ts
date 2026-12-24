import { readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { expect } from '@playwright/test'
import { MAIL_DIR } from './paths'

export interface Mail {
  subject: string
  text: string
  /** Empty if there is none */
  code: string
  link: string
}

/** Waits for the nth mail to an address and reads it, like its owner would. */
export async function readMail(address: string, nth = 1): Promise<Mail> {
  let files: string[] = []
  await expect(() => {
    files = readdirSync(MAIL_DIR)
      .filter(name => !name.startsWith('.') && name.endsWith(`-${address}.eml`))
      .sort()
    expect(files.length, `mails to ${address}`).toBeGreaterThanOrEqual(nth)
  }).toPass({ timeout: 10_000 })
  const raw = readFileSync(join(MAIL_DIR, files[nth - 1]), 'utf8')
  const [head, ...body] = raw.split('\r\n\r\n')
  const bytes = body
    .join('\r\n\r\n')
    .replace(/=\r\n/g, '')
    .replace(/=([0-9A-F]{2})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
  const text = Buffer.from(bytes, 'latin1').toString('utf8')
  return {
    subject: /^Subject: (.*)$/m.exec(head)![1].trim(),
    text,
    code: /\b\d{6}\b/.exec(text)?.[0] ?? '',
    link: /https?:\S+/.exec(text)?.[0] ?? '',
  }
}
