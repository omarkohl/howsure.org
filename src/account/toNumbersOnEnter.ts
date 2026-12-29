import type { KeyboardEvent } from 'react'

/** In a sheet that was opened from the form: React sends its events through the form too. */
const isElsewhere = (event: KeyboardEvent<HTMLFormElement>) =>
  !event.currentTarget.contains(event.target as Node)

/** Ctrl (or Cmd) and Enter saves from every field, also where Enter alone does something else. */
function savesNow(event: KeyboardEvent<HTMLFormElement>): boolean {
  if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return false
  event.preventDefault()
  event.stopPropagation()
  if (!event.repeat) event.currentTarget.requestSubmit()
  return true
}

/**
 * For forms: Enter in a text field goes on to the numbers. It would save them otherwise, although the
 * user may not have looked at them yet.
 */
export function toNumbersOnEnter(event: KeyboardEvent<HTMLFormElement>): void {
  if (isElsewhere(event)) return
  if (savesNow(event)) return
  const field = event.target
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  if (!(field instanceof HTMLInputElement) || ['number', 'range'].includes(field.type)) return
  const number = event.currentTarget.querySelector<HTMLInputElement>('input[type=number]')
  if (!number) return
  event.preventDefault()
  number.focus()
}

/**
 * For the form with several people: Enter goes on to the next field, and saves only in the last one, the
 * amount. Must be called in the capture phase: the list of units submits the form on Enter.
 */
export function toNextOnEnter(event: KeyboardEvent<HTMLFormElement>): void {
  if (isElsewhere(event)) return
  if (savesNow(event)) return
  const field = event.target
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  if (field instanceof HTMLButtonElement && field.getAttribute('aria-haspopup') === 'listbox') {
    event.stopPropagation()
    return
  }
  if (!(field instanceof HTMLInputElement) || field.closest('[role=listbox]')) return
  const next = [...event.currentTarget.querySelectorAll('input:not([type=range])')].find(
    input => field.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING
  )
  if (!next && field.type !== 'range') return
  event.preventDefault()
  ;(next as HTMLInputElement | undefined)?.focus()
}
