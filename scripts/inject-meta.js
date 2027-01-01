#!/usr/bin/env node

/**
 * Post-build script: injects VITE_SITE_URL (plus BASE_PATH) into the meta tags
 * and the analytics code into index.html, then copies it to 404.html so GitHub Pages
 * serves the SPA for deep links. The calculator and the public links get pages with their own previews. The folder of the build is an argument, default dist.
 */

import { copyFileSync, readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { normalizeBasePath } from './basePath.ts'
import { COUNTER_PLACE, trackingTags } from './tracking.ts'
import { previewPage } from './previewPages.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const indexPath = join(__dirname, '..', process.argv[2] ?? 'dist', 'index.html')
const basePath = normalizeBasePath(process.env.BASE_PATH)
const accounts = process.env.VITE_ACCOUNTS === 'true'
// The site URL is the origin; the meta tags need origin + base path (no trailing slash).
const siteUrl = process.env.VITE_SITE_URL
  ? process.env.VITE_SITE_URL.replace(/\/+$/, '') + basePath.replace(/\/$/, '')
  : ''
// With accounts, the server decides, and fills the place that stays in the pages
const goatcounterSite = accounts ? '' : process.env.VITE_GOATCOUNTER_SITE || ''

if (!siteUrl && !accounts) {
  console.warn('Warning: VITE_SITE_URL not set. Meta tags will have empty URLs.')
}

if (!goatcounterSite && !accounts) {
  console.log('VITE_GOATCOUNTER_SITE not set. Skipping analytics injection.')
}

try {
  let html = readFileSync(indexPath, 'utf8')

  // Replace placeholder URLs with actual site URL. With accounts, the server does it: it knows its address.
  if (!accounts) html = html.replace(/\{\{SITE_URL\}\}/g, siteUrl)

  // Inject GoatCounter tracking code if configured. Its script is a copy in public/: one from another server could
  // change at any time, and read everything on the page
  if (accounts) {
    const template = trackingTags(basePath, accounts, COUNTER_PLACE)
    writeFileSync(join(dirname(indexPath), 'tracking.html'), template, 'utf8')
  } else {
    const trackingCode = goatcounterSite
      ? `\n    ${trackingTags(basePath, accounts, goatcounterSite)}`
      : ''
    html = html.replace(/\s*<!-- TRACKING_CODE -->/g, trackingCode)
  }

  writeFileSync(indexPath, html, 'utf8')
  copyFileSync(indexPath, join(dirname(indexPath), '404.html'))
  // Only with accounts are there public links
  for (const route of accounts ? ['wager', 'public'] : ['wager']) {
    writeFileSync(join(dirname(indexPath), `${route}.html`), previewPage(html, route), 'utf8')
  }
  if (!accounts) console.log(`✓ Injected VITE_SITE_URL into ${indexPath}`)
  if (goatcounterSite) {
    console.log(`✓ Injected GoatCounter tracking code for ${goatcounterSite}`)
  }
} catch (error) {
  console.error('Error injecting meta tags:', error)
  process.exit(1)
}
