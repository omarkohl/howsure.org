import type { ReactNode } from 'react'

/** What somebody at the table says or thinks. It floats above the face, which stays in its place without it. */
export default function Bubble({
  isDark = false,
  isBest = false,
  children,
}: {
  isDark?: boolean
  isBest?: boolean
  children: ReactNode
}) {
  const colors = isBest
    ? 'bg-green-700 text-white'
    : isDark
      ? 'bg-gray-900 text-white'
      : 'bg-white text-gray-900'
  return (
    <span
      className={`absolute bottom-full left-1/2 mb-1 w-max max-w-full -translate-x-1/2 rounded-2xl rounded-bl-sm px-2.5 py-1 leading-tight font-semibold shadow-[0_2px_6px_#0003] lg:px-3.5 lg:text-xl ${colors}`}
    >
      {children}
    </span>
  )
}
