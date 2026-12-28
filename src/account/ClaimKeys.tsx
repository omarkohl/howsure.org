import { t } from '../i18n'
import { useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { navigate } from '../navigation'
import { useShortcuts } from './shortcuts'

/** In the history entry: the page of the claim asks for the result at once. */
export interface Resolving {
  resolves?: boolean
}

/** The address of the claim that had the focus last: going back to a list goes on from there. */
let last: string | null = null

/** Lets the keyboard go through the claims in it, in one or more lists. */
export default function ClaimKeys({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  /** Returns whether the focus has moved. */
  const move = (step: 1 | -1): boolean => {
    const links = [...ref.current!.querySelectorAll<HTMLAnchorElement>('li > a, th > a')]
    const present = links.findIndex(link => link === document.activeElement)
    const next =
      present >= 0
        ? links[present + step]
        : (links.find(link => link.pathname === last) ?? links[0])
    next?.focus()
    return next !== undefined
  }
  const resolve = () => {
    const link = document.activeElement
    if (link instanceof HTMLAnchorElement && ref.current!.contains(link))
      navigate(link.pathname, { resolves: true } satisfies Resolving)
  }
  useShortcuts([
    { keys: 'j', label: t('Next in the list'), run: () => move(1), repeats: true },
    { keys: 'k', label: t('Previous in the list'), run: () => move(-1), repeats: true },
    { keys: 'r', label: t('Resolve the chosen one'), run: resolve },
  ])
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key] as 1 | -1 | undefined
    if (!step || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    // At the end, the arrow scrolls the page as usual
    if (event.target instanceof HTMLAnchorElement && move(step)) event.preventDefault()
  }
  const onFocus = ({ target }: FocusEvent) => {
    if (target instanceof HTMLAnchorElement) last = target.pathname
  }
  return (
    <div ref={ref} onKeyDown={onKeyDown} onFocus={onFocus}>
      {children}
    </div>
  )
}
