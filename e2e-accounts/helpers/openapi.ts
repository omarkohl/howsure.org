import { readFileSync } from 'fs'
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js'
import { parse } from 'yaml'

interface Operation {
  responses: Record<string, { $ref?: string; content?: Record<string, unknown> }>
}

const document = parse(
  readFileSync(new URL('../../server/openapi.yaml', import.meta.url), 'utf8')
) as {
  paths: Record<string, Record<string, Operation>>
  components: { responses: Record<string, unknown> }
}

const ajv = new Ajv2020({ strict: false, allErrors: true })
ajv.addSchema(document, 'openapi')

const pointer = (...keys: string[]) =>
  keys.map(key => '/' + key.replaceAll('~', '~0').replaceAll('/', '~1')).join('')

const validators = new Map<string, ValidateFunction>()

/** All operations of server/openapi.yaml, such as "POST /login". */
export const operations = Object.entries(document.paths).flatMap(([path, methods]) =>
  Object.keys(methods).map(method => `${method.toUpperCase()} ${path}`)
)

/** Returns what is wrong with an answer of the server, compared with server/openapi.yaml. */
export function problemsWith(
  method: string,
  url: string,
  status: number,
  body: string
): string | null {
  const path = new URL(url).pathname.replace(/^\/api/, '')
  const where = `${method} ${path} ${status}`
  const operation = document.paths[path]?.[method.toLowerCase()]
  if (!operation) return `${where}: not in openapi.yaml`
  const key = String(status) in operation.responses ? String(status) : 'default'
  if (key === 'default' && status < 400) return `${where}: this status is not in openapi.yaml`

  let at = pointer('paths', path, method.toLowerCase(), 'responses', key)
  let response = operation.responses[key]
  if (response.$ref) {
    at = response.$ref.slice(1)
    response = document.components.responses[at.split('/').at(-1)!] as typeof response
  }
  if (!response.content) return body === '' ? null : `${where}: has a body`

  const schema = `openapi#${at}${pointer('content', 'application/json', 'schema')}`
  const validate = validators.get(schema) ?? ajv.compile({ $ref: schema })
  validators.set(schema, validate)
  let json: unknown
  try {
    json = JSON.parse(body)
  } catch {
    return `${where}: no JSON: ${body.slice(0, 200)}`
  }
  return validate(json) ? null : `${where}: ${ajv.errorsText(validate.errors)} in ${body}`
}
