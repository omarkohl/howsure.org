import { useEffect, useState } from 'react'
import { formatQuery, parseQuery, type Query } from './claimQuery'

/** What the page shows without anything in the address */
const START = 'is:open'
const ALL = 'all'

/** For a link to the table: the address has the search behind the #, which no server and no visit counter gets. */
export function hashOfQuery(query: string): string {
  const text = query.trim()
  if (text === START) return ''
  return `#${encodeURIComponent(text || ALL)
    .replace(/%20/g, '+')
    .replace(/%3A/g, ':')}`
}

function textInHash(): string {
  const hash = window.location.hash.slice(1)
  if (!hash) return START
  if (hash === ALL) return ''
  try {
    return decodeURIComponent(hash.replace(/\+/g, ' '))
  } catch {
    return START // broken off somewhere
  }
}

/** With a space at the end, so that one can go on typing */
const toGoOn = (text: string) => (text && !text.endsWith(' ') ? `${text} ` : text)

/** Safari refuses more than 100 changes of the address in 30 seconds. Then one follows a bit later. */
const PATIENCE = 1000

/** The search of the table: the text that one can type, and what it means. */
export function useQuery() {
  const [text, setText] = useState(() => toGoOn(textInHash()))
  useEffect(() => {
    const write = () => {
      const { pathname, search } = window.location
      const next = pathname + search + hashOfQuery(text)
      if (next !== pathname + search + window.location.hash) {
        window.history.replaceState(window.history.state, '', next)
      }
    }
    // At once: the user may open a claim right after typing, and come back
    let timer: ReturnType<typeof setTimeout> | undefined
    const tryToWrite = () => {
      try {
        write()
      } catch {
        timer = setTimeout(tryToWrite, PATIENCE)
      }
    }
    tryToWrite()
    return () => clearTimeout(timer)
  }, [text])
  return {
    text,
    query: parseQuery(text),
    type: setText,
    /** From a filter on the page */
    choose: (query: Query) => setText(toGoOn(formatQuery(query))),
  }
}
