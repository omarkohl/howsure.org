/** Of every field. The colors of the line, the text and the background come from where it is. */
export const FIELD =
  'min-h-11 rounded-md border px-3 text-base focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500'
/** One in which something has to be */
export const PLAIN_FIELD = `${FIELD} border-gray-400 bg-white`

/** Of a page, with its margins */
export const PAGE_WIDTH = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8'

/**
 * Where all dialogs are. The top stays in the same place when the content grows or shrinks: in the middle, or at the
 * bottom of a phone, it would jump with every click. There is also more space for the keyboard of a phone.
 */
export const DIALOG_PLACE =
  'fixed inset-0 flex items-start justify-center px-3 pt-[6dvh] pb-3 sm:px-6 sm:pt-[10dvh] sm:pb-6'

/** The list that opens below a dropdown */
export const OPTIONS =
  'z-50 max-h-72 overflow-y-auto rounded-xl bg-white p-1 text-sm font-normal text-gray-900 shadow-xl ring-1 ring-black/10 focus:outline-none [--anchor-gap:0.25rem] [--anchor-padding:0.5rem]'
export const OPTION =
  'flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 select-none data-[focus]:bg-blue-100 pointer-fine:min-h-9'
