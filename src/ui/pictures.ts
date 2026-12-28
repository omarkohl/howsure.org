import { useSyncExternalStore } from 'react'

/** The address of a picture for each person who has one, by the key that `Face` gets. YOU: the user */
export type Pictures = Readonly<Record<string, string>>
export const YOU = 'you'

const NONE: Pictures = {}
let pictures = NONE
const listeners = new Set<() => void>()

/** Only the build with accounts has any. Null: nobody is logged in */
export function setPictures(next: Pictures | null): void {
  pictures = next ?? NONE
  listeners.forEach(tell => tell())
}

const subscribe = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

export const usePicture = (key: string): string | undefined =>
  useSyncExternalStore(subscribe, () => pictures)[key]
