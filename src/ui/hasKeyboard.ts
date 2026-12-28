/**
 * Whether a field may get the focus by itself. With a touch screen, the keyboard would come up and cover what one has not
 * read yet. A field that somebody has just asked for with a tap can have it anyway.
 */
export const hasKeyboard = () => !window.matchMedia?.('(pointer: coarse)').matches
