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

// Without the texts of the language, it goes on in English
setLanguage(preferredLanguage()).then(start, start)
