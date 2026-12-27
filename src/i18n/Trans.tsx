import { Fragment, type ReactNode } from 'react'
import { t, type Text } from '.'

/** A text with elements in it, such as a link in the middle of a sentence: `{name}` stands for each. */
export default function Trans({ text, ...parts }: { text: Text } & Record<string, ReactNode>) {
  return t(text)
    .split(/\{(\w+)\}/)
    .map((piece, i) => <Fragment key={i}>{i % 2 === 0 ? piece : parts[piece]}</Fragment>)
}
