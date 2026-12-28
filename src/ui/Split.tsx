import { useLayoutEffect, useRef, type FormHTMLAttributes, type ReactNode } from 'react'

/** A page with the table beside a white sheet, or above it on a phone. index.css has the grid, which is of the site. */
export default function Split({
  table,
  below,
  foot,
  form,
  children,
}: {
  table: ReactNode
  /** Below the table, which does not move for it */
  below?: ReactNode
  /** Always within reach of a thumb */
  foot?: ReactNode
  /** The sheet is a form, with the button for it in `foot` */
  form?: FormHTMLAttributes<HTMLFormElement>
  children: ReactNode
}) {
  // It can grow a lot, and must not cover what gets the focus: index.css has the distance
  const footRef = useRef<HTMLDivElement>(null)
  const hasFoot = !!foot
  useLayoutEffect(() => {
    const bar = footRef.current
    if (!bar || !window.ResizeObserver) return
    const { style } = document.documentElement
    const measure = () => style.setProperty('--foot', `${bar.offsetHeight}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => {
      observer.disconnect()
      style.removeProperty('--foot')
    }
  }, [hasFoot])

  const look = 'split-sheet flex flex-1 flex-col rounded-t-[1.75rem] bg-white lg:rounded-tr-none'
  const sheet = (
    <>
      <div
        className="split-content min-w-0 flex-1 px-4 pt-5 pb-8 sm:px-7 lg:pt-7"
        // Firefox and Safari do not scroll to what is in the window, but behind a bar
        onFocus={event => {
          if (event.target.matches(':focus-visible')) {
            event.target.scrollIntoView?.({ block: 'nearest' })
          }
        }}
      >
        {children}
      </div>
      {foot && (
        <div
          ref={footRef}
          className="sticky bottom-0 z-10 bg-white px-4 py-3 will-change-transform sm:px-7"
        >
          {foot}
        </div>
      )}
    </>
  )
  return (
    <>
      <div className="split split-table px-3 pb-4 lg:grid lg:grid-rows-[1fr_auto_1fr] lg:px-6">
        <div className="lg:row-start-2">{table}</div>
        <div className="lg:row-start-3">{below}</div>
      </div>
      {form ? (
        <form noValidate {...form} className={look}>
          {sheet}
        </form>
      ) : (
        <div className={look}>{sheet}</div>
      )}
    </>
  )
}
