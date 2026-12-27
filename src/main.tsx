import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { preferredLanguage, setLanguage } from './i18n'
import { openChosenStart } from './account/deviceSettings'
import Site from './Site.tsx'

if (__ACCOUNTS__) openChosenStart()

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Site />
    </StrictMode>
  )

// Without the texts of the language, it goes on in English
setLanguage(preferredLanguage()).then(start, start)
