import { useEffect, useState } from 'react'
import { ROUTE_CHANGE_EVENT } from '../routeTable'
import { formatQuery, parseQuery, type Query } from './claimQuery'

/** What the table shows without anything in the address */
const START = 'is:open'
const ALL = 'all'

/** For a link to the table: the address has the search behind the #, which no server and no visit counter gets. */
export function hashOfQuery(query: string, start = START): string {
  const text = query.trim()
  if (text === start) return ''
  return `#${encodeURIComponent(text || ALL)
    .replace(/%20/g, '+')
    .replace(/%3A/g, ':')}`
}

function textInHash(start: string): string {
  const hash = window.location.hash.slice(1)
  if (!hash) return start
  if (hash === ALL) return ''
  try {
    return decodeURIComponent(hash.replace(/\+/g, ' '))
  } catch {
    return start // broken off somewhere
  }
}

/** With a space at the end, so that one can go on typing */
const toGoOn = (text: string) => (text && !text.endsWith(' ') ? `${text} ` : text)

/** Safari refuses more than 100 changes of the address in 30 seconds. Then one follows a bit later. */
const PATIENCE = 1000

/** The search of a page: the text that one can type, and what it means. `start`: without anything in the address */
export function useQuery(start = START) {
  const [text, setText] = useState(() => toGoOn(textInHash(start)))
  useEffect(() => {
    const write = () => {
      const { pathname, search } = window.location
      const next = pathname + search + hashOfQuery(text, start)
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
  }, [text, start])
  // A link to the same page with another search, and the way back from it
  useEffect(() => {
    const { pathname } = window.location
    const read = () => {
      if (window.location.pathname === pathname) setText(toGoOn(textInHash(start)))
    }
    const events = ['popstate', ROUTE_CHANGE_EVENT]
    events.forEach(name => window.addEventListener(name, read))
    return () => events.forEach(name => window.removeEventListener(name, read))
  }, [start])
  return {
    text,
    query: parseQuery(text),
    type: setText,
    /** From a filter on the page */
    choose: (query: Query) => setText(toGoOn(formatQuery(query))),
  }
}
