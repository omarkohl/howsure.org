/**
 * What the user prefers is chosen on this device, but it is for all their devices. So the browser notes what they have
 * chosen here, until the account has it (`account/preferences.ts`). Without accounts, nobody asks.
 */
const KEY = 'howsure.choices'
const EVENT = 'howsure:choice'

export type Choice =
  'language' | 'stakes' | 'amount' | 'shortcuts' | 'startsWithTable' | 'dateFormat'

export function getChoices(): Choice[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Choice[]
  } catch {
    return []
  }
}

export function noteChoice(choice: Choice): void {
  if (!__ACCOUNTS__) return
  store([...getChoices().filter(c => c !== choice), choice])
  window.dispatchEvent(new Event(EVENT))
}

/** The account has them. */
export function forgetChoices(choices: Choice[]): void {
  store(getChoices().filter(c => !choices.includes(c)))
}

export function onChoice(listener: () => void): () => void {
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}

function store(choices: Choice[]): void {
  try {
    if (choices.length > 0) localStorage.setItem(KEY, JSON.stringify(choices))
    else localStorage.removeItem(KEY)
  } catch {
    // Private mode: only this device has the choice
  }
}
