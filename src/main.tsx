import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { preferredLanguage, setLanguage } from './i18n'
import Site from './Site.tsx'

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Site />
    </StrictMode>
  )

// Only the build with accounts has other languages. Without the texts, it goes on in English.
if (__ACCOUNTS__) {
  document.documentElement.classList.add('kitchen')
  setLanguage(preferredLanguage()).then(start, start)
} else start()
