import { clearContinuousRun } from '../storage/continuousRun'
import { clearRun } from '../storage/elicitation'
import { clearMultiRun } from '../storage/multiRun'

/** Whose the runs of "How sure are you?" in this tab are. Nobody's without an account. */
const OWNER_KEY = 'howsure.runs.owner'

/**
 * Runs from before a login become those of the user, who may have logged in to save the result. After a
 * logout, or for another account, also in a tab that the browser restores, they are gone.
 */
export function handRunsTo(owner: string | null): void {
  try {
    const before = sessionStorage.getItem(OWNER_KEY)
    if (before === owner) return
    if (before !== null) {
      clearRun()
      clearMultiRun()
      clearContinuousRun()
    }
    if (owner !== null) sessionStorage.setItem(OWNER_KEY, owner)
    else sessionStorage.removeItem(OWNER_KEY)
  } catch {
    // Private mode: no run is stored
  }
}
