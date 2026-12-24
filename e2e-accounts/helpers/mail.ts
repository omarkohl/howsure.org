import { expect } from '@playwright/test'
import { MAILPIT_URL } from './addresses'

export interface Mail {
  subject: string
  text: string
  /** Empty if there is none */
  code: string
  link: string
}

/** The parts of the answers of Mailpit that are used here */
interface Found {
  messages: { ID: string; Created: string; To: { Address: string }[] }[]
}

async function ask<T>(path: string): Promise<T> {
  const response = await fetch(`${MAILPIT_URL}/api/v1/${path}`)
  if (!response.ok) throw new Error(`Mailpit: ${response.status} for ${path}`)
  return (await response.json()) as T
}

/** The ids of all mails to an address, the oldest first. */
async function mailsTo(address: string): Promise<string[]> {
  const query = new URLSearchParams({ query: `to:"${address}"`, limit: '100' })
  const { messages } = await ask<Found>(`search?${query}`)
  return messages
    .filter(({ To }) => To.some(to => to.Address === address)) // the search also finds parts
    .sort((a, b) => Date.parse(a.Created) - Date.parse(b.Created))
    .map(({ ID }) => ID)
}

/** Waits for the nth mail to an address and reads it, like its owner would. */
export async function readMail(address: string, nth = 1): Promise<Mail> {
  let ids: string[] = []
  await expect(async () => {
    ids = await mailsTo(address)
    expect(ids.length, `mails to ${address}`).toBeGreaterThanOrEqual(nth)
  }).toPass({ timeout: 10_000 })
  const { Subject, Text } = await ask<{ Subject: string; Text: string }>(`message/${ids[nth - 1]}`)
  return {
    subject: Subject,
    text: Text,
    code: /\b\d{6}\b/.exec(Text)?.[0] ?? '',
    link: /https?:\S+/.exec(Text)?.[0] ?? '',
  }
}
