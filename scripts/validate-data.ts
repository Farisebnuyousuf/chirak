import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { schemeSchema } from '../src/domain/schemas/scheme'

const SCHEMES_DIR = join(process.cwd(), 'src/data/schemes')

interface ValidationResult {
  valid: boolean
  schemes: any[]
  errors: string[]
}

function loadSchemes(): { schemes: any[]; errors: string[] } {
  const errors: string[] = []
  const schemes: any[] = []
  const ids = new Set<string>()

  const files = readdirSync(SCHEMES_DIR).filter((f) => f.endsWith('.json')).sort()

  for (const file of files) {
    const path = join(SCHEMES_DIR, file)
    let raw: unknown
    try {
      raw = JSON.parse(readFileSync(path, 'utf-8'))
    } catch (e) {
      errors.push(`${file}: invalid JSON`)
      continue
    }

    const result = schemeSchema.safeParse(raw)
    if (!result.success) {
      errors.push(`${file}: ${result.error.issues.map((i) => i.message).join('; ')}`)
      continue
    }

    const scheme = result.data
    if (ids.has(scheme.id)) {
      errors.push(`${file}: duplicate id "${scheme.id}"`)
      continue
    }
    ids.add(scheme.id)

    // future-date check
    const lv = new Date(scheme.lastVerified).getTime()
    if (lv > Date.now()) {
      errors.push(`${file}: lastVerified is in the future`)
    }

    schemes.push(scheme)
  }

  return { schemes, errors }
}

function main(): void {
  const { schemes, errors } = loadSchemes()

  if (errors.length > 0) {
    console.error('✗ Dataset validation failed:')
    for (const err of errors) console.error(`  - ${err}`)
    process.exit(1)
  }

  console.log(`✓ Validated ${schemes.length} schemes`)
  for (const s of schemes) {
    console.log(`  - ${s.id} (${s.verification}, ${s.window.kind})`)
  }
}

main()
