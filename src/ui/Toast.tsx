import { useEffect, useEffectEvent } from 'react'

const SHOWN_FOR = 2500

/** Says for a moment what has happened. Nobody may need it: it is gone before some have read it. */
export default function Toast({ text, onOver }: { text: string | null; onOver: () => void }) {
  const over = useEffectEvent(onOver)
  useEffect(() => {
    if (text === null) return
    const timer = setTimeout(() => over(), SHOWN_FOR)
    return () => clearTimeout(timer)
  }, [text])
  if (text === null) return null
  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 z-20 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-md bg-gray-900 px-4 py-2 text-center text-sm text-white shadow-lg"
    >
      {text}
    </div>
  )
}
