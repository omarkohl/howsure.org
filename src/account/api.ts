import { getLanguage, t, translated } from '../i18n'
import { getOwner } from './account'
import { API_VERSION, type components, type paths } from './api-types'
import { noteAnswer, noteDelay, noteOutdated, noteSilence, PATIENCE } from './connection'

export type Me = components['schemas']['Me']
export type ErrorCode = components['schemas']['ErrorCode']

/** An answer that is no success. The message is plain English for the user. */
export class ApiError extends Error {
  readonly code: ErrorCode | 'offline'

  /** Of what the browser says itself: the field at which one can change it */
  readonly field?: string

  constructor(code: ErrorCode | 'offline', message: string, field?: string) {
    super(message)
    this.code = code
    this.field = field
  }
}

type Method = 'get' | 'post' | 'put' | 'patch' | 'delete'
type Json<T> = T extends { content: { 'application/json': infer B } } ? B : void
/** What the operation needs: the parts of its path, its query and its body */
type Input<O> = (O extends { parameters: { path: infer T extends object } }
  ? { path: T }
  : unknown) &
  (O extends { parameters: { query: infer T extends object } } ? { query: T } : unknown) &
  (O extends { requestBody: infer T } ? { body: Json<T> } : unknown)
type Result<O> = O extends { responses: { 200: infer R } } ? Json<R> : void

export type InputOf<P extends keyof paths, M extends keyof paths[P]> =
  unknown extends Input<paths[P][M]> ? undefined : Input<paths[P][M]>
export type ResultOf<P extends keyof paths, M extends keyof paths[P]> = Result<paths[P][M]>
/** The paths that can be read */
export type Readable = {
  [P in keyof paths]: paths[P]['get'] extends undefined ? never : P
}[keyof paths]

/** The path with its parts and its query. */
export function addressOf(path: string, input: unknown): string {
  const { path: parts, query } = (input ?? {}) as {
    path?: Record<string, string | number>
    query?: Record<string, string | number>
  }
  return (
    path.replace(/\{(\w+)\}/g, (_, name: string) => encodeURIComponent(parts![name])) +
    (query
      ? `?${new URLSearchParams(Object.entries(query).map(([name, value]) => [name, String(value)]))}`
      : '')
  )
}

/** Longer than the server needs for its slowest answer, a mail that is hard to send. In ms */
const TIMEOUT = 40_000

/** Sends a request to the server. Path, input and result are those of server/openapi.yaml. */
export async function call<P extends keyof paths, M extends Method & keyof paths[P]>(
  method: M,
  path: P,
  ...[input]: unknown extends Input<paths[P][M]> ? [] : [input: InputOf<P, M>]
): Promise<ResultOf<P, M>> {
  const { body } = (input ?? {}) as { body?: unknown }
  const owner = getOwner()
  let status: number
  let answer: unknown
  const timer = setTimeout(noteDelay, PATIENCE)
  try {
    const response = await fetch(`/api${addressOf(path, input)}`, {
      method: method.toUpperCase(),
      headers: {
        // All tabs share the session. If another one has logged in as somebody else, the server
        // refuses what was meant for this account.
        ...(owner && { 'X-Account': owner }),
        // The page may be older than the server
        'X-Api-Version': API_VERSION,
        // For the mails that the user asks for here
        'Accept-Language': getLanguage(),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT),
    })
    status = response.status
    answer = status === 204 ? undefined : await response.json()
  } catch {
    // Also an answer that is not from our server, such as the login page of a hotel
    noteSilence()
    throw new ApiError('offline', t('The server cannot be reached. Check your connection.'))
  } finally {
    clearTimeout(timer)
  }
  noteAnswer()
  if (status >= 200 && status < 300) return answer as ResultOf<P, M>
  const { error } = answer as components['schemas']['Error']
  if (error.code === 'outdated_page') noteOutdated()
  throw new ApiError(error.code, translated(error.message))
}
