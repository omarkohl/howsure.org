import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { execSync } from 'child_process'
import { normalizeBasePath } from './scripts/basePath.ts'

function getBuildInfo() {
  // The image is built without the repository
  const { COMMIT, COMMIT_DATE } = process.env
  if (COMMIT && COMMIT_DATE) return { commitHash: COMMIT.slice(0, 8), commitDate: COMMIT_DATE }
  try {
    let commitHash = execSync('git rev-parse --short=8 HEAD', {
      encoding: 'utf8',
    }).trim()

    // Check for uncommitted changes
    const isDirty =
      execSync('git status --porcelain', {
        encoding: 'utf8',
      }).trim().length > 0

    if (isDirty) {
      commitHash += '-dirty'
    }

    const commitDate = execSync('git log -1 --format=%cd --date=format:%Y-%m-%d', {
      encoding: 'utf8',
    }).trim()

    return {
      commitHash: commitHash,
      commitDate: commitDate,
    }
  } catch (error) {
    console.warn('Failed to get build info from git:', error)
    return {
      commitHash: 'unknown',
      commitDate: 'unknown',
    }
  }
}

const buildInfo = getBuildInfo()
// Only releases have a number, see release.yml
const version = /^\d+\.\d+\.\d+/.test(process.env.VERSION ?? '') ? process.env.VERSION : ''
const basePath = normalizeBasePath(process.env.BASE_PATH)
// The build with accounts: only the Go server in server/ can serve it, as it needs /api/
const accounts = process.env.VITE_ACCOUNTS === 'true'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'favicon.svg',
        'icon.svg',
        'apple-touch-icon.png',
        'og-image.png',
      ],
      manifest: {
        name: 'HowSure Tools',
        short_name: 'HowSure',
        description: 'Calculate fair betting odds for friendly wagers using Brier scoring',
        theme_color: '#0b5563',
        background_color: '#fff6dd',
        start_url: basePath,
        scope: basePath,
        display: 'standalone',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'icon-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Deep links such as /wager open the SPA offline too.
        navigateFallback: `${basePath}index.html`,
        ...(accounts && {
          navigateFallbackDenylist: [/^\/api\//],
          importScripts: ['push-sw.js'], // shows what the server pushes
        }),
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
        globIgnores: ['count.js', 'og-wager.png', 'og-public.png'], // the analytics and previews, of no use offline
      },
    }),
  ],
  base: basePath,
  // The policy of the server allows fonts from files only
  build: { assetsInlineLimit: file => (file.endsWith('.woff2') ? false : undefined) },
  // The address of `make dev-server`
  ...(accounts && { server: { proxy: { '/api/': 'http://127.0.0.1:8087' } } }),
  define: {
    __ACCOUNTS__: JSON.stringify(accounts),
    __VERSION__: JSON.stringify(version),
    __COMMIT_HASH__: JSON.stringify(buildInfo.commitHash),
    __COMMIT_DATE__: JSON.stringify(buildInfo.commitDate),
    __REPO_URL__: JSON.stringify(process.env.VITE_GITHUB_REPO_URL || ''),
    __SITE_URL__: JSON.stringify(process.env.VITE_SITE_URL || ''),
  },
})
