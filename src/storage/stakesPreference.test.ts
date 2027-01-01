import { beforeEach, expect, it } from 'vitest'
import { preferredStakes, saveStakes } from './stakesPreference'

beforeEach(() => window.localStorage.clear())

it('is cookies until the user chooses', () => {
  expect(preferredStakes()).toBe('cookies')
})

it('is what the user has chosen last', () => {
  saveStakes('chf')
  expect(preferredStakes()).toBe('chf')
})
