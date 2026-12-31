import { ApiError } from './api'

/** What the browser says itself, shown like an answer of the server. */
export const invalid = (message: string, field?: string) =>
  new ApiError('invalid_input', message, field)
