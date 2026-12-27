import type { FormHTMLAttributes, ReactNode } from 'react'

/** A page with the table beside a white sheet, or above it on a phone. index.css has the grid, which is of the site. */
export default function Split({
  table,
  foot,
  form,
  children,
}: {
  table: ReactNode
  /** Always within reach of a thumb */
  foot?: ReactNode
  /** The sheet is a form, with the button for it in `foot` */
  form?: FormHTMLAttributes<HTMLFormElement>
  children: ReactNode
}) {
  const look =
    'flex flex-1 flex-col rounded-t-[1.75rem] bg-white lg:col-start-2 lg:row-start-1 lg:min-h-dvh lg:rounded-none'
  const sheet = (
    <>
      <div className="min-w-0 flex-1 px-4 pt-5 pb-8 sm:px-7 lg:pt-7">{children}</div>
      {foot && <div className="sticky bottom-0 z-10 bg-white px-4 py-3 sm:px-7">{foot}</div>}
    </>
  )
  return (
    <>
      <div className="split split-table px-3 pb-4 lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:px-6 lg:pt-18">
        {table}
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
