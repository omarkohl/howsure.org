/// <reference types="vite/client" />
/// <reference types="vitest/globals" />
/// <reference types="@testing-library/jest-dom/vitest" />

/** Such as 1.2.3, empty if the build is no release */
declare const __VERSION__: string
declare const __COMMIT_HASH__: string
declare const __COMMIT_DATE__: string
declare const __REPO_URL__: string
/** The build with accounts: only the Go server can serve it. */
declare const __ACCOUNTS__: boolean
