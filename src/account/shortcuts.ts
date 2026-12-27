import { useEffect, useEffectEvent } from 'react'

export interface Shortcut {
  /** As in `event.key`. "g p" is one after the other. */
  keys: string
  label: string
  run: () => void
  /** Also while the key is held down */
  repeats?: boolean
  /** Works on every page */
  everywhere?: boolean
}

/** Those of the components that are on the page now. */
const active = /* @__PURE__ */ new Set<() => Shortcut[]>()

export const activeShortcuts = () => [...active].flatMap(get => get())

/** Offers shortcuts for as long as the component is there. */
export function useShortcuts(shortcuts: Shortcut[]): void {
  const latest = useEffectEvent(() => shortcuts)
  useEffect(() => {
    const get = () => latest()
    active.add(get)
    return () => void active.delete(get)
  }, [])
}

const SETTING = 'howsure.shortcuts'

/**
 * Whoever speaks to the computer, or hits keys by accident, must be able to turn off shortcuts of a single
 * key (WCAG 2.1.4).
 */
export function areShortcutsOn(): boolean {
  try {
    return localStorage.getItem(SETTING) !== 'off'
  } catch {
    return true // Private mode
  }
}

export function turnShortcuts(on: boolean): void {
  try {
    if (on) localStorage.removeItem(SETTING)
    else localStorage.setItem(SETTING, 'off')
  } catch {
    // Private mode: nothing can be stored
  }
}

/** Where letters are text, or choose an option */
const TYPING =
  'input:not([type=range], [type=checkbox], [type=radio]), textarea, select, [contenteditable], [role=listbox]'

/** A list of options closes itself, and in a dialog the key closes all of it. */
const isField = (target: EventTarget | null): target is HTMLElement =>
  target instanceof HTMLElement &&
  target.matches(TYPING) &&
  !target.closest('[role=listbox], [role=dialog]')

const PATIENCE = 1500 // ms between two keys of one shortcut
let begun = { keys: '', at: 0 }

/** For the whole page. */
export function handleKey(event: KeyboardEvent): void {
  const { key, target } = event
  if (key === 'Shift') return // on the way to "?"
  const before = event.timeStamp - begun.at < PATIENCE ? begun.keys : ''
  begun = { keys: '', at: 0 }
  if (event.defaultPrevented || event.isComposing) return
  if (key === 'Escape' && isField(target)) return target.blur() // from here on, keys are shortcuts
  if (event.ctrlKey || event.metaKey || event.altKey || !areShortcutsOn()) return
  if (target instanceof Element && target.closest(TYPING)) return
  if (document.querySelector('[role=dialog]')) return

  // With caps lock too
  const keys = before + (event.shiftKey ? key : key.toLowerCase())
  const shortcuts = activeShortcuts()
  const found = shortcuts.find(s => s.keys === keys)
  if (found) {
    // Otherwise the letter ends up in the field that gets the focus
    event.preventDefault()
    if (!event.repeat || found.repeats) found.run()
  } else if (shortcuts.some(s => s.keys.startsWith(`${keys} `))) {
    begun = { keys: `${keys} `, at: event.timeStamp }
  }
}

/** Opens the help, which is a shortcut itself */
export const showShortcuts = () =>
  activeShortcuts()
    .find(({ keys }) => keys === '?')
    ?.run()
