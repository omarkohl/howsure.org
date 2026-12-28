import { ApiError } from './api'
import type { Group } from './groups'
import { asUser } from './session'
import { useRequest } from './useRequest'

export interface Changes {
  group: Group
  onChange: (group: Group) => void
  /** Loads the present state, without the user */
  onLook: () => void
}

/** Sends one change at a time. If somebody else was faster, the page shows the present state. */
export function useChange({ onChange, onLook }: Changes) {
  const { busy, error, run } = useRequest()
  const change = (request: () => Promise<Group>, then: () => void) =>
    run(async () => {
      try {
        onChange(await asUser(request()))
        then()
      } catch (error) {
        if (error instanceof ApiError && ['not_found', 'not_allowed'].includes(error.code)) onLook()
        throw error
      }
    })
  return { busy, error, change }
}
