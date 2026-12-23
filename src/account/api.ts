import { getOwner } from './account'
import type { components, paths } from './api-types'

export type Me = components['schemas']['Me']
export type ErrorCode = components['schemas']['ErrorCode']

/** An answer that is no success. The message is plain English for the user. */
export class ApiError extends Error {
  readonly code: ErrorCode | 'offline'

  constructor(code: ErrorCode | 'offline', message: string) {
    super(message)
    this.code = code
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

/** Sends a request to the server. Path, input and result are those of server/openapi.yaml. */
export async function call<P extends keyof paths, M extends Method & keyof paths[P]>(
  method: M,
  path: P,
  ...[input]: unknown extends Input<paths[P][M]> ? [] : [input: Input<paths[P][M]>]
): Promise<Result<paths[P][M]>> {
  const {
    path: parts,
    query,
    body,
  } = (input ?? {}) as {
    path?: Record<string, string | number>
    query?: Record<string, string>
    body?: unknown
  }
  const url =
    path.replace(/\{(\w+)\}/g, (_, name: string) => encodeURIComponent(parts![name])) +
    (query ? `?${new URLSearchParams(query)}` : '')
  const owner = getOwner()
  let status: number
  let answer: unknown
  try {
    const response = await fetch(`/api${url}`, {
      method: method.toUpperCase(),
      headers: {
        // All tabs share the session. If another one has logged in as somebody else, the server
        // refuses what was meant for this account.
        ...(owner && { 'X-Account': owner }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: JSON.stringify(body),
    })
    status = response.status
    answer = status === 204 ? undefined : await response.json()
  } catch {
    // Also an answer that is not from our server, such as the login page of a hotel
    throw new ApiError('offline', 'The server cannot be reached. Check your connection.')
  }
  if (status >= 200 && status < 300) return answer as Result<paths[P][M]>
  const { error } = answer as components['schemas']['Error']
  throw new ApiError(error.code, error.message)
}

/** What to tell the user about a failed request. */
export function messageOf(error: unknown): string {
  if (error instanceof ApiError) return error.message
  throw error
}
