import { useEffect, useState } from 'react'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { getOwner } from './account'
import { newKey } from './claims'
import { dropDraft, readDraft, writeDraft } from './drafts'
import { ownedAddress, type Owned } from './returnAddress'

/** What a page saves from its address */
type Content = 'wager' | 'result'
const lastTry = (content: Content) => `${content}.try`

/**
 * For a page that saves something private from its address, or that has nothing there (null). If it belongs
 * to another account in this browser, which happens after a login in another tab, or with "back", the page
 * must show nothing; it leads to the start page.
 *
 * `key` is what the server saves it under. It is the one of the last try in this tab if no answer has come,
 * also after a change, as that try may have been saved.
 */
export function usePrivateAddress(content: Content | null): { isForeign: boolean; key: string } {
  const owner = getOwner()!
  const [{ isForeign, key }] = useState(() => {
    const present = ownedAddress()
    const tried = content && readDraft<{ key: string }>(lastTry(content), owner, null)
    return {
      isForeign: content !== null && (present.owner ?? owner) !== owner,
      key: tried?.key ?? present.key ?? newKey(),
    }
  })
  useEffect(() => {
    if (isForeign) redirect(pathFor('landing', import.meta.env.BASE_URL))
    else if (content) {
      window.history.replaceState({ owner, key } satisfies Owned, '', window.location.href)
    }
  }, [isForeign, content, owner, key])
  return { isForeign, key }
}

/** Remembers the key until the answer is there. */
export async function saveOnce<T>(content: Content, key: string, send: () => Promise<T>) {
  writeDraft(lastTry(content), getOwner(), null, { key })
  const answer = await send()
  dropDraft(lastTry(content))
  return answer
}
