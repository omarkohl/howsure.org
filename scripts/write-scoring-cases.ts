/** Writes shared/scoring-cases.json. Run it with `make scoring-cases`. */
import { writeFileSync } from 'fs'
import { scoringCases } from '../src/test/scoringCases'

writeFileSync(
  new URL('../shared/scoring-cases.json', import.meta.url),
  JSON.stringify(scoringCases(), null, 2) + '\n'
)
