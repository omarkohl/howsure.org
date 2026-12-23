/** Kept in the history entry of the login page: the page that asked for the login. */
interface LoginState {
  returnTo: string
}

export function fromHere(): LoginState {
  const { pathname, search, hash } = window.location
  return { returnTo: pathname + search + hash }
}

export function returnAddress(): string | null {
  return (window.history.state as Partial<LoginState> | null)?.returnTo ?? null
}
