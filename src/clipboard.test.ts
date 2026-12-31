import { afterEach, expect, it, vi } from 'vitest'
import { copyWhenKnown } from './clipboard'

afterEach(() => vi.unstubAllGlobals())

const stub = (clipboard: Partial<Clipboard>) => vi.stubGlobal('navigator', { clipboard })

it('starts with the click, before the text is known', async () => {
  const write = vi.fn(async ([item]: { content: Promise<Blob> }[]) => void (await item.content))
  stub({ write: write as unknown as Clipboard['write'] })
  vi.stubGlobal(
    'ClipboardItem',
    class {
      content: Promise<Blob>
      constructor(items: Record<string, Promise<Blob>>) {
        this.content = items['text/plain']
      }
    }
  )
  let know: (text: string) => void = () => {}
  const copied = copyWhenKnown(new Promise(resolve => (know = resolve)))
  expect(write).toHaveBeenCalledOnce()
  know('link')
  expect(await copied).toBe(true)
})

it('copies it afterwards in a browser that cannot do that', async () => {
  const writeText = vi.fn(() => Promise.resolve())
  stub({ writeText })
  expect(await copyWhenKnown(Promise.resolve('link'))).toBe(true)
  expect(writeText).toHaveBeenCalledWith('link')
})

it('leaves the clipboard alone if there is nothing, and says if it is not allowed', async () => {
  const writeText = vi.fn(() => Promise.reject(new Error('not allowed')))
  stub({ writeText })
  expect(await copyWhenKnown(Promise.resolve(null))).toBe(false)
  expect(await copyWhenKnown(Promise.reject(new Error('refused')))).toBe(false)
  expect(writeText).not.toHaveBeenCalled()
  expect(await copyWhenKnown(Promise.resolve('link'))).toBe(false)
})
