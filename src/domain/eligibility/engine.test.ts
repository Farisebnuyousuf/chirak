import { describe, it, expect } from 'vitest'
import { evaluateScheme, evaluateRule } from './engine'
import type { Profile, Rule } from './types'

const baseProfile: Profile = {
  category: 'sc',
  gender: 'female',
  familyIncome: 500000,
  specialCircumstance: 'none',
  receivingOtherScholarship: false,
}

describe('leaf operators — pass', () => {
  it('eq matches exact value', () => {
    const r = evaluateRule(baseProfile, {
      op: 'eq',
      field: 'category',
      value: 'sc',
      label: 'Category is SC',
    })
    expect(r.status).toBe('pass')
  })

  it('eq compares numbers and formats them as numbers', () => {
    const r = evaluateRule(baseProfile, {
      op: 'eq',
      field: 'familyIncome',
      value: 500000,
      label: 'Income is ₹5,00,000',
    })
    expect(r.status).toBe('pass')
    expect(r.reasons[0].detail).toContain('5,00,000')
  })

  it('eq compares booleans and says yes/no', () => {
    expect(
      evaluateRule(baseProfile, {
        op: 'eq',
        field: 'receivingOtherScholarship',
        value: false,
        label: 'Not receiving another scholarship',
      }).status
    ).toBe('pass')
    expect(
      evaluateRule(
        { ...baseProfile, isMinority: true },
        { op: 'eq', field: 'isMinority', value: true, label: 'Minority' }
      ).reasons[0].detail
    ).toBe('you entered yes')
  })

  it('eq falls back to a readable label for unmapped values', () => {
    const r = evaluateRule(
      { ...baseProfile, specialCircumstance: 'none' },
      { op: 'eq', field: 'specialCircumstance', value: 'none', label: 'None' }
    )
    expect(r.status).toBe('pass')
    expect(r.reasons[0].detail).toBe('you entered none')
  })

  it('gte formats disability as a percentage, not rupees', () => {
    const r = evaluateRule(
      { ...baseProfile, disabilityPercent: 45 },
      { op: 'gte', field: 'disabilityPercent', value: 40, label: 'Disability ≥ 40%' }
    )
    expect(r.status).toBe('pass')
    expect(r.reasons[0].detail).toBe('you entered 45%')
  })

  it('in matches one of values', () => {
    const r = evaluateRule(baseProfile, {
      op: 'in',
      field: 'category',
      values: ['sc', 'st'],
      label: 'Category is SC or ST',
    })
    expect(r.status).toBe('pass')
  })

  it('lte passes at boundary', () => {
    const r = evaluateRule(baseProfile, {
      op: 'lte',
      field: 'familyIncome',
      value: 500000,
      label: 'Income ≤ ₹5,00,000',
    })
    expect(r.status).toBe('pass')
  })

  it('gte passes at boundary', () => {
    const r = evaluateRule(baseProfile, {
      op: 'gte',
      field: 'familyIncome',
      value: 500000,
      label: 'Income ≥ ₹5,00,000',
    })
    expect(r.status).toBe('pass')
  })

  it('lt passes below boundary', () => {
    const r = evaluateRule(baseProfile, {
      op: 'lt',
      field: 'familyIncome',
      value: 500001,
      label: 'Income < ₹5,00,001',
    })
    expect(r.status).toBe('pass')
  })

  it('gt passes above boundary', () => {
    const r = evaluateRule(baseProfile, {
      op: 'gt',
      field: 'familyIncome',
      value: 499999,
      label: 'Income > ₹4,99,999',
    })
    expect(r.status).toBe('pass')
  })

  it('between passes inside range inclusive', () => {
    const r = evaluateRule(baseProfile, {
      op: 'between',
      field: 'familyIncome',
      min: 100000,
      max: 900000,
      label: 'Income between ₹1,00,000 and ₹9,00,000',
    })
    expect(r.status).toBe('pass')
  })

  it('truthy passes when field is true', () => {
    const r = evaluateRule(
      { ...baseProfile, receivingOtherScholarship: true },
      {
        op: 'truthy',
        field: 'receivingOtherScholarship',
        label: 'Receiving other scholarship',
      }
    )
    expect(r.status).toBe('pass')
  })
})

describe('leaf operators — fail', () => {
  it('eq fails on mismatch', () => {
    const r = evaluateRule(baseProfile, {
      op: 'eq',
      field: 'category',
      value: 'st',
      label: 'Category is ST',
    })
    expect(r.status).toBe('fail')
  })

  it('in fails when no match', () => {
    const r = evaluateRule(baseProfile, {
      op: 'in',
      field: 'category',
      values: ['st', 'general'],
      label: 'Category is ST or General',
    })
    expect(r.status).toBe('fail')
  })

  it('lte fails above limit', () => {
    const r = evaluateRule(baseProfile, {
      op: 'lte',
      field: 'familyIncome',
      value: 250000,
      label: 'Income ≤ ₹2,50,000',
    })
    expect(r.status).toBe('fail')
  })

  it('gte fails below limit', () => {
    const r = evaluateRule(baseProfile, {
      op: 'gte',
      field: 'familyIncome',
      value: 600000,
      label: 'Income ≥ ₹6,00,000',
    })
    expect(r.status).toBe('fail')
  })

  it('lt fails above limit', () => {
    const r = evaluateRule(baseProfile, {
      op: 'lt',
      field: 'familyIncome',
      value: 250000,
      label: 'Income < ₹2,50,000',
    })
    expect(r.status).toBe('fail')
  })

  it('gt fails below limit', () => {
    const r = evaluateRule(baseProfile, {
      op: 'gt',
      field: 'familyIncome',
      value: 600000,
      label: 'Income > ₹6,00,000',
    })
    expect(r.status).toBe('fail')
  })

  it('between fails outside range', () => {
    const r = evaluateRule(baseProfile, {
      op: 'between',
      field: 'familyIncome',
      min: 600000,
      max: 900000,
      label: 'Income between ₹6,00,000 and ₹9,00,000',
    })
    expect(r.status).toBe('fail')
  })

  it('truthy fails when field is false', () => {
    const r = evaluateRule(baseProfile, {
      op: 'truthy',
      field: 'receivingOtherScholarship',
      label: 'Receiving other scholarship',
    })
    expect(r.status).toBe('fail')
  })
})

describe('leaf operators — unknown', () => {
  it('unknown when field is undefined', () => {
    const r = evaluateRule(baseProfile, {
      op: 'eq',
      field: 'disabilityPercent',
      value: 40,
      label: 'Disability ≥ 40%',
    })
    expect(r.status).toBe('unknown')
  })

  it('unsupported operator degrades to unknown', () => {
    const bad = { op: 'bogus', field: 'category', label: 'Bogus' } as any
    const r2 = evaluateRule(baseProfile, bad)
    expect(r2.status).toBe('unknown')
  })

  it('truthy unknown when field undefined', () => {
    const r = evaluateRule(baseProfile, {
      op: 'truthy',
      field: 'aicteApproved',
      label: 'AICTE approved',
    })
    expect(r.status).toBe('unknown')
  })
})

describe('tree nodes', () => {
  it('all passes when every leaf passes', () => {
    const r = evaluateRule(baseProfile, {
      all: [
        { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
        { op: 'lte', field: 'familyIncome', value: 800000, label: 'Income ≤ 8L' },
      ],
    })
    expect(r.status).toBe('pass')
  })

  it('all fails if any leaf fails', () => {
    const r = evaluateRule(baseProfile, {
      all: [
        { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
        { op: 'eq', field: 'category', value: 'st', label: 'ST' },
      ],
    })
    expect(r.status).toBe('fail')
  })

  it('all unknown if any unknown and none fail', () => {
    const r = evaluateRule(baseProfile, {
      all: [
        { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
        { op: 'eq', field: 'disabilityPercent', value: 40, label: 'Disabled' },
      ],
    })
    expect(r.status).toBe('unknown')
  })

  it('any passes if any leaf passes', () => {
    const r = evaluateRule(baseProfile, {
      any: [
        { op: 'eq', field: 'category', value: 'st', label: 'ST' },
        { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
      ],
    })
    expect(r.status).toBe('pass')
  })

  it('any fails if all leaves fail', () => {
    const r = evaluateRule(baseProfile, {
      any: [
        { op: 'eq', field: 'category', value: 'st', label: 'ST' },
        { op: 'eq', field: 'category', value: 'general', label: 'General' },
      ],
    })
    expect(r.status).toBe('fail')
  })

  it('any unknown if any unknown and none pass', () => {
    const r = evaluateRule(baseProfile, {
      any: [
        { op: 'eq', field: 'category', value: 'st', label: 'ST' },
        { op: 'eq', field: 'disabilityPercent', value: 40, label: 'Disabled' },
      ],
    })
    expect(r.status).toBe('unknown')
  })

  it('not inverts pass to fail', () => {
    const r = evaluateRule(baseProfile, {
      not: { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
    })
    expect(r.status).toBe('fail')
  })

  it('not inverts fail to pass', () => {
    const r = evaluateRule(baseProfile, {
      not: { op: 'eq', field: 'category', value: 'st', label: 'ST' },
    })
    expect(r.status).toBe('pass')
  })

  it('not keeps unknown as unknown', () => {
    const r = evaluateRule(baseProfile, {
      not: { op: 'eq', field: 'disabilityPercent', value: 40, label: 'Disabled' },
    })
    expect(r.status).toBe('unknown')
  })
})

describe('evaluateScheme — gates', () => {

  it('not eligible when requiresAicte and aicteApproved is false', () => {
    const result = evaluateScheme(
      { ...baseProfile, aicteApproved: false },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: true,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('not_eligible')
    expect(result.reasons.some((r) => r.label.includes('AICTE'))).toBe(true)
  })

  it('not eligible when requiresAicte and aicteApproved is false', () => {
    const result = evaluateScheme(
      { ...baseProfile, aicteApproved: false },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: true,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('not_eligible')
    expect(result.reasons.some((r) => r.label.includes('AICTE'))).toBe(true)
  })

  it('passes the AICTE gate when aicteApproved is true', () => {
    const result = evaluateScheme(
      { ...baseProfile, aicteApproved: true },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: true,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('eligible')
    expect(result.reasons.some((r) => r.label.includes('AICTE'))).toBe(false)
  })

  it('likely when requiresAicte and aicteApproved is undefined', () => {
    const result = evaluateScheme(
      { ...baseProfile, aicteApproved: undefined },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: true,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('likely')
  })

  it('not eligible when state scope is kerala but domicile is other', () => {
    const result = evaluateScheme(
      { ...baseProfile, domicile: 'other' },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'state',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: undefined,
        stateScope: 'kerala',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('not_eligible')
  })

  it('likely when state scope is kerala but domicile unknown', () => {
    const result = evaluateScheme(
      baseProfile,
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'state',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'private'],
        requiresAicte: undefined,
        stateScope: 'kerala',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('likely')
  })

  it('likely when institution type unknown', () => {
    const result = evaluateScheme(
      { ...baseProfile, institutionType: undefined },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'aided'],
        requiresAicte: undefined,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('likely')
  })

  it('not eligible when institution type does not match', () => {
    const result = evaluateScheme(
      { ...baseProfile, institutionType: 'private' },
      {
        id: 'test',
        name: 'Test',
        provider: 'Test',
        group: 'central',
        summary: 't',
        benefit: '₹1',
        institutionTypes: ['govt', 'aided'],
        requiresAicte: undefined,
        stateScope: 'india',
        verification: 'verified',
        criteria: {
          all: [{ op: 'eq', field: 'category', value: 'sc', label: 'SC' }],
        },
        documents: ['Aadhaar'],
        applyUrl: 'https://example.gov.in/apply',
        academicYear: '2026-27',
        window: { kind: 'unknown' },
        lastVerified: '2026-12-12T10:00:00+05:30',
        sourceUrl: 'https://example.gov.in/info',
      }
    )
    expect(result.status).toBe('not_eligible')
  })
})

describe('evaluateScheme — status mapping', () => {
  const makeScheme = (criteria: Rule, verification: 'verified' | 'partial' = 'verified') =>
    ({
      id: 'test',
      name: 'Test',
      provider: 'Test',
      group: 'central',
      summary: 't',
      benefit: '₹1',
      institutionTypes: ['govt', 'private'],
      requiresAicte: undefined,
      stateScope: 'india',
      verification,
      criteria,
      documents: ['Aadhaar'],
      applyUrl: 'https://example.gov.in/apply',
      academicYear: '2026-27',
      window: { kind: 'unknown' },
      lastVerified: '2026-12-12T10:00:00+05:30',
      sourceUrl: 'https://example.gov.in/info',
    } as any)

  it('eligible when all criteria pass', () => {
    const result = evaluateScheme(baseProfile, makeScheme({ op: 'eq', field: 'category', value: 'sc', label: 'SC' }))
    expect(result.status).toBe('eligible')
  })

  it('likely when any criterion unknown', () => {
    const result = evaluateScheme(
      baseProfile,
      makeScheme({ op: 'eq', field: 'disabilityPercent', value: 40, label: 'Disabled' })
    )
    expect(result.status).toBe('likely')
  })

  it('not eligible when any criterion fails', () => {
    const result = evaluateScheme(
      baseProfile,
      makeScheme({ op: 'eq', field: 'category', value: 'st', label: 'ST' })
    )
    expect(result.status).toBe('not_eligible')
  })

  it('partial scheme capped at likely even when all pass', () => {
    const result = evaluateScheme(
      baseProfile,
      makeScheme({ op: 'eq', field: 'category', value: 'sc', label: 'SC' }, 'partial')
    )
    expect(result.status).toBe('likely')
    expect(result.reasons.some((r) => r.label.includes('not fully verified'))).toBe(true)
  })

  it('fail wins over unknown', () => {
    const result = evaluateScheme(
      { ...baseProfile, aicteApproved: undefined },
      makeScheme({
        all: [
          { op: 'eq', field: 'category', value: 'sc', label: 'SC' },
          { op: 'truthy', field: 'aicteApproved', label: 'AICTE approved' },
        ],
      })
    )
    expect(result.status).toBe('likely')
  })
})
