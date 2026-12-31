import type { ReactNode } from 'react'
import LanguageChooser from '../LanguageChooser'

/** One line for visitors. Whoever has an account finds the same in the menu. */
export default function Footer({ children }: { children?: ReactNode }) {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 bg-white px-4 py-5 text-sm text-gray-600">
      {children}
      <LanguageChooser />
    </footer>
  )
}
