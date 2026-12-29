import { ApiError, call } from '../api'
import { asUser } from '../session'
import type { Friend } from './people'

/**
 * Why the user cannot invite somebody by this username, or null. Without an answer it is null too: the server looks
 * again when the invitation is sent.
 */
export async function checkUsername({ username }: Friend): Promise<string | null> {
  if (!username) return null
  try {
    await asUser(call('post', '/people/lookup', { body: { username } }))
    return null
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    return ['invalid_input', 'too_many_names'].includes(error.code) ? error.message : null
  }
}
