import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    env: { TZ: 'UTC' }, // the default currency depends on the place
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    exclude: ['node_modules/', 'e2e/**', 'e2e-accounts/**', '.jj/**'],
    // The search tests of the elicitation take several seconds, longer with coverage or on a
    // busy machine: the default of 5 s made `make precommit` fail at random
    testTimeout: 60_000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.test.{ts,tsx}',
        '**/*.config.{ts,js}',
        'dist/',
        'dist-accounts/',
        'e2e/',
        'e2e-accounts/',
        'src/account/api-types.ts',
      ],
    },
  },
})
