import { ROUTE_SEGMENTS } from '../src/routeTable.ts'

const TITLE = 'Wager Calculator'
const DESCRIPTION =
  'Two opinions, one fair bet: say how sure you are, and see who pays whom, and how much. No account needed.'

/**
 * The page of the calculator: the same app, but a link to it looks different in a chat. Nobody but the browser
 * gets what is in the hash, so the preview cannot show the wager itself.
 */
export function wagerPage(index: string): string {
  const replace = (html: string, what: RegExp, by: string) => {
    if (!what.test(html)) throw new Error(`index.html has no ${what}`)
    return html.replace(what, by)
  }
  const changes: [RegExp, string][] = [
    [/<title>[^<]*/, `<title>${TITLE} – HowSure Tools`],
    [/((?:og|twitter):(?:title|image:alt)" content=")[^"]*/g, `$1${TITLE}`],
    [/((?:name="|og:|twitter:)description"\s+content=")[^"]*/g, `$1${DESCRIPTION}`],
    [/((?:og|twitter):url" content="[^"]*\/)(?=")/g, `$1${ROUTE_SEGMENTS.wager}`],
    [/og-image\.png/g, 'og-wager.png'],
  ]
  return changes.reduce((html, [what, by]) => replace(html, what, by), index)
}
