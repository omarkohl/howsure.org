import { useLoad } from './useLoad'

export interface Chosen {
  id: string
  name: string
}

/**
 * The groups of the user, to choose from. A choice stays with the group that the user has seen: if it is gone from
 * the list, it is in `gone`, and nothing takes its place.
 */
export function useOwnGroups(chosen: Chosen[]) {
  const { data, error, retry } = useLoad('/groups', undefined)
  const groups = data?.groups ?? null
  const isIn = ({ id }: Chosen) => groups === null || groups.some(g => g.id === id)
  return {
    /** Null until they are there */
    groups,
    error,
    retry,
    kept: chosen.filter(isIn),
    gone: chosen.filter(group => !isIn(group)),
  }
}
