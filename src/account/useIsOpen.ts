import { useEffect, useRef } from 'react'

/**
 * For what follows an answer of the server, which can take long: whether the user still sees the component.
 * If not, nothing may take them somewhere else, or forget what they have typed since.
 */
export function useIsOpen(): () => boolean {
  const isOpen = useRef(true)
  useEffect(() => {
    isOpen.current = true
    return () => {
      isOpen.current = false
    }
  }, [])
  return () => isOpen.current
}
