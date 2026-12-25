/** The parts of the page of a claim */
export const TABS = ['now', 'log', 'chart', 'details'] as const
export type TabName = (typeof TABS)[number]

/** For whatever is above and below them, as wide as they are */
export const WIDTH = 'max-w-2xl lg:max-w-6xl lg:px-8'
