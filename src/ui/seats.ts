import type { CSSProperties } from 'react'

/** The kitchen table has the same size and the same seats on every page, so that it is one table for the user. */
export const TABLE =
  'relative mx-auto aspect-square w-full max-w-85 sm:max-w-md lg:max-w-[min(38rem,calc(100dvh-17rem))]'
export const MIDDLE =
  'absolute inset-[26%] flex flex-col items-center justify-center text-center text-gray-900'
export const SEAT =
  'absolute z-10 flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 text-center sm:w-24 lg:w-32'
export const FACE =
  'size-12.5 text-lg shadow-[0_4px_0_#0003] sm:size-14 lg:size-18 lg:text-2xl xl:size-20 xl:text-3xl'
/** Not yellow: behind it is the yellow page, and the table */
export const NAME =
  'max-w-full rounded-lg px-2 py-0.5 text-sm leading-tight font-semibold lg:text-lg'
export const NAME_COLORS = 'bg-white text-gray-900 shadow-[0_1px_3px_#0004]'
/** On the table, at the lower left: names hang below the faces, so this place stays free with many people too */
export const COASTER =
  'absolute top-[67%] left-[33%] z-10 aspect-square w-[max(2.75rem,12%)] -translate-x-1/2 -translate-y-1/2'
/** The question on the table */
export const QUESTION =
  'line-clamp-5 text-lg leading-tight font-semibold wrap-anywhere lg:text-2xl xl:text-3xl'

/** The first of all sits in front. That is the user; without them, nobody has that seat. */
export const seatAt = (i: number, all: number, isFrontTaken = true): CSSProperties => {
  const angle = Math.PI / 2 + (2 * Math.PI * (i + (isFrontTaken ? 0 : 0.5))) / all
  return { left: `${50 + 41 * Math.cos(angle)}%`, top: `${50 + 41 * Math.sin(angle)}%` }
}
