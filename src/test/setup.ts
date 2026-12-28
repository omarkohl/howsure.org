import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

expect.extend(matchers)

// Mock ResizeObserver for Headless UI components
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom has no layout: scrolling is a no-op
Element.prototype.scrollIntoView = function scrollIntoView() {}

// Mock build-time globals for tests
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).__VERSION__ = ''
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).__COMMIT_DATE__ = 'unknown'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).__COMMIT_HASH__ = 'unknown'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).__REPO_URL__ = ''
// The static build. Tests of the accounts stub it with `true`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).__ACCOUNTS__ = false

afterEach(() => {
  cleanup()
})
