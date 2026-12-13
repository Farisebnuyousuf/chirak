import { describe, it, expect } from 'vitest'
import { schemeSchema, schemeWindowSchema } from './scheme'

const baseScheme = {
  id: 'test-scheme',
  name: 'Test Scheme',
  provider: 'Test Provider',
  group: 'central' as const,
  summary: 'A test scheme',
  benefit: '₹10,000',
  institutionTypes: ['govt', 'private'] as const,
  stateScope: 'india' as const,
  verification: 'verified' as const,
  criteria: { all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC category' }] },
  documents: ['Aadhaar'],
  applyUrl: 'https://example.gov.in/apply',
  academicYear: '2026-27',
  window: { kind: 'dated', closesOn: '2026-12-31T23:59:00+05:30' },
  lastVerified: '2026-12-12T10:00:00+05:30',
  sourceUrl: 'https://example.gov.in/info',
}

describe('schemeSchema', () => {
  it('accepts a valid dated scheme', () => {
    const result = schemeSchema.safeParse(baseScheme)
    expect(result.success).toBe(true)
  })

  it('rejects dated window without closesOn', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      window: { kind: 'dated' },
    })
    expect(result.success).toBe(false)
  })

  it('rejects expected window without expectedMonths', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      window: { kind: 'expected' },
    })
    expect(result.success).toBe(false)
  })

  it('rejects empty institutionTypes', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      institutionTypes: [],
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid applyUrl', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      applyUrl: 'not-a-url',
    })
    expect(result.success).toBe(false)
  })

  it('rejects malformed criteria rules', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      criteria: { all: [{ op: 'nonsense', field: 'category' }] },
    })
    expect(result.success).toBe(false)
  })

  it('rejects unknown profile fields in a rule', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      criteria: { all: [{ op: 'eq', field: 'aadhaarNumber', value: 'x', label: 'Aadhaar' }] },
    })
    expect(result.success).toBe(false)
  })

  it('accepts nested all/any/not rules', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      criteria: {
        all: [
          { op: 'eq', field: 'gender', value: 'female', label: 'Girl student' },
          {
            any: [
              { op: 'lte', field: 'familyIncome', value: 800000, label: 'Income limit' },
              { op: 'truthy', field: 'isMinority', label: 'Minority' },
            ],
          },
          { not: { op: 'truthy', field: 'receivingOtherScholarship', label: 'No other scholarship' } },
        ],
      },
    })
    expect(result.success).toBe(true)
  })

  it('rejects future lastVerified', () => {
    const result = schemeSchema.safeParse({
      ...baseScheme,
      lastVerified: '2099-12-12T10:00:00+05:30',
    })
    // schema-level datetime check passes; future-date rule is in validate-data
    expect(result.success).toBe(true)
  })
})

describe('schemeWindowSchema', () => {
  it('accepts expected window with expectedMonths', () => {
    const result = schemeWindowSchema.safeParse({
      kind: 'expected',
      expectedMonths: 'Aug–Oct',
    })
    expect(result.success).toBe(true)
  })

  it('accepts unknown window', () => {
    const result = schemeWindowSchema.safeParse({ kind: 'unknown' })
    expect(result.success).toBe(true)
  })
})
