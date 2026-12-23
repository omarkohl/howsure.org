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

type Method = 'get' | 'post' | 'patch'
type Json<T> = T extends { content: { 'application/json': infer B } } ? B : void
type Body<O> = O extends { requestBody: infer B } ? [body: Json<B>] : []
type Result<O> = O extends { responses: { 200: infer R } } ? Json<R> : void

/** Sends a request to the server. Path, body and result are those of server/openapi.yaml. */
export async function call<P extends keyof paths, M extends Method & keyof paths[P]>(
  method: M,
  path: P,
  ...[body]: Body<paths[P][M]>
): Promise<Result<paths[P][M]>> {
  let status: number
  let answer: unknown
  try {
    const response = await fetch(`/api${path}`, {
      method: method.toUpperCase(),
      ...(body !== undefined && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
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
