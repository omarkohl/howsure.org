import { ACCOUNT_SEGMENTS, ROUTE_SEGMENTS } from '../src/routeTable.ts'

const PREVIEWS = {
  wager: {
    path: ROUTE_SEGMENTS.wager,
    title: 'Wager Calculator',
    description:
      'Two opinions, one fair bet: say how sure you are, and see who pays whom, and how much. No account needed.',
    picture: 'og-wager.png',
  },
  public: {
    // The server knows what is behind the link, and fills these in: see publicPage in server/internal/web
    path: `${ACCOUNT_SEGMENTS.public}{{TOKEN}}`,
    title: '{{TITLE}}',
    description: '{{TEXT}}',
    picture: 'og-public.png',
  },
}

/**
 * The page of the calculator or of the public links: the same app, but a link to it looks different in a chat. Nobody but
 * the browser gets what is in the hash, so the preview of the calculator cannot show the wager itself.
 */
export function previewPage(index: string, route: keyof typeof PREVIEWS): string {
  const { path, title, description, picture } = PREVIEWS[route]
  const replace = (html: string, what: RegExp, by: string) => {
    if (!what.test(html)) throw new Error(`index.html has no ${what}`)
    return html.replace(what, by)
  }
  const changes: [RegExp, string][] = [
    [/<title>[^<]*/, `<title>${title} – HowSure Tools`],
    [/((?:og|twitter):(?:title|image:alt)" content=")[^"]*/g, `$1${title}`],
    [/((?:name="|og:|twitter:)description"\s+content=")[^"]*/g, `$1${description}`],
    [/((?:og|twitter):url" content="[^"]*\/)(?=")/g, `$1${path}`],
    [/og-image\.png/g, picture],
  ]
  return changes.reduce((html, [what, by]) => replace(html, what, by), index)
}
