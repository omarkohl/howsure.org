/**
 * Copies a text that a request still has to bring; null: there is nothing to copy. Safari allows it only if it starts
 * with the click, so it gets the promise. Whether it is copied.
 */
export async function copyWhenKnown(text: Promise<string | null>): Promise<boolean> {
  const content = text.then(value => {
    if (value === null) throw new Error('nothing to copy')
    return new Blob([value], { type: 'text/plain' })
  })
  content.catch(() => {}) // also if the browser never asks for it
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': content })])
    return true
  } catch {
    // An older browser, or nothing to copy
  }
  try {
    const value = await text
    if (value === null) return false
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}
