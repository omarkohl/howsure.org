import {
  ACCOUNT_SEGMENTS,
  ROUTE_CHANGE_EVENT,
  ROUTE_SEGMENTS,
  SEGMENTS_WITH_IDS,
} from '../src/routeTable.ts'

/**
 * The script that counts page views with GoatCounter. It sends the path of the route only: never
 * the claim, answers, login links or any other hash content, and not the id of a claim or group. The title
 * is fixed too, as GoatCounter would send the one of the tab, which can hold the claim.
 */
export function trackingScript(basePath: string, accounts: boolean): string {
  const known = [
    ...Object.values(ROUTE_SEGMENTS),
    ...(accounts ? Object.values(ACCOUNT_SEGMENTS) : []),
  ]
  const withIds = Object.values(SEGMENTS_WITH_IDS).join('|')
  return `
      window.goatcounter = {no_onload: true}

      var lastCounted = null
      function trackPage() {
        var root = ${JSON.stringify(basePath.replace(/\/$/, ''))}
        var known = ${JSON.stringify(known)}
        var path = window.location.pathname
        var segment = null
        if (path === root || path.indexOf(root + '/') === 0) {
          segment = path.slice(root.length).replace(/^\\/+|\\/+$/g, '').replace(/^index\\.html$/, '')
          if (known.indexOf(segment) === -1) segment = segment.replace(/^(${withIds})\\/[^/]+$/, '$1')
        }
        path = segment !== null && known.indexOf(segment) !== -1 ? '/' + segment : '/not-found'
        var faqMatch = window.location.hash.match(/[#?&]faq=([a-z0-9-]+)(?:&|$)/)
        if (faqMatch) path = '/faq/' + faqMatch[1]
        if (path === lastCounted) return
        lastCounted = path
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count({path: path, title: path})
        }
      }

      window.addEventListener('hashchange', trackPage)
      window.addEventListener('popstate', trackPage)
      window.addEventListener(${JSON.stringify(ROUTE_CHANGE_EVENT)}, trackPage)
      window.addEventListener('load', trackPage)
    `
}

/** In the build with accounts, whose pages are the same for all servers. The server puts the name of its counter there. */
export const COUNTER_PLACE = '{{GOATCOUNTER_SITE}}'

/**
 * What goes into the pages to count visits. The first script stays inline: if it were a file and did not load, for example
 * because of an ad blocker, `count.js` would count by itself, with the whole path and the title.
 */
export function trackingTags(basePath: string, accounts: boolean, site: string): string {
  return `<script>${trackingScript(basePath, accounts)}</script>
    <script data-goatcounter="https://${site}.goatcounter.com/count" async src="${basePath}count.js"></script>`
}
