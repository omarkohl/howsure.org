/** A part of a text, and whether the other text does not have it */
export interface Part {
  text: string
  isNew: boolean
}

/** With more pairs of words, marking them takes too long, and is of no use to a reader anyway. */
const MOST_PAIRS = 1_000_000

/** Two versions of a text, with the words marked that differ */
export function wordDiff(before: string, after: string): [Part[], Part[]] {
  const [a, b] = [before, after].map(text => text.match(/\s+|[^\s]+/g) ?? [])
  if (a.length * b.length > MOST_PAIRS) {
    return [[{ text: before, isNew: false }], [{ text: after, isNew: false }]]
  }
  // How long the longest common part of what follows is, for each pair of places
  const common = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1])
    }
  }
  const parts: [Part[], Part[]] = [[], []]
  const add = (to: Part[], text: string, isNew: boolean) => {
    const last = to[to.length - 1]
    if (last?.isNew === isNew) last.text += text
    else to.push({ text, isNew })
  }
  let [i, j] = [0, 0]
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      add(parts[0], a[i++], false)
      add(parts[1], b[j++], false)
    } else if (j === b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) {
      add(parts[0], a[i++], true)
    } else add(parts[1], b[j++], true)
  }
  return parts
}
