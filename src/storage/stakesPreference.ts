import { noteChoice } from './choices'

const STAKES_STORAGE_KEY = 'howsure.stakes'

export function getSavedStakes(): string | null {
  try {
    return localStorage.getItem(STAKES_STORAGE_KEY)
  } catch {
    // Handle private mode, quota exceeded, etc.
    return null
  }
}

/** Chosen last, else cookies: money would look like gambling to whoever is new */
export const preferredStakes = () => getSavedStakes() ?? 'cookies'

export function saveStakes(stakesId: string): void {
  takeOverStakes(stakesId)
  noteChoice('stakes')
}

/** Of the profile: chosen before, maybe on another device */
export function takeOverStakes(stakesId: string): void {
  try {
    localStorage.setItem(STAKES_STORAGE_KEY, stakesId)
  } catch {
    // Silently fail in private mode
  }
}
