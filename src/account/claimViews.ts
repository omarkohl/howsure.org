/** The parts of the page of a claim. The first one is always there. */
export const PARTS = ['now', 'log', 'details'] as const
export type Part = (typeof PARTS)[number]
