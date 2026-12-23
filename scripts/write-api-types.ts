/** Writes src/account/api-types.ts. Run it with `make api-types`. */
import { writeFileSync } from 'fs'
import { API_TYPES, apiTypes } from './apiTypes'

writeFileSync(API_TYPES, await apiTypes())
