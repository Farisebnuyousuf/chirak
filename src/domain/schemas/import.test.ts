import { describe, it, expect } from 'vitest'
import { importBundleSchema, MAX_IMPORT_BYTES } from './import'

describe('importBundleSchema', () => {
  const base = {
    schemaVersion: 1,
    exportedAt: '2026-12-12T10:00:00+05:30',
    profile: null,
    tracker: [],
  }

  it('accepts a valid bundle', () => {
    expect(importBundleSchema.safeParse(base).success).toBe(true)
  })

  it('rejects schemaVersion other than 1', () => {
    expect(
      importBundleSchema.safeParse({ ...base, schemaVersion: 2 }).success
    ).toBe(false)
  })

  it('rejects invalid profile', () => {
    expect(
      importBundleSchema.safeParse({
        ...base,
        profile: { familyIncome: -1 },
      }).success
    ).toBe(false)
  })
})

describe('MAX_IMPORT_BYTES', () => {
  it('is 100 KB', () => {
    expect(MAX_IMPORT_BYTES).toBe(100 * 1024)
  })
})
