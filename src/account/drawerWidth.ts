const KEY = 'howsure.drawerWidth'
const USUAL = 416

/** Narrower, the numbers of a wager do not fit */
export const LEAST = 320
/** Something of the table stays in sight */
export const mostOf = (screen: number) => Math.max(LEAST, Math.round(screen * 0.7))

export const fitted = (width: number, screen: number) =>
  Math.min(mostOf(screen), Math.max(LEAST, Math.round(width)))

/** In px. It belongs to the screen, so it is not in the account. */
export function readDrawerWidth(): number {
  try {
    return Number(localStorage.getItem(KEY)) || USUAL
  } catch {
    return USUAL // Private mode
  }
}

export function keepDrawerWidth(width: number): void {
  try {
    localStorage.setItem(KEY, String(width))
  } catch {
    // Private mode: it is for this time only
  }
}
