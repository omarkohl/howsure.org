import { readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import openapiTS, { astToString } from 'openapi-typescript'
import { format, resolveConfig } from 'prettier'
import { parse } from 'yaml'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

export const API_TYPES = join(ROOT, 'src/account/api-types.ts')

/** The content of src/account/api-types.ts: the types of server/openapi.yaml for the browser, and its version. */
export async function apiTypes(): Promise<string> {
  const spec = readFileSync(join(ROOT, 'server/openapi.yaml'), 'utf8')
  const { version } = parse(spec).info
  const source = `/** From server/openapi.yaml, written by \`make api-types\`. Do not edit. */
export const API_VERSION = '${version}'
${astToString(await openapiTS(spec))}`
  return format(source, { ...(await resolveConfig(API_TYPES)), filepath: API_TYPES })
}
