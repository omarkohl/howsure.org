import { afterEach, expect, it, vi } from 'vitest'
import { localCurrency } from './localCurrency'
import { CURRENCY_OPTIONS } from './stakes'

afterEach(() => vi.restoreAllMocks())

const at = (timeZone: string, ...languages: string[]) => {
  const options = Intl.DateTimeFormat().resolvedOptions()
  vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({
    ...options,
    timeZone,
  })
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
  return localCurrency()
}

it('is the currency of the place, else that of the language, else dollars', () => {
  expect(at('Europe/Zurich', 'en-US')).toBe('chf')
  expect(at('Europe/Berlin', 'de')).toBe('eur')
  expect(at('UTC', 'de', 'de-AT')).toBe('eur')
  expect(at('UTC', 'en')).toBe('usd')
  expect(CURRENCY_OPTIONS.map(c => c.id)).toContain(at('Asia/Tokyo', 'ja'))
})
