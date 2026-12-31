import { afterEach, describe, expect, it } from 'vitest'
import { addressWithView, queryWithoutView, viewInAddress } from './pageView'

const VIEWS = ['now', 'log', 'edit'] as const
const at = (address: string) => window.history.replaceState(null, '', address)
afterEach(() => at('/'))

describe('the view in the address', () => {
  it('is a parameter', () => {
    at('/wagers/A?view=log')
    expect(viewInAddress(VIEWS)).toBe('log')
    at('/wagers/A?view=other')
    expect(viewInAddress(VIEWS)).toBeUndefined()
  })

  it('is behind the # in older links, and moves from there', () => {
    at('/wagers/A#edit')
    expect(viewInAddress(VIEWS)).toBe('edit')
    expect(addressWithView('edit', VIEWS)).toBe('/wagers/A?view=edit')
    expect(addressWithView(null, VIEWS)).toBe('/wagers/A')
  })

  it('leaves the rest of the address alone', () => {
    at('/public?x=1&view=log#TOKEN')
    expect(addressWithView('edit', VIEWS)).toBe('/public?x=1&view=edit#TOKEN')
    expect(addressWithView(null, VIEWS)).toBe('/public?x=1#TOKEN')
    expect(queryWithoutView()).toBe('?x=1')
  })
})
