import { readFileSync } from 'fs'
import { expect, it } from 'vitest'
import { API_TYPES, apiTypes } from './apiTypes'

it('src/account/api-types.ts is up to date (otherwise: make api-types)', async () => {
  expect(readFileSync(API_TYPES, 'utf8')).toBe(await apiTypes())
})
