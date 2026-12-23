import type { KeyboardEvent } from 'react'

/**
 * For forms: Enter in a text field goes on to the numbers. It would save them otherwise, although the
 * user may not have looked at them yet.
 */
export function toNumbersOnEnter(event: KeyboardEvent<HTMLFormElement>): void {
  const field = event.target
  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
  if (!(field instanceof HTMLInputElement) || ['number', 'range'].includes(field.type)) return
  const number = event.currentTarget.querySelector<HTMLInputElement>('input[type=number]')
  if (!number) return
  event.preventDefault()
  number.focus()
}
